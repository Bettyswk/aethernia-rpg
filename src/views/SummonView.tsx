import { useState } from 'react';
import { Gem, Gift, History, ShoppingBag, Sparkles, Star, Sword, X } from 'lucide-react';
import { FantasyIcon } from '../components/FantasyIcon';
import { HeroPortrait } from '../components/HeroPortrait';
import { useGame } from '../context/GameContext';
import {
  CHARACTER_MAP,
  LIMITED_5STAR_CHARACTERS,
  PLAYABLE_CHARACTERS,
  STANDARD_5STAR_CHARACTERS,
} from '../data/characters';
import { formatModifierLabel } from '../data/equipment';
import { GACHA_WEAPONS_5STAR, PULL_COST_GEMS } from '../data/gacha';
import { PATHS } from '../data/lore';
import { UPCOMING_WEAPON_ICONS } from '../data/upcomingAssets';
import { SIGNATURE_WEAPONS_5STAR } from '../data/weapons';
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
    addTestGems,
    openCodex,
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

      {/* Stardust & Quick Test Gems Strip */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/60 px-3 py-1.5 text-[10px]">
        <span className="flex items-center gap-1 font-mono font-bold text-fuchsia-300">
          <Sparkles className="h-3.5 w-3.5" />
          ละอองดาว (Stardust): {state.gacha.stardust.toLocaleString()}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => addTestGems(16000)}
            className="cursor-pointer rounded bg-violet-500/20 px-2 py-0.5 font-mono text-[9px] font-bold text-violet-200 ring-1 ring-violet-400/40 hover:bg-violet-500/30"
          >
            +16,000 Gems (Test)
          </button>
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
            <div className="arcane-glass relative overflow-hidden rounded-2xl border-amber-400/50 bg-gradient-to-br from-[#191d3b] via-[#10162d] to-[#090d16] p-3.5 shadow-2xl">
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
                      <span className="inline-block rounded-full border border-amber-300/50 bg-amber-500/20 px-2 py-0.5 text-[9px] font-black tracking-wide text-amber-200">
                        ✦ FEATURED RATE-UP · 50/50
                      </span>
                      <div className="mt-1 flex items-center gap-0.5">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star key={i} className="h-3 w-3 fill-amber-300 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
                        ))}
                      </div>
                      <h2 className="font-display mt-0.5 text-lg font-black text-white">
                        {featuredChar.name}
                      </h2>
                      <p className="text-[10px] font-medium text-amber-100/90">{featuredChar.titleTh}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1 text-[9px]">
                        <span className="rounded-md border border-amber-400/35 bg-slate-950/75 px-1.5 py-0.5 font-bold text-amber-200">
                          {featuredChar.elementLabelTh}
                        </span>
                        <span className="rounded-md border border-sky-400/35 bg-slate-950/75 px-1.5 py-0.5 font-bold text-sky-200">
                          {featuredChar.pathLabelTh}
                        </span>
                      </div>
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
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">
                          อาวุธประจำตัว 5★ · 75/25
                        </span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                          {PATHS[featuredWpn.path].nameTh}
                        </span>
                      </div>
                      <h2 className="font-display mt-1 text-sm font-black text-amber-200">
                        {featuredWpn.name}
                      </h2>
                      <p className="mt-0.5 font-mono text-[10px] text-emerald-300">
                        Base ATK +{featuredWpn.baseAtk} · Base HP +{featuredWpn.baseHp}
                        {featuredWpnOwner ? ` · ประจำตัว: ${featuredWpnOwner.name}` : ''}
                      </p>
                      <p className="mt-1 text-[9px] text-slate-300">{featuredWpn.passiveDesc}</p>
                      {featuredWpn.signatureBonusDesc && (
                        <p className="mt-0.5 text-[9px] font-semibold text-amber-300">
                          ★ {featuredWpn.signatureBonusDesc}
                        </p>
                      )}
                    </div>
                    <div className="rpg-card-frame-5star shimmer-5star flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-950/75 p-1.5 shadow-[0_0_20px_rgba(251,191,36,0.35)]">
                      <FantasyIcon
                        src={UPCOMING_WEAPON_ICONS[featuredWpn.id] ?? ''}
                        alt={featuredWpn.name}
                        className="h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]"
                        fallback={<Sword className="h-8 w-8 text-amber-300" />}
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
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-950/80 p-2.5 text-[10px]">
                <div>
                  <p className="text-slate-400">Pity ปัจจุบัน (5★)</p>
                  <p className="font-mono text-sm font-black text-amber-300">
                    {bState.pity5} / {cfg.hardPity}
                  </p>
                  <p className="text-[9px] text-slate-400">
                    Soft Pity เริ่มโรล {cfg.softPityStart} · เรทฐาน {(cfg.base5 * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="flex flex-col justify-between text-right">
                  <div>
                    <p className="text-slate-400">สถานะหน้าตู้</p>
                    <p
                      className={`font-bold ${
                        bState.isGuaranteed ? 'text-emerald-300' : 'text-sky-300'
                      }`}
                    >
                      {activeBanner === 'standard'
                        ? 'สุ่มรวม 5★'
                        : bState.isGuaranteed
                          ? 'การันตีหน้าตู้ 100%!'
                          : activeBanner === 'weapon'
                            ? 'เรท 75/25'
                            : 'เรท 50/50'}
                    </p>
                  </div>
                  <p className="font-mono text-[9px] text-slate-400">สุ่มไปแล้ว {bState.totalPulls} โรล</p>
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

      {/* Summon Result Modal with Ornate Panel & 5★/4★ Card Frames */}
      {lastResults && (
        <div className="absolute inset-0 z-40 flex flex-col bg-slate-950/92 p-3 backdrop-blur-xs">
          <div className="rpg-panel-ornate rpg-bg-stone flex min-h-0 flex-1 flex-col rounded-2xl p-3">
          <div className="mb-2 flex items-center justify-between border-b border-amber-400/25 pb-2">
            <h3 className="font-display flex items-center gap-1.5 text-sm font-black text-amber-300">
              <Sparkles className="h-4 w-4" />
              ผลการอัญเชิญ ({lastResults.length} ครั้ง)
            </h3>
            <button
              type="button"
              onClick={() => setLastResults(null)}
              className="cursor-pointer rounded-lg bg-slate-800 p-1 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto py-1">
            {lastResults.map((item, idx) => {
              const cardStyle =
                item.rarity === 5
                  ? 'rpg-card-frame-5star animate-gold-burst shimmer-5star border-amber-300 bg-gradient-to-b from-amber-800/75 via-amber-950/80 to-slate-950'
                  : item.rarity === 4
                    ? 'rpg-card-frame-4star border-violet-400/80 bg-gradient-to-b from-violet-950/70 to-slate-950'
                    : 'border-sky-400/45 bg-sky-950/35';

              const badgeDisplay =
                item.badgeText === 'EIDOLON UP!' ? 'EIDOLON +1' : item.badgeText;

              return (
                <div
                  key={item.id}
                  style={{ animationDelay: `${idx * 55}ms` }}
                  className={`animate-gacha-card flex flex-col justify-between rounded-xl border-2 p-2.5 ${cardStyle}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-0.5 font-mono text-[10px] font-black text-amber-300">
                        {Array.from({ length: item.rarity }, (_, sIdx) => (
                          <Star
                            key={sIdx}
                            className={`h-2.5 w-2.5 ${
                              item.rarity === 5
                                ? 'fill-amber-300 text-amber-300'
                                : item.rarity === 4
                                  ? 'fill-violet-300 text-violet-300'
                                  : 'fill-sky-300 text-sky-300'
                            }`}
                          />
                        ))}
                      </span>
                      {badgeDisplay && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 font-mono text-[8px] font-black shadow ${
                            badgeDisplay === 'NEW!'
                              ? 'bg-emerald-400 text-slate-950'
                              : badgeDisplay === 'EIDOLON +1'
                                ? 'bg-amber-300 text-slate-950'
                                : 'bg-fuchsia-400 text-slate-950'
                          }`}
                        >
                          {badgeDisplay}
                        </span>
                      )}
                    </div>
                    {item.itemType === 'character' &&
                      (() => {
                        const matched = PLAYABLE_CHARACTERS.find((c) => c.name === item.nameTh);
                        return matched ? (
                          <HeroPortrait
                            heroId={matched.id}
                            variant="banner"
                            className="mt-1.5 h-24 w-full rounded-lg border border-amber-300/50"
                          />
                        ) : null;
                      })()}
                    <p className="mt-1 text-xs font-black text-white">{item.nameTh}</p>
                    <p className="mt-0.5 text-[9px] text-slate-300">{item.subText}</p>
                  </div>
                  <p className="tabular-nums mt-1.5 font-mono text-[8px] text-slate-400">
                    {item.itemType === 'character' ? 'ตัวละคร' : 'อาวุธ'} · Pity #{item.pityAtPull}
                  </p>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setLastResults(null)}
            className="rpg-btn-gold mt-2 w-full cursor-pointer rounded-xl py-2.5 text-xs font-black"
          >
            ยืนยัน
          </button>
          </div>
        </div>
      )}

      {/* Summon History Modal */}
      {showHistory && (
        <div className="absolute inset-0 z-40 flex flex-col bg-slate-950/95 p-3">
          <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-black text-white">ประวัติการสุ่มล่าสุด ({state.gacha.history.length})</h3>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="cursor-pointer rounded-lg bg-slate-800 p-1 text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto font-mono text-[10px]">
            {state.gacha.history.length === 0 ? (
              <p className="p-4 text-center text-slate-500">ยังไม่มีประวัติการสุ่ม</p>
            ) : (
              state.gacha.history.map((h) => (
                <div
                  key={h.id}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 ${
                    h.rarity === 5
                      ? 'border-amber-400/50 bg-amber-950/40 text-amber-200'
                      : h.rarity === 4
                        ? 'border-violet-500/40 bg-violet-950/30 text-violet-200'
                        : 'border-slate-800 bg-slate-900 text-slate-400'
                  }`}
                >
                  <span>
                    [{h.rarity}★] {h.nameTh} {h.badgeText ? `(${h.badgeText})` : ''}
                  </span>
                  <span className="text-[9px] opacity-80">Pity {h.pityAtPull}</span>
                </div>
              ))
            )}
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
