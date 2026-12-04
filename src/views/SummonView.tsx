import { lazy, Suspense, useState } from 'react';
import { Gem, Gift, History, ShoppingBag, Sparkles, Star, X } from 'lucide-react';
import { FantasyIcon } from '../components/FantasyIcon';
import { HeroPortrait } from '../components/HeroPortrait';

const GachaCinematicOverlay = lazy(() =>
  import('../components/GachaCinematicOverlay').then((m) => ({
    default: m.GachaCinematicOverlay,
  })),
);
import { useGame } from '../context/GameContext';
import {
  CHARACTER_MAP,
  LIMITED_5STAR_CHARACTERS,
  PLAYABLE_CHARACTERS,
  STANDARD_5STAR_CHARACTERS,
} from '../data/characters';
import { formatModifierLabel } from '../data/equipment';
import { GACHA_WEAPONS_5STAR, PULL_COST_GEMS } from '../data/gacha';
import { PATHS, WEAPON_TYPES } from '../data/lore';
import { UPCOMING_WEAPON_ICONS } from '../data/upcomingAssets';
import { SIGNATURE_WEAPONS_5STAR } from '../data/weapons';
import { WeaponArtwork } from '../components/WeaponArtwork';

const CHARACTER_BANNER_IMAGES: Record<string, string> = {
  astrea: '/assets/ui/banner_astrea.png',
  sirius: '/assets/ui/banner_sirius.png',
  cassandra: '/assets/ui/banner_cassandra.png',
  seraphine: '/assets/ui/banner_seraphine.png',
  raven: '/assets/ui/banner_raven.png',
  iris: '/assets/ui/banner_iris.png',
  lorelei: '/assets/ui/banner_lorelei.png',
  aurora: '/assets/ui/banner_aurora.png',
};
import { getBannerPityConfig } from '../game/gachaEngine';
import type { BannerType, SummonPullOutcome } from '../types/gacha';

export function SummonView() {
  const {
    state,
    setFeaturedCharacter,
    setFeaturedWeapon,
    performSummon,
    claimStandard300Selector,
    exchangeStardustForGems,
    exchangeStardustForWeapon,
    openCodex,
    startHeroTrial,
  } = useGame();

  const [mode, setMode] = useState<BannerType | 'shop'>('character');
  const [lastResults, setLastResults] = useState<SummonPullOutcome[] | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showSelector300, setShowSelector300] = useState(false);

  const activeBanner: BannerType = mode === 'shop' ? 'character' : mode;
  const bState = state.gacha.banners[activeBanner];
  const cfg = getBannerPityConfig(activeBanner);

  const featuredChar =
    CHARACTER_MAP[state.gacha.featuredCharacterId] ?? PLAYABLE_CHARACTERS[0];
  const featuredWpn =
    SIGNATURE_WEAPONS_5STAR.find((w) => w.id === state.gacha.featuredWeaponTemplateId) ??
    SIGNATURE_WEAPONS_5STAR[0];
  const featuredWpnOwner = featuredWpn.signatureCharacterId
    ? CHARACTER_MAP[featuredWpn.signatureCharacterId]
    : null;

  const standardPulls = state.gacha.banners.standard.totalPulls;
  const available300Claims =
    Math.floor(standardPulls / 300) - state.gacha.standardSelectorClaimedCount;

  const bannerBgSrc =
    activeBanner === 'character'
      ? CHARACTER_BANNER_IMAGES[featuredChar.id] ?? '/assets/ui/banner_standard.png'
      : activeBanner === 'weapon'
        ? '/assets/ui/banner_weapon.png'
        : '/assets/ui/banner_standard.png';

  const handlePull = (count: 1 | 10) => {
    const outcomes = performSummon(activeBanner, count);
    if (outcomes) setLastResults(outcomes);
  };

  return (
    <div className="relative flex h-full flex-col bg-slate-950 text-slate-100">
      {/* Top Banner + Shop Switcher */}
      <div className="grid shrink-0 grid-cols-4 gap-1 border-b border-slate-800 bg-slate-900 p-2">
        {(
          [
            ['character', 'ตัวละคร'],
            ['weapon', 'อาวุธวิถี'],
            ['standard', 'ตู้ถาวร'],
            ['shop', 'ร้านละอองดาว'],
          ] as [BannerType | 'shop', string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setMode(key)}
            className={`cursor-pointer rounded-xl py-1.5 text-[10px] font-bold transition-colors ${
              mode === key
                ? key === 'shop'
                  ? 'bg-fuchsia-500/25 text-fuchsia-200 ring-1 ring-fuchsia-400/50'
                  : 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/50'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stardust & History Strip */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/60 px-3 py-1.5 text-[10px]">
        <span className="flex items-center gap-1 font-mono font-bold text-fuchsia-300">
          <Sparkles className="h-3.5 w-3.5" />
          ละอองดาว (Stardust): {state.gacha.stardust.toLocaleString()}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openCodex('gacha')}
            className="cursor-pointer rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-black text-amber-300 hover:bg-slate-700"
            title="คู่มือกฎกาชา Pity และ Eidolon"
          >
            ?
          </button>
          <button
            type="button"
            onClick={() => setShowHistory(true)}
            className="flex cursor-pointer items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-200 hover:bg-slate-700"
          >
            <History className="h-3 w-3" />
            ประวัติ
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
        {mode === 'shop' ? (
          /* Stardust Exchange Shop */
          <div className="space-y-2.5">
            <div className="rounded-2xl border border-fuchsia-500/30 bg-fuchsia-950/20 p-3">
              <h2 className="flex items-center gap-1.5 text-xs font-black text-fuchsia-200">
                <ShoppingBag className="h-4 w-4" />
                ร้านค้าแลกเปลี่ยนละอองดาว (Stardust Shop)
              </h2>
              <p className="mt-0.5 text-[10px] text-slate-300">
                ใช้ละอองดาวจากการสุ่มซ้ำ แลก Astral Gems หรืออาวุธ 5★ ประจำวิถีได้ทันที
              </p>
            </div>

            {/* Gem Exchanges */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => exchangeStardustForGems(15, 160)}
                className="cursor-pointer rounded-xl border border-violet-500/40 bg-slate-900 p-3 text-left hover:bg-slate-800"
              >
                <p className="flex items-center gap-1 text-xs font-bold text-violet-200">
                  <Gem className="h-3.5 w-3.5 text-violet-400" />
                  +160 Gems (x1)
                </p>
                <p className="mt-1 font-mono text-[10px] text-fuchsia-300">ราคา: 15 ละอองดาว</p>
              </button>

              <button
                type="button"
                onClick={() => exchangeStardustForGems(140, 1600)}
                className="cursor-pointer rounded-xl border border-violet-500/40 bg-slate-900 p-3 text-left hover:bg-slate-800"
              >
                <p className="flex items-center gap-1 text-xs font-bold text-violet-200">
                  <Gem className="h-3.5 w-3.5 text-violet-400" />
                  +1,600 Gems (x10)
                </p>
                <p className="mt-1 font-mono text-[10px] text-fuchsia-300">ราคา: 140 ละอองดาว</p>
              </button>
            </div>

            {/* 5★ Weapons Exchange */}
            <h3 className="text-xs font-bold text-amber-300">แลกอาวุธ 5★ ประจำวิถี (60 ละอองดาว)</h3>
            <div className="space-y-1.5">
              {GACHA_WEAPONS_5STAR.map((wpn) => (
                <div
                  key={wpn.templateId}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-slate-900 p-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-amber-200">{wpn.nameTh}</p>
                    <p className="font-mono text-[9px] text-emerald-300">
                      {wpn.bonuses.map(formatModifierLabel).join(' · ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => exchangeStardustForWeapon(wpn.templateId, 60)}
                    className="shrink-0 cursor-pointer rounded-lg bg-fuchsia-500 px-2.5 py-1.5 font-mono text-[10px] font-black text-slate-950 hover:brightness-110"
                  >
                    60 SD
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Banner Card + Rate-Up Picker + Pity Info */
          <>
            <div
              className={`arcane-glass relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#191d3b] via-[#10162d] to-[#090d16] p-3.5 shadow-2xl ${
                activeBanner === 'character' && featuredChar.isMythic
                  ? 'border-2 border-amber-200 ring-2 ring-fuchsia-400/50 shadow-[0_0_32px_rgba(251,191,36,0.45)]'
                  : 'border-amber-400/50'
              }`}
            >
              {/* Banner Background Art with Readable Dark Gradient Overlay */}
              <img
                key={bannerBgSrc}
                src={`.${bannerBgSrc}`}
                alt=""
                aria-hidden="true"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090d16]/92 via-[#0e1429]/72 to-[#090d16]/45" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#090d16]/90 to-transparent" />
              <div className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-amber-400/15 blur-2xl" />
              {activeBanner === 'character' && (
                <>
                  {/* Dynamic Hero-Specific Banner Title */}
                  <div className="relative z-10 mb-2 border-b border-amber-400/25 pb-1.5">
                    <p
                      className="text-[11px] leading-snug font-bold text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                      style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
                    >
                      ✦ {featuredChar.bannerTitle}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[9px] leading-relaxed font-black tracking-wide ${
                          featuredChar.isMythic
                            ? 'border-amber-200 bg-gradient-to-r from-amber-400/35 via-fuchsia-400/35 to-cyan-300/35 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                            : 'border-amber-300/50 bg-amber-500/20 text-amber-200'
                        }`}
                      >
                        {featuredChar.isMythic
                          ? '✦ MYTHIC LIMITED · ปฐมเทพีจุติ ✦'
                          : '✦ FEATURED RATE-UP · 50/50'}
                      </span>
                      <div className="mt-1 flex items-center gap-0.5">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star key={i} className="h-3 w-3 fill-amber-300 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
                        ))}
                      </div>
                      <h2 className="font-display mt-0.5 text-lg leading-relaxed font-black text-white">
                        {featuredChar.name}
                      </h2>
                      <p className="text-[10px] leading-relaxed font-medium text-amber-100/90">{featuredChar.titleTh}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1 text-[9px]">
                        <span className="rounded-md border border-amber-400/35 bg-slate-950/75 px-1.5 py-0.5 leading-relaxed font-bold text-amber-200">
                          {featuredChar.elementLabelTh}
                        </span>
                        <span className="rounded-md border border-sky-400/35 bg-slate-950/75 px-1.5 py-0.5 leading-relaxed font-bold text-sky-200">
                          {featuredChar.pathLabelTh}
                        </span>
                        <span
                          className={`rounded-md border px-1.5 py-0.5 leading-relaxed font-bold ${WEAPON_TYPES[featuredChar.weaponType].badgeClass}`}
                        >
                          {WEAPON_TYPES[featuredChar.weaponType].shortTh}
                        </span>
                      </div>
                      {featuredChar.isMythic && (
                        <button
                          type="button"
                          onClick={() => startHeroTrial(featuredChar.id)}
                          className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-xl border border-amber-200/80 bg-gradient-to-r from-amber-400 via-yellow-300 to-fuchsia-300 px-2.5 py-1 text-[10px] leading-relaxed font-black text-slate-950 shadow-md active:scale-95"
                        >
                          <Sparkles className="h-3 w-3" />
                          ทดลองเล่น + อัลติเมทวิดีโอ (+100 เพชร)
                        </button>
                      )}
                    </div>

                    <HeroPortrait
                      heroId={featuredChar.id}
                      variant="banner"
                      className="rpg-card-frame-5star shimmer-5star h-28 w-22 shrink-0 rounded-2xl shadow-[0_0_24px_rgba(251,191,36,0.45)]"
                    />
                  </div>

                  {/* Rate-up Character Selector (8 Limited 5★ Heroes) */}
                  <div className="mt-3">
                    <p className="mb-1 text-[10px] font-semibold text-slate-400">
                      เลือกเปลี่ยนตัวละครลิมิเต็ดหน้าตู้ (Rate-up 50/50 · หลุดเรทออก 5★ ถาวร 4 ตัว):
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {LIMITED_5STAR_CHARACTERS.map((char) => (
                        <button
                          key={char.id}
                          type="button"
                          onClick={() => setFeaturedCharacter(char.id)}
                          className={`cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-bold transition-all ${
                            char.id === featuredChar.id
                              ? 'border-amber-300 bg-amber-400 text-slate-950'
                              : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {char.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeBanner === 'weapon' && (
                <>
                  <div className="relative z-10 mb-2 border-b border-cyan-400/25 pb-1.5">
                    <p
                      className="text-[11px] leading-snug font-bold text-cyan-200 drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]"
                      style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
                    >
                      ✦ ศาสตราประกายแสงปฐมธาตุ — คมดาบผู้พิทักษ์พันธสัญญา
                    </p>
                  </div>
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] leading-relaxed font-bold text-cyan-300">
                          อาวุธประจำตัว 5★ · 75/25
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[9px] leading-relaxed font-bold ${WEAPON_TYPES[featuredWpn.weaponType].badgeClass}`}
                        >
                          {WEAPON_TYPES[featuredWpn.weaponType].shortTh}
                        </span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] leading-relaxed font-bold text-amber-200">
                          {PATHS[featuredWpn.path].nameTh}
                        </span>
                      </div>
                      <h2 className="font-display mt-1 text-sm leading-relaxed font-black text-amber-200">
                        {featuredWpn.name}
                      </h2>
                      <p className="mt-0.5 font-mono text-[10px] text-emerald-300">
                        Base ATK +{featuredWpn.baseAtk} · Base HP +{featuredWpn.baseHp}
                        {featuredWpnOwner ? ` · ประจำตัว: ${featuredWpnOwner.name}` : ''}
                      </p>
                      <p className="mt-1 text-[9px] leading-relaxed text-slate-300">{featuredWpn.passiveDesc}</p>
                      {featuredWpn.signatureBonusDesc && (
                        <p className="mt-0.5 text-[9px] leading-relaxed font-semibold text-amber-300">
                          ★ {featuredWpn.signatureBonusDesc}
                        </p>
                      )}
                    </div>
                    <div className="rpg-card-frame-5star shimmer-5star flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-950/75 p-1.5 shadow-[0_0_20px_rgba(251,191,36,0.35)]">
                      <WeaponArtwork
                        iconImage={featuredWpn.iconImage ?? UPCOMING_WEAPON_ICONS[featuredWpn.id]}
                        weaponType={featuredWpn.weaponType}
                        rarity={featuredWpn.rarity}
                        alt={featuredWpn.name}
                        className="h-full w-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]"
                      />
                    </div>
                  </div>

                  <div className="mt-3">
                    <p className="mb-1 text-[10px] font-semibold text-slate-400">
                      เลือกกำหนดเป้าหมายอาวุธประจำตัว 5★ (8 ชิ้น):
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {SIGNATURE_WEAPONS_5STAR.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setFeaturedWeapon(w.id)}
                          className={`cursor-pointer rounded-lg border px-2 py-1 text-[9px] font-bold ${
                            w.id === featuredWpn.id
                              ? 'border-amber-300 bg-amber-400 text-slate-950'
                              : 'border-slate-700 bg-slate-900 text-slate-300'
                          }`}
                        >
                          {w.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeBanner === 'standard' && (
                <>
                  <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-bold text-violet-300">
                    ตู้ถาวร · สุ่มตัวละคร 5★ & อาวุธ
                  </span>
                  <h2
                    className="mt-1 text-sm leading-snug font-black text-amber-100 drop-shadow-[0_0_8px_rgba(167,139,250,0.45)]"
                    style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
                  >
                    เสียงเพรียกแห่งดาราจักรนิรันดร์ — บทบันทึกผู้พเนจรข้ามกาลเวลา
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    สุ่มครบทุก 300 โรล เลือกรับตัวละคร 5★ ฟรี 1 ตัวทันที!
                  </p>

                  {/* 300-Pull Milestone Progress */}
                  <div className="mt-3 rounded-xl border border-violet-500/35 bg-slate-950/75 p-2.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-violet-200">สะสมแต้มเลือก 5★ ฟรี</span>
                      <span className="font-mono font-bold text-amber-300">
                        {Math.min(300, standardPulls - state.gacha.standardSelectorClaimedCount * 300)} / 300 โรล
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-violet-500 to-amber-400"
                        style={{
                          width: `${Math.min(100, ((standardPulls - state.gacha.standardSelectorClaimedCount * 300) / 300) * 100)}%`,
                        }}
                      />
                    </div>
                    {available300Claims > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowSelector300(true)}
                        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg bg-amber-400 py-1.5 text-[11px] font-black text-slate-950 animate-pulse"
                      >
                        <Gift className="h-3.5 w-3.5" />
                        กดเลือกรับตัวละคร 5★ ฟรี ({available300Claims} สิทธิ์)
                      </button>
                    )}
                  </div>
                </>
              )}

              {/* Pity Counter & Rates Box */}
              <div className="mt-3 space-y-2 rounded-xl border border-amber-400/25 bg-slate-950/85 p-2.5 text-[10px]">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-300/35 bg-amber-500/10 px-2.5 py-1.5">
                  <span className="leading-relaxed font-black text-amber-200">
                    ✦ สุ่มอีก{' '}
                    <span className="font-mono text-xs text-yellow-300">
                      {Math.max(1, cfg.hardPity - bState.pity5)}
                    </span>{' '}
                    ครั้ง การันตี 5★
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] leading-relaxed font-black ${
                      bState.isGuaranteed
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-sky-500/25 text-sky-200'
                    }`}
                  >
                    {activeBanner === 'standard'
                      ? 'สุ่มรวม 5★'
                      : bState.isGuaranteed
                        ? 'การันตีหน้าตู้ 100%'
                        : activeBanner === 'weapon'
                          ? 'เรท 75/25'
                          : 'เรท 50/50'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[9.5px] text-slate-300">
                  <span className="font-mono">
                    Pity 5★: <strong className="text-amber-300">{bState.pity5}</strong> / {cfg.hardPity} · Soft Pity โรล {cfg.softPityStart}
                  </span>
                  <span className="font-mono text-slate-400">รวม {bState.totalPulls} โรล</span>
                </div>
              </div>
            </div>

            {/* Bottom-Anchored Pull x1 / x10 Buttons (min-h-48px) */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handlePull(1)}
                className="rpg-btn-arcane min-h-[50px] cursor-pointer rounded-2xl py-2.5 text-center"
              >
                <p className="flex items-center justify-center gap-1.5 text-xs font-black text-white">
                  <FantasyIcon
                    src="/assets/ui/icon_summon_ticket.png"
                    alt="Ticket"
                    className="h-4 w-4"
                    fallback={<Sparkles className="h-3.5 w-3.5 text-amber-300" />}
                  />
                  สุ่ม 1 ครั้ง (x1)
                </p>
                <p className="mt-0.5 flex items-center justify-center gap-1 font-mono text-[10px] text-violet-200">
                  <FantasyIcon
                    src="/assets/ui/icon_astral_gem.png"
                    alt="Gems"
                    className="h-3.5 w-3.5"
                    fallback={<Gem className="h-3 w-3" />}
                  />
                  {PULL_COST_GEMS}
                </p>
              </button>

              <button
                type="button"
                onClick={() => handlePull(10)}
                className="rpg-btn-gold min-h-[50px] cursor-pointer rounded-2xl py-2.5 text-center"
              >
                <p className="flex items-center justify-center gap-1.5 text-xs font-black">
                  <FantasyIcon
                    src="/assets/ui/icon_summon_ticket.png"
                    alt="Ticket"
                    className="h-4 w-4"
                    fallback={<Sparkles className="h-3.5 w-3.5" />}
                  />
                  สุ่ม 10 ครั้ง (x10)
                </p>
                <p className="mt-0.5 flex items-center justify-center gap-1 font-mono text-[10px] font-bold">
                  <FantasyIcon
                    src="/assets/ui/icon_astral_gem.png"
                    alt="Gems"
                    className="h-3.5 w-3.5"
                    fallback={<Gem className="h-3 w-3" />}
                  />
                  {(PULL_COST_GEMS * 10).toLocaleString()}
                </p>
              </button>
            </div>
          </>
        )}
      </div>

      {/* HSR-Style Shooting Star + Card-by-Card Splash Reveal + 10-Pull Summary (Lazy Loaded) */}
      {lastResults && (
        <Suspense fallback={null}>
          <GachaCinematicOverlay results={lastResults} onClose={() => setLastResults(null)} />
        </Suspense>
      )}

      {/* Summon History Modal (Latest 50 Pulls) */}
      {showHistory && (
        <div className="absolute inset-0 z-40 flex flex-col bg-[#060910]/95 p-3 backdrop-blur-md">
          <div className="rpg-bg-astral rpg-panel-ornate flex min-h-0 flex-1 flex-col rounded-3xl p-3.5">
            <div className="mb-2.5 flex shrink-0 items-center justify-between border-b border-amber-400/25 pb-2">
              <div>
                <h3 className="font-display text-sm leading-relaxed font-black text-amber-200">
                  ประวัติการสุ่มล่าสุด (สูงสุด 50 ครั้ง)
                </h3>
                <p className="text-[10px] leading-relaxed text-slate-400">
                  บันทึกทั้งหมด {(state.gachaHistory ?? state.gacha.history ?? []).slice(0, 50).length} รายการ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="cursor-pointer rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-amber-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto text-[10px]">
              {(state.gachaHistory ?? state.gacha.history ?? []).length === 0 ? (
                <p className="p-6 text-center leading-relaxed text-slate-500">ยังไม่มีประวัติการสุ่ม</p>
              ) : (
                (state.gachaHistory ?? state.gacha.history ?? []).slice(0, 50).map((h) => {
                  const bannerLabel =
                    h.banner === 'character'
                      ? 'ตู้ตัวละครลิมิเต็ด'
                      : h.banner === 'weapon'
                        ? 'ตู้อาวุธวิถี'
                        : 'ตู้ถาวรดาราจักร';
                  const dt = new Date(h.timestamp || Date.now());
                  const timeStr = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')} · ${dt.getDate()}/${dt.getMonth() + 1}`;

                  return (
                    <div
                      key={h.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 ${
                        h.rarity === 5
                          ? 'border-amber-300/65 bg-amber-950/45 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                          : h.rarity === 4
                            ? 'border-violet-400/50 bg-violet-950/35 text-violet-200'
                            : 'border-slate-800 bg-slate-900/80 text-slate-300'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate leading-relaxed font-black">
                          [{h.rarity}★] {h.nameTh}{' '}
                          {h.badgeText ? (
                            <span className="ml-1 rounded bg-black/40 px-1 py-0.2 font-mono text-[8.5px]">
                              {h.badgeText}
                            </span>
                          ) : null}
                        </p>
                        <p className="text-[9px] leading-relaxed opacity-75">
                          {bannerLabel} · {timeStr}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[9.5px] font-bold opacity-85">
                        Pity #{h.pityAtPull}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Standard 300-Pull Free 5★ Selector Modal */}
      {showSelector300 && (
        <div className="absolute inset-0 z-40 flex flex-col bg-slate-950/95 p-3">
          <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-black text-amber-300">เลือกรับตัวละคร 5★ ฟรี (ครบ 300 โรล)</h3>
            <button
              type="button"
              onClick={() => setShowSelector300(false)}
              className="cursor-pointer rounded-lg bg-slate-800 p-1 text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto">
            {STANDARD_5STAR_CHARACTERS.map((char) => (
              <button
                key={char.id}
                type="button"
                onClick={() => {
                  claimStandard300Selector(char.id);
                  setShowSelector300(false);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-400/40 bg-slate-900 p-2.5 text-left hover:bg-slate-800"
              >
                <HeroPortrait
                  heroId={char.id}
                  variant="avatar"
                  className="h-9 w-9 shrink-0 rounded-lg border border-amber-300/50"
                />
                <div>
                  <p className="text-xs font-bold text-white">{char.name}</p>
                  <p className="text-[9px] text-amber-300">
                    E{state.heroEidolons[char.id] ?? 0} · {char.elementLabelTh}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
