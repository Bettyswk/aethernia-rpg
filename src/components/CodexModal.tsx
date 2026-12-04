import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  BookOpen,
  Check,
  Crown,
  Film,
  Gem,
  Lock,
  Play,
  Shield,
  Skull,
  Sparkles,
  Star,
  Sword,
  Users,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../data/characters';
import { ELEMENT_TH_NAME } from '../data/codex';
import { CHAPTER_BOSSES, CHAPTER_ENEMIES, type EnemyDefinition } from '../data/enemies';
import { FACTIONS, PATHS, WEAPON_TYPES, type ElementId } from '../data/lore';
import { STORY_DIALOGUE_ORDER, STORY_DIALOGUES } from '../data/storyDialogues';
import { UPCOMING_ENEMY_SPRITES, UPCOMING_WEAPON_ICONS } from '../data/upcomingAssets';
import { ALL_WEAPONS, SIGNATURE_WEAPONS_5STAR } from '../data/weapons';
import { audioEngine } from '../utils/audioEngine';
import { performanceSettings } from '../utils/performanceSettings';
import { FantasyIcon } from './FantasyIcon';
import { HeroPortrait } from './HeroPortrait';
import { WeaponArtwork } from './WeaponArtwork';

type ArchiveTab = 'heroes' | 'weapons' | 'enemies' | 'stories';
type OwnedFilter = 'all' | 'owned' | 'unowned';

const ELEMENT_FILTERS: { id: 'all' | ElementId; label: string }[] = [
  { id: 'all', label: 'ทุกธาตุ' },
  { id: 'fire', label: 'ไฟ' },
  { id: 'water', label: 'น้ำ' },
  { id: 'wind', label: 'ลม' },
  { id: 'earth', label: 'ดิน' },
  { id: 'lightning', label: 'สายฟ้า' },
  { id: 'ice', label: 'น้ำแข็ง' },
  { id: 'light', label: 'แสง' },
  { id: 'dark', label: 'มืด' },
];

interface InspectTarget {
  title: string;
  subtitle: string;
  imageSrc: string;
  badge: string;
  ownedLabel: string;
  isOwned: boolean;
  sourceLabel?: string;
  description: string;
  loreText?: string;
  baseStats?: { label: string; value: string }[];
  skills: { name: string; desc: string }[];
  accentColor?: string;
}

export function CodexModal() {
  const {
    state,
    codexOpen,
    unclaimedCodexCount,
    closeCodex,
    claimCodexReward,
    playCutscene,
  } = useGame();

  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const blurCls = perf.graphicsQuality === 'low' ? '' : 'backdrop-blur-md';

  const [activeTab, setActiveTab] = useState<ArchiveTab>('heroes');
  const [ownedFilter, setOwnedFilter] = useState<OwnedFilter>('all');
  const [rarityFilter, setRarityFilter] = useState<0 | 3 | 4 | 5>(0);
  const [elementFilter, setElementFilter] = useState<'all' | ElementId>('all');
  const [inspectTarget, setInspectTarget] = useState<InspectTarget | null>(null);
  const [inspectImgFailed, setInspectImgFailed] = useState(false);

  const allEnemies: EnemyDefinition[] = useMemo(() => {
    const list: EnemyDefinition[] = [];
    ([1, 2, 3, 4, 5, 6] as const).forEach((ch) => {
      list.push(CHAPTER_BOSSES[ch], ...CHAPTER_ENEMIES[ch]);
    });
    return list;
  }, []);

  // Highest refinement owned per weaponId
  const weaponMaxRefinementMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of state.weaponBag) {
      const prev = map.get(w.weaponId) ?? 0;
      if ((w.refinement ?? 1) > prev) map.set(w.weaponId, w.refinement ?? 1);
    }
    return map;
  }, [state.weaponBag]);

  if (!codexOpen) return null;

  const claimedSet = new Set(state.claimedCodex ?? []);
  const ownedHeroSet = new Set(state.ownedHeroIds);

  // Per-tab unclaimed badge counts
  const heroUnclaimed = PLAYABLE_CHARACTERS.filter(
    (h) => ownedHeroSet.has(h.id) && !claimedSet.has(`hero:${h.id}`),
  ).length;
  const enemyUnclaimed = allEnemies.filter(
    (e) => state.codexDiscoveredEnemyIds.includes(e.id) && !claimedSet.has(`enemy:${e.id}`),
  ).length;
  const weaponUnclaimed = SIGNATURE_WEAPONS_5STAR.filter(
    (w) => weaponMaxRefinementMap.has(w.id) && !claimedSet.has(`weapon:${w.id}`),
  ).length;
  const storyUnclaimed = STORY_DIALOGUE_ORDER.filter(
    (id) => state.seenCutscenes.includes(id) && !claimedSet.has(`story:${id}`),
  ).length;

  // Collection progress counts
  const ownedHeroCount = PLAYABLE_CHARACTERS.filter((h) => ownedHeroSet.has(h.id)).length;
  const ownedWeaponCount = ALL_WEAPONS.filter((w) => weaponMaxRefinementMap.has(w.id)).length;
  const discoveredEnemyCount = allEnemies.filter((e) => state.codexDiscoveredEnemyIds.includes(e.id)).length;
  const unlockedStoryCount = STORY_DIALOGUE_ORDER.filter((id) => state.seenCutscenes.includes(id)).length;

  const progressSummary =
    activeTab === 'heroes'
      ? { label: `สะสมตัวละคร ${ownedHeroCount}/${PLAYABLE_CHARACTERS.length} ตัว`, current: ownedHeroCount, total: PLAYABLE_CHARACTERS.length }
      : activeTab === 'weapons'
        ? { label: `สะสมอาวุธ ${ownedWeaponCount}/${ALL_WEAPONS.length} ชิ้น`, current: ownedWeaponCount, total: ALL_WEAPONS.length }
        : activeTab === 'enemies'
          ? { label: `ค้นพบศัตรู/บอส ${discoveredEnemyCount}/${allEnemies.length} ชนิด`, current: discoveredEnemyCount, total: allEnemies.length }
          : { label: `ปลดล็อกเนื้อเรื่อง ${unlockedStoryCount}/${STORY_DIALOGUE_ORDER.length} บท`, current: unlockedStoryCount, total: STORY_DIALOGUE_ORDER.length };

  const progressPct = progressSummary.total > 0 ? Math.round((progressSummary.current / progressSummary.total) * 100) : 0;

  const filteredHeroes = PLAYABLE_CHARACTERS.filter((hero) => {
    const owned = ownedHeroSet.has(hero.id);
    if (ownedFilter === 'owned' && !owned) return false;
    if (ownedFilter === 'unowned' && owned) return false;
    if (rarityFilter !== 0 && hero.rarity !== rarityFilter) return false;
    if (elementFilter !== 'all' && hero.element !== elementFilter) return false;
    return true;
  });

  const filteredWeapons = ALL_WEAPONS.filter((wpn) => {
    const owned = weaponMaxRefinementMap.has(wpn.id);
    if (ownedFilter === 'owned' && !owned) return false;
    if (ownedFilter === 'unowned' && owned) return false;
    if (rarityFilter !== 0 && wpn.rarity !== rarityFilter) return false;
    return true;
  });

  const openInspect = (target: InspectTarget) => {
    audioEngine.playUiTap();
    setInspectImgFailed(false);
    setInspectTarget(target);
  };

  return (
    <div className={`absolute inset-0 z-50 flex flex-col bg-[#060910]/94 p-2.5 text-slate-100 ${blurCls}`}>
      <div className="rpg-bg-astral rpg-panel-ornate flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-amber-300/45 p-3.5 shadow-[0_0_32px_rgba(251,191,36,0.2)]">
        {/* Header */}
        <div className="mb-2 flex shrink-0 items-center justify-between border-b border-amber-400/30 pb-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-500/20 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.3)]">
              <FantasyIcon
                src="/assets/ui/icon_grimoire_codex.png"
                alt="คัมภีร์ไร้หน้า"
                className="h-5 w-5"
                fallback={<BookOpen className="h-4.5 w-4.5" />}
              />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                คัมภีร์ไร้หน้า & หอสมุดจารึก (Codex)
              </h2>
              <p className="text-[10px] leading-relaxed text-slate-300">
                ปลดล็อกข้อมูลใหม่รับ +20 เพชรดารา
                {unclaimedCodexCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-rose-500 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                    รอรับ {unclaimedCodexCount}
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              setInspectTarget(null);
              closeCodex();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดคัมภีร์"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Main Archive Tabs */}
        <div className="mb-2 grid shrink-0 grid-cols-4 gap-1.5">
          {(
            [
              { id: 'heroes' as const, label: 'ตัวละครทั้งหมด', icon: Users, badge: heroUnclaimed },
              { id: 'weapons' as const, label: 'อาวุธทั้งหมด', icon: Sword, badge: weaponUnclaimed },
              { id: 'enemies' as const, label: 'ศัตรู/บอส', icon: Skull, badge: enemyUnclaimed },
              { id: 'stories' as const, label: 'เนื้อเรื่อง', icon: Film, badge: storyUnclaimed },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  audioEngine.playUiTap();
                  setActiveTab(t.id);
                  setRarityFilter(0);
                  setElementFilter('all');
                }}
                className={`relative flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border py-1.5 text-[9px] leading-relaxed font-black transition-all active:scale-95 ${
                  active
                    ? 'border-amber-300 bg-amber-400 text-slate-950 shadow'
                    : 'border-slate-700/80 bg-slate-950/75 text-slate-300 hover:border-amber-300/50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="truncate px-0.5">{t.label}</span>
                {t.badge > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[8.5px] font-black text-white ring-2 ring-slate-950">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Collection Progress Bar */}
        <div className="mb-2 shrink-0 rounded-xl border border-amber-400/25 bg-slate-950/80 px-3 py-1.5">
          <div className="flex items-center justify-between text-[10px] leading-relaxed">
            <span className="font-bold text-amber-200">{progressSummary.label}</span>
            <span className="font-mono font-black text-amber-300">{progressPct}%</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Filters for Heroes & Weapons */}
        {(activeTab === 'heroes' || activeTab === 'weapons') && (
          <div className="mb-2 shrink-0 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              {/* Ownership Filter */}
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all' as const, label: 'ทั้งหมด' },
                    { id: 'owned' as const, label: 'มีแล้ว' },
                    { id: 'unowned' as const, label: 'ยังไม่มี' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playUiTap();
                      setOwnedFilter(f.id);
                    }}
                    className={`cursor-pointer rounded-lg border px-2 py-0.5 text-[9.5px] leading-relaxed font-bold transition-all ${
                      ownedFilter === f.id
                        ? 'border-cyan-300 bg-cyan-400/20 text-cyan-200'
                        : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Rarity Filter */}
              <div className="flex items-center gap-1">
                {(activeTab === 'heroes' ? ([0, 5, 4] as const) : ([0, 5, 4, 3] as const)).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      audioEngine.playUiTap();
                      setRarityFilter(r);
                    }}
                    className={`cursor-pointer rounded-lg border px-2 py-0.5 text-[9.5px] leading-relaxed font-bold transition-all ${
                      rarityFilter === r
                        ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                        : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {r === 0 ? 'ทุกดาว' : `${r}★`}
                  </button>
                ))}
              </div>
            </div>

            {/* Element Filter (Heroes only) */}
            {activeTab === 'heroes' && (
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {ELEMENT_FILTERS.map((el) => (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playUiTap();
                      setElementFilter(el.id);
                    }}
                    className={`shrink-0 cursor-pointer rounded-lg border px-2 py-0.5 text-[9px] leading-relaxed font-bold transition-all ${
                      elementFilter === el.id
                        ? 'border-violet-300 bg-violet-400/25 text-violet-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {el.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Scrollable Archive Grid */}
        <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
          {/* TAB 1: ALL HEROES */}
          {activeTab === 'heroes' && (
            <div className="grid grid-cols-2 gap-2">
              {filteredHeroes.map((hero) => {
                const unlocked = ownedHeroSet.has(hero.id);
                const eidolon = state.heroEidolons[hero.id] ?? 0;
                const key = `hero:${hero.id}`;
                const claimed = claimedSet.has(key);
                const sourceLabel = hero.isLimited
                  ? 'ตู้ลิมิเต็ด'
                  : hero.rarity === 5
                    ? 'ตู้ถาวร'
                    : 'ตู้กาชา / ร้านค้าดารา';

                const handleOpenHeroInspect = () =>
                  openInspect({
                    title: hero.name,
                    subtitle: `${hero.titleTh} · ${FACTIONS[hero.faction].nameTh}`,
                    imageSrc: hero.cutinImage ? `.${hero.cutinImage}` : '',
                    badge: `${hero.rarity}★ ${hero.elementLabelTh} · ${PATHS[hero.path].nameTh}`,
                    ownedLabel: unlocked ? `ครอบครองแล้ว (E${eidolon})` : `ยังไม่ครอบครอง`,
                    isOwned: unlocked,
                    sourceLabel: unlocked ? undefined : sourceLabel,
                    description: hero.ultimateQuote,
                    loreText: hero.chronicle?.stories?.[0]?.body,
                    accentColor: hero.cssColor,
                    baseStats: [
                      { label: 'HP พื้นฐาน', value: `${hero.baseStats.hp}` },
                      { label: 'ATK พื้นฐาน', value: `${hero.baseStats.atk}` },
                      { label: 'DEF พื้นฐาน', value: `${hero.baseStats.def}` },
                      { label: 'SPD', value: `${hero.baseStats.speed}` },
                      { label: 'CRIT Rate', value: `${Math.round(hero.baseStats.critRate * 100)}%` },
                      { label: 'CRIT DMG', value: `${Math.round(hero.baseStats.critDmg * 100)}%` },
                    ],
                    skills: [
                      { name: `โจมตีปกติ: ${hero.basicAtk.nameTh}`, desc: hero.basicAtk.description },
                      { name: `สกิลต่อสู้: ${hero.skill.nameTh}`, desc: hero.skill.description },
                      { name: `ท่าไม้ตาย: ${hero.ultimate.nameTh}`, desc: hero.ultimate.description },
                      { name: `พรสวรรค์: ${hero.talent.nameTh}`, desc: hero.talent.description },
                    ],
                  });

                return (
                  <div
                    key={hero.id}
                    onClick={handleOpenHeroInspect}
                    className={`relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border p-2.5 transition-all hover:brightness-110 active:scale-[0.98] ${
                      unlocked
                        ? hero.rarity === 5
                          ? 'rpg-frame-5star border-amber-300/75 shadow-[0_0_12px_rgba(251,191,36,0.18)]'
                          : 'rpg-frame-4star border-slate-300/60'
                        : 'border-slate-800 bg-slate-950/85'
                    }`}
                  >
                    {/* Top-right status badge */}
                    {unlocked ? (
                      <span
                        className={`absolute top-1.5 right-1.5 rounded-md px-1.5 py-0.5 font-mono text-[8.5px] font-black ${
                          hero.rarity === 5
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-violet-400/90 text-slate-950'
                        }`}
                      >
                        E{eidolon}
                      </span>
                    ) : (
                      <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-slate-700 bg-slate-900/90 text-slate-400">
                        <Lock className="h-2.5 w-2.5" />
                      </span>
                    )}

                    <div className={`flex items-center gap-2 ${unlocked ? '' : 'grayscale opacity-60'}`}>
                      <HeroPortrait
                        heroId={hero.id}
                        variant="avatar"
                        className={`h-11 w-11 shrink-0 rounded-xl border ${
                          unlocked
                            ? hero.rarity === 5
                              ? 'border-amber-300/80'
                              : 'border-slate-300/70'
                            : 'border-slate-700'
                        }`}
                      />
                      <div className="min-w-0 flex-1 pr-4">
                        <p className="flex items-center gap-1 truncate text-[11px] leading-relaxed font-black text-white">
                          <span className="truncate">{hero.name}</span>
                          {hero.isMythic && (
                            <span className="shrink-0 rounded bg-gradient-to-r from-amber-300 via-fuchsia-300 to-cyan-300 px-1 text-[7.5px] leading-relaxed font-black text-slate-950">
                              MYTHIC
                            </span>
                          )}
                        </p>
                        <p className="truncate text-[9px] leading-relaxed text-amber-200/90">
                          {hero.rarity}★ · {hero.elementLabelTh} · {WEAPON_TYPES[hero.weaponType].shortTh}
                        </p>
                        <p className="truncate text-[8.5px] leading-relaxed text-slate-400">
                          {PATHS[hero.path].nameTh}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-1.5">
                      {unlocked ? (
                        <>
                          <span className="text-[9px] leading-relaxed font-bold text-sky-300">
                            แตะเพื่อดูข้อมูลเต็ม
                          </span>
                          {!claimed ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                claimCodexReward(key, hero.name);
                              }}
                              className="rpg-btn-gold flex cursor-pointer items-center gap-0.5 rounded-lg px-2 py-0.5 text-[9px] font-black"
                            >
                              <Gem className="h-2.5 w-2.5" />
                              +20
                            </button>
                          ) : (
                            <span className="flex items-center gap-0.5 rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-1.5 py-0.5 text-[8.5px] font-bold text-emerald-300">
                              <Check className="h-2.5 w-2.5" />
                              รับแล้ว
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="w-full truncate rounded-lg border border-slate-800 bg-slate-900/90 px-1.5 py-0.5 text-center text-[8.5px] leading-relaxed text-slate-400">
                          แหล่งหา: {sourceLabel}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredHeroes.length === 0 && (
                <div className="col-span-2 rounded-2xl border border-slate-800 bg-slate-950/60 py-8 text-center text-xs leading-relaxed text-slate-400">
                  ไม่พบตัวละครที่ตรงกับตัวกรองที่เลือก
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ALL WEAPONS */}
          {activeTab === 'weapons' && (
            <div className="grid grid-cols-2 gap-2">
              {filteredWeapons.map((wpn) => {
                const maxRef = weaponMaxRefinementMap.get(wpn.id);
                const unlocked = maxRef !== undefined;
                const key = `weapon:${wpn.id}`;
                const claimed = claimedSet.has(key);
                const canClaimGem = wpn.rarity === 5 && unlocked;
                const iconPath = wpn.iconImage ?? UPCOMING_WEAPON_ICONS[wpn.id];
                const sigHero = wpn.signatureCharacterId ? CHARACTER_MAP[wpn.signatureCharacterId] : undefined;
                const sourceLabel =
                  wpn.rarity === 5
                    ? 'ตู้สกัดอาวุธ 5★'
                    : wpn.rarity === 4
                      ? 'ตู้กาชา / ร้านค้าดารา'
                      : 'ตู้กาชาทั่วไป';

                const handleOpenWeaponInspect = () =>
                  openInspect({
                    title: wpn.name,
                    subtitle: `อาวุธ ${wpn.rarity}★ · ${WEAPON_TYPES[wpn.weaponType].nameTh}${sigHero ? ` · ประจำตัว ${sigHero.name}` : ''}`,
                    imageSrc: iconPath ? `.${iconPath}` : '',
                    badge: `${wpn.rarity}★ · ${WEAPON_TYPES[wpn.weaponType].shortTh} · ATK +${wpn.baseAtk}`,
                    ownedLabel: unlocked ? `ครอบครองแล้ว (สูงสุด R${maxRef})` : 'ยังไม่ครอบครอง',
                    isOwned: unlocked,
                    sourceLabel: unlocked ? undefined : sourceLabel,
                    description: wpn.passiveDesc,
                    baseStats: [
                      { label: 'Base ATK (Lv.1)', value: `+${wpn.baseAtk}` },
                      { label: 'Base HP (Lv.1)', value: `+${wpn.baseHp}` },
                      { label: 'ประเภทอาวุธ', value: WEAPON_TYPES[wpn.weaponType].shortTh },
                      { label: 'วิถีแนะนำ', value: PATHS[wpn.path].nameTh },
                      { label: 'ระดับดาว', value: `${wpn.rarity}★` },
                    ],
                    skills: [
                      { name: `พาสซีฟ: ${wpn.passiveName}`, desc: wpn.passiveDesc },
                      ...(wpn.signatureBonusDesc
                        ? [{ name: `โบนัสประจำตัว${sigHero ? ` (${sigHero.name})` : ''}`, desc: wpn.signatureBonusDesc }]
                        : []),
                    ],
                  });

                return (
                  <div
                    key={wpn.id}
                    onClick={handleOpenWeaponInspect}
                    className={`relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border p-2.5 transition-all hover:brightness-110 active:scale-[0.98] ${
                      unlocked
                        ? wpn.rarity === 5
                          ? 'rpg-frame-5star border-amber-300/75 shadow-[0_0_12px_rgba(251,191,36,0.18)]'
                          : wpn.rarity === 4
                            ? 'rpg-frame-4star border-slate-300/60'
                            : 'border-sky-400/45 bg-slate-950/90'
                        : 'border-slate-800 bg-slate-950/85'
                    }`}
                  >
                    {/* Top-right Refinement / Lock badge */}
                    {unlocked ? (
                      <span
                        className={`absolute top-1.5 right-1.5 rounded-md px-1.5 py-0.5 font-mono text-[8.5px] font-black ${
                          wpn.rarity === 5
                            ? 'bg-amber-400 text-slate-950'
                            : wpn.rarity === 4
                              ? 'bg-violet-400/90 text-slate-950'
                              : 'bg-sky-400/90 text-slate-950'
                        }`}
                      >
                        R{maxRef}
                      </span>
                    ) : (
                      <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-slate-700 bg-slate-900/90 text-slate-400">
                        <Lock className="h-2.5 w-2.5" />
                      </span>
                    )}

                    <div className={`flex items-center gap-2 ${unlocked ? '' : 'grayscale opacity-60'}`}>
                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-400/35 bg-slate-900">
                        <WeaponArtwork
                          iconImage={iconPath ? `.${iconPath}` : undefined}
                          weaponType={wpn.weaponType}
                          rarity={wpn.rarity}
                          alt={wpn.name}
                          className="h-10 w-10"
                        />
                      </div>
                      <div className="min-w-0 flex-1 pr-4">
                        <p className="truncate text-[10.5px] leading-relaxed font-black text-white">
                          {wpn.name}
                        </p>
                        <span
                          className={`mt-0.5 inline-block rounded-full border px-1.5 py-0.2 text-[8px] leading-relaxed font-bold ${WEAPON_TYPES[wpn.weaponType].badgeClass}`}
                        >
                          {WEAPON_TYPES[wpn.weaponType].shortTh}
                        </span>
                        <p className="truncate text-[9px] leading-relaxed text-amber-200/90">
                          {wpn.rarity}★ · {PATHS[wpn.path].nameTh}
                        </p>
                        <p className="truncate font-mono text-[8.5px] text-slate-400">
                          ATK +{wpn.baseAtk} · HP +{wpn.baseHp}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-1.5">
                      {unlocked ? (
                        <>
                          <span className="text-[9px] leading-relaxed font-bold text-sky-300">
                            แตะดูสกิลอาวุธ
                          </span>
                          {canClaimGem && !claimed ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                claimCodexReward(key, wpn.name);
                              }}
                              className="rpg-btn-gold flex cursor-pointer items-center gap-0.5 rounded-lg px-2 py-0.5 text-[9px] font-black"
                            >
                              <Gem className="h-2.5 w-2.5" />
                              +20
                            </button>
                          ) : canClaimGem && claimed ? (
                            <span className="flex items-center gap-0.5 rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-1.5 py-0.5 text-[8.5px] font-bold text-emerald-300">
                              <Check className="h-2.5 w-2.5" />
                              รับแล้ว
                            </span>
                          ) : null}
                        </>
                      ) : (
                        <span className="w-full truncate rounded-lg border border-slate-800 bg-slate-900/90 px-1.5 py-0.5 text-center text-[8.5px] leading-relaxed text-slate-400">
                          แหล่งหา: {sourceLabel}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredWeapons.length === 0 && (
                <div className="col-span-2 rounded-2xl border border-slate-800 bg-slate-950/60 py-8 text-center text-xs leading-relaxed text-slate-400">
                  ไม่พบอาวุธที่ตรงกับตัวกรองที่เลือก
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ENEMIES & BOSSES */}
          {activeTab === 'enemies' && (
            <div className="grid grid-cols-2 gap-2">
              {allEnemies.map((enemy) => {
                const unlocked = state.codexDiscoveredEnemyIds.includes(enemy.id);
                const key = `enemy:${enemy.id}`;
                const claimed = claimedSet.has(key);
                const spriteSrc = enemy.pixelSprite
                  ? `.${enemy.pixelSprite}`
                  : enemy.isBoss && enemy.bossMechanicId
                    ? `.${UPCOMING_ENEMY_SPRITES[enemy.bossMechanicId === 'omega_prime' ? 'boss_omega' : (`boss_${enemy.bossMechanicId}` as keyof typeof UPCOMING_ENEMY_SPRITES)]}`
                    : '';

                return (
                  <div
                    key={enemy.id}
                    onClick={() =>
                      openInspect({
                        title: unlocked ? enemy.nameTh : 'อสูรปริศนา ???',
                        subtitle: enemy.isBoss
                          ? `บอสประจำบทที่ ${enemy.chapter} · เกราะขาว ${enemy.toughness}`
                          : `ศัตรูประจำบทที่ ${enemy.chapter} · เกราะขาว ${enemy.toughness}`,
                        imageSrc: unlocked ? spriteSrc : '',
                        badge: `แพ้ทางธาตุ: ${enemy.weaknesses.map((w) => ELEMENT_TH_NAME[w]).join(' / ')}`,
                        ownedLabel: unlocked ? 'ค้นพบแล้ว' : 'ยังไม่เคยพบ',
                        isOwned: unlocked,
                        sourceLabel: unlocked ? undefined : `เนื้อเรื่องบทที่ ${enemy.chapter}`,
                        description:
                          enemy.bossSummaryTh ??
                          'อสูรที่ถือกำเนิดจากพลังงานรอยแยกสุญญากาศ ควรใช้ธาตุที่แพ้ทางเพื่อทำลายเกราะขาวอย่างรวดเร็ว',
                        skills: [
                          {
                            name: 'จุดอ่อนธาตุ',
                            desc: enemy.weaknesses.map((w) => ELEMENT_TH_NAME[w]).join(', '),
                          },
                        ],
                      })
                    }
                    className={`flex cursor-pointer flex-col rounded-2xl border p-2.5 transition-all hover:brightness-110 ${
                      unlocked
                        ? enemy.isBoss
                          ? 'border-amber-400/65 bg-gradient-to-br from-rose-950/55 to-slate-950'
                          : 'border-slate-700/80 bg-slate-950/85'
                        : 'border-slate-800 bg-slate-950/80 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
                        {spriteSrc ? (
                          <img
                            src={spriteSrc}
                            alt={unlocked ? enemy.nameTh : '???'}
                            className={`h-9 w-9 object-contain ${unlocked ? '' : 'grayscale opacity-50'}`}
                          />
                        ) : (
                          <Skull className="h-5 w-5 text-rose-400" />
                        )}
                        {enemy.isBoss && unlocked && (
                          <Crown className="absolute top-0.5 right-0.5 h-3 w-3 text-amber-300" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10.5px] leading-relaxed font-black text-white">
                          {unlocked ? enemy.nameTh : 'อสูรปริศนา ???'}
                        </p>
                        <p className="truncate text-[9px] leading-relaxed text-rose-200/80">
                          {unlocked
                            ? `บท ${enemy.chapter} · แพ้ ${enemy.weaknesses.map((w) => ELEMENT_TH_NAME[w]).join('/')}`
                            : `ยังไม่เคยพบในบทที่ ${enemy.chapter}`}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-1.5">
                      {unlocked ? (
                        <>
                          <span className="text-[9px] leading-relaxed font-bold text-sky-300">
                            แตะดูข้อมูลศัตรู
                          </span>
                          {!claimed ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                claimCodexReward(key, enemy.nameTh);
                              }}
                              className="rpg-btn-gold flex cursor-pointer items-center gap-0.5 rounded-lg px-2 py-0.5 text-[9px] font-black"
                            >
                              <Gem className="h-2.5 w-2.5" />
                              +20
                            </button>
                          ) : (
                            <span className="flex items-center rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-1.5 py-0.5 text-[8.5px] font-bold text-emerald-300">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="w-full rounded-lg bg-slate-900/90 py-0.5 text-center text-[8.5px] leading-relaxed text-slate-500">
                          ต่อสู้ในบทที่ {enemy.chapter} เพื่อปลดล็อก
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: STORY DIALOGUE ARCHIVE */}
          {activeTab === 'stories' && (
            <div className="space-y-2">
              {STORY_DIALOGUE_ORDER.map((id) => {
                const script = STORY_DIALOGUES[id];
                const unlocked = state.seenCutscenes.includes(id);
                const key = `story:${id}`;
                const claimed = claimedSet.has(key);

                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border p-3 ${
                      unlocked
                        ? 'border-amber-300/50 bg-slate-950/85'
                        : 'border-slate-800 bg-slate-950/65 opacity-70'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <Film className={`h-3.5 w-3.5 shrink-0 ${unlocked ? 'text-amber-300' : 'text-slate-500'}`} />
                        <p className="truncate text-xs leading-relaxed font-black text-white">
                          {unlocked ? script.titleTh : `บันทึกเนื้อเรื่องที่ถูกล็อก (${script.stageCode ?? 'บทนำ'})`}
                        </p>
                      </div>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-slate-300">
                        {unlocked ? script.subtitleTh : 'เข้าท้าทายบอสประจำบทเพื่อปลดล็อกบันทึกเนื้อเรื่องนี้'}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {unlocked ? (
                        <>
                          {!claimed && (
                            <button
                              type="button"
                              onClick={() => claimCodexReward(key, script.titleTh)}
                              className="rpg-btn-gold flex cursor-pointer items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-black"
                            >
                              <Gem className="h-3 w-3" />
                              +20
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              audioEngine.playUiTap();
                              closeCodex();
                              playCutscene(id);
                            }}
                            className="flex cursor-pointer items-center gap-1 rounded-xl border border-cyan-400/60 bg-cyan-950/75 px-3 py-1.5 text-[10px] leading-relaxed font-black text-cyan-200 hover:border-cyan-300 active:scale-95"
                          >
                            <Play className="h-3 w-3" />
                            ดูซ้ำ
                          </button>
                        </>
                      ) : (
                        <span className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[10px] text-slate-500">
                          <Lock className="h-3 w-3" />
                          ล็อก
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* FULL-SCREEN 2D INSPECT OVERLAY (Works for BOTH Owned & Unowned!) */}
      {inspectTarget && (
        <div className={`absolute inset-0 z-60 flex items-center justify-center bg-[#04070f]/95 p-4 ${blurCls}`}>
          <div className="arcane-glass rpg-bg-astral flex max-h-[92%] w-full max-w-[390px] flex-col overflow-hidden rounded-3xl border-2 border-amber-300/70 shadow-2xl">
            <div className="relative h-52 w-full shrink-0 overflow-hidden bg-slate-950">
              {inspectTarget.imageSrc && !inspectImgFailed ? (
                <img
                  src={inspectTarget.imageSrc}
                  alt={inspectTarget.title}
                  onError={() => setInspectImgFailed(true)}
                  className={`h-full w-full object-contain p-2 ${inspectTarget.isOwned ? '' : 'opacity-90'}`}
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{
                    background: `linear-gradient(145deg, ${inspectTarget.accentColor ?? '#334155'}aa 0%, #090d16 80%)`,
                  }}
                >
                  <Sparkles className="h-14 w-14 text-amber-200" />
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiTap();
                  setInspectTarget(null);
                }}
                className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-amber-300/60 bg-slate-950/85 text-amber-200 hover:text-white"
                aria-label="ปิดหน้าต่างดูรายละเอียด"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <span
                className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9.5px] leading-relaxed font-black ${
                  inspectTarget.isOwned
                    ? 'border-emerald-400/60 bg-emerald-950/90 text-emerald-200'
                    : 'border-slate-600 bg-slate-900/90 text-slate-300'
                }`}
              >
                {!inspectTarget.isOwned && <Lock className="h-2.5 w-2.5" />}
                {inspectTarget.ownedLabel}
              </span>

              <span className="absolute bottom-2 left-3 inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-slate-950/90 px-2.5 py-0.5 text-[10px] leading-relaxed font-black text-amber-200">
                <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                {inspectTarget.badge}
              </span>
            </div>

            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4">
              <div>
                <h3 className="font-display text-base leading-relaxed font-black text-amber-100">
                  {inspectTarget.title}
                </h3>
                <p className="text-[11px] leading-relaxed font-semibold text-amber-300/90">
                  {inspectTarget.subtitle}
                </p>
                {inspectTarget.sourceLabel && (
                  <p className="mt-1 inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-950/40 px-2 py-0.5 text-[10px] leading-relaxed font-bold text-amber-200">
                    แหล่งที่มา: {inspectTarget.sourceLabel}
                  </p>
                )}
              </div>

              {/* Base Stats Grid */}
              {inspectTarget.baseStats && inspectTarget.baseStats.length > 0 && (
                <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-amber-400/25 bg-slate-950/75 p-2">
                  {inspectTarget.baseStats.map((st) => (
                    <div key={st.label} className="rounded-lg bg-slate-900/80 px-2 py-1 text-center">
                      <p className="text-[8.5px] leading-relaxed text-slate-400">{st.label}</p>
                      <p className="font-mono text-[10.5px] font-black text-amber-200">{st.value}</p>
                    </div>
                  ))}
                </div>
              )}

              <p className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 text-[11px] leading-relaxed text-slate-200">
                {inspectTarget.description}
              </p>

              {inspectTarget.loreText && (
                <div className="rounded-xl border border-amber-400/20 bg-amber-950/20 p-2.5">
                  <p className="text-[10px] leading-relaxed font-black text-amber-300">
                    บันทึกประวัติตัวละคร
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-amber-50/90">
                    {inspectTarget.loreText}
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                {inspectTarget.skills.map((sk, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-amber-400/25 bg-slate-950/75 p-2.5"
                  >
                    <p className="flex items-center gap-1 text-[10.5px] leading-relaxed font-black text-amber-200">
                      <Shield className="h-3 w-3 shrink-0 text-amber-300" />
                      {sk.name}
                    </p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-300">{sk.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
