import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { ChevronRight, SkipForward, Sparkles, Star, Sword } from 'lucide-react';
import { CHARACTER_MAP, PLAYABLE_CHARACTERS } from '../data/characters';
import { UPCOMING_WEAPON_ICONS } from '../data/upcomingAssets';
import type { SummonPullOutcome } from '../types/gacha';
import { audioEngine } from '../utils/audioEngine';
import { haptics } from '../utils/haptics';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';
import { HeroPortrait } from './HeroPortrait';

interface GachaCinematicOverlayProps {
  results: SummonPullOutcome[] | null;
  onClose: () => void;
}

type Phase = 'meteor' | 'reveal' | 'summary';

function resolveHeroId(item: SummonPullOutcome): string | null {
  if (item.itemType !== 'character') return null;
  if (CHARACTER_MAP[item.itemId]) return item.itemId;
  return PLAYABLE_CHARACTERS.find((c) => c.name === item.nameTh)?.id ?? null;
}

export function GachaCinematicOverlay({ results, onClose }: GachaCinematicOverlayProps) {
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const [phase, setPhase] = useState<Phase>('meteor');
  const [revealIdx, setRevealIdx] = useState(0);
  const [splashImgError, setSplashImgError] = useState(false);

  const maxRarity = useMemo(() => {
    if (!results || results.length === 0) return 3;
    return Math.max(...results.map((r) => r.rarity)) as 3 | 4 | 5;
  }, [results]);

  // Reset cinematic whenever a new pull batch arrives
  useEffect(() => {
    if (!results || results.length === 0) return;
    setPhase('meteor');
    setRevealIdx(0);
    setSplashImgError(false);

    // Play shooting star + rarity chime + special 5★ haptic pattern
    audioEngine.playUiTap();
    soundEngine.playGachaPull(maxRarity);
    if (maxRarity === 5) {
      haptics.gacha5StarPattern();
    } else if (maxRarity === 4) {
      haptics.mediumImpact();
    }

    const meteorDuration = perf.targetFps === 30 ? 1150 : 1350;
    const timer = window.setTimeout(() => {
      setPhase('reveal');
    }, meteorDuration);
    return () => window.clearTimeout(timer);
  }, [results, maxRarity, perf.targetFps]);

  useEffect(() => {
    setSplashImgError(false);
  }, [revealIdx, phase]);

  if (!results || results.length === 0) return null;

  const isLowParticles = perf.particleDensity === 'off';
  const currentItem = results[revealIdx] ?? results[0];
  const currentHeroId = resolveHeroId(currentItem);
  const currentHeroDef = currentHeroId ? CHARACTER_MAP[currentHeroId] : null;
  const currentWeaponImg =
    currentItem.itemType === 'weapon' ? UPCOMING_WEAPON_ICONS[currentItem.itemId] : undefined;

  const handleSkipToSummary = () => {
    audioEngine.playUiTap();
    setPhase('summary');
  };

  const handleAdvanceReveal = () => {
    audioEngine.playUiTap();
    if (revealIdx + 1 < results.length) {
      const next = results[revealIdx + 1];
      if (next.rarity >= 4) {
        soundEngine.playGachaPull(next.rarity);
      }
      setRevealIdx((i) => i + 1);
    } else {
      setPhase('summary');
    }
  };

  const meteorPalette =
    maxRarity === 5
      ? {
          sky: 'from-[#1a1030] via-[#2b1838] to-[#060912]',
          trail: 'from-amber-200 via-yellow-400 via-fuchsia-400 to-transparent',
          core: 'bg-amber-200 shadow-[0_0_50px_18px_rgba(253,224,71,0.95)]',
          label: '✦ แสงดาราจักรระดับตำนาน 5★ กำลังจุติ! ✦',
          labelCls: 'text-amber-200',
        }
      : maxRarity === 4
        ? {
            sky: 'from-[#150c2b] via-[#221144] to-[#060912]',
            trail: 'from-fuchsia-200 via-violet-400 to-transparent',
            core: 'bg-violet-200 shadow-[0_0_42px_14px_rgba(192,132,252,0.9)]',
            label: '✦ ดาวตกสีม่วง 4★ พุ่งผ่านฟากฟ้า! ✦',
            labelCls: 'text-violet-200',
          }
        : {
            sky: 'from-[#071529] via-[#0c2340] to-[#060912]',
            trail: 'from-sky-100 via-cyan-400 to-transparent',
            core: 'bg-sky-200 shadow-[0_0_34px_12px_rgba(56,189,248,0.85)]',
            label: '✦ ดาวตกสีคราม 3★ นำทางสู่เอเธอร์เนีย ✦',
            labelCls: 'text-sky-200',
          };

  return (
    <div className="absolute inset-0 z-50 flex flex-col overflow-hidden bg-[#050812] text-slate-100 select-none">
      {/* Persistent Top-Right [ข้าม (Skip)] Button */}
      {phase !== 'summary' && (
        <div
          className="absolute top-0 right-3 z-50"
          style={{ paddingTop: 'max(0.85rem, env(safe-area-inset-top))' }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSkipToSummary();
            }}
            className="flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border border-amber-300/65 bg-slate-950/85 px-3 py-1 text-[11px] leading-relaxed font-black text-amber-200 shadow-lg hover:bg-amber-500/20 active:scale-95"
          >
            <SkipForward className="h-3.5 w-3.5" />
            ข้าม (Skip)
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* PHASE 1: HSR-STYLE NIGHT SKY SHOOTING STAR METEOR                 */}
      {/* ================================================================= */}
      {phase === 'meteor' && (
        <div
          onClick={() => setPhase('reveal')}
          className={`relative flex flex-1 cursor-pointer flex-col items-center justify-center overflow-hidden bg-gradient-to-b ${meteorPalette.sky}`}
        >
          {/* Starfield */}
          {!isLowParticles && (
            <div className="pointer-events-none absolute inset-0">
              {Array.from({ length: 24 }, (_, idx) => (
                <span
                  key={idx}
                  className="absolute h-1 w-1 animate-pulse rounded-full bg-white/75"
                  style={{
                    left: `${(idx * 37 + 11) % 94}%`,
                    top: `${(idx * 53 + 7) % 88}%`,
                    animationDelay: `${(idx % 6) * 180}ms`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Diagonal Shooting Star Trail */}
          <div className="relative flex h-64 w-full items-center justify-center">
            <div className="animate-cutin-slash relative flex -rotate-[28deg] items-center">
              <div className={`h-5 w-5 rounded-full ${meteorPalette.core}`} />
              <div
                className={`-ml-2 h-2.5 w-72 rounded-r-full bg-gradient-to-r ${meteorPalette.trail} blur-[1px]`}
              />
            </div>

            {maxRarity === 5 && (
              <div className="pointer-events-none absolute h-48 w-48 animate-ping rounded-full border-2 border-amber-300/50" />
            )}
          </div>

          <p
            className={`mt-4 rounded-full border border-white/15 bg-slate-950/75 px-4 py-1.5 text-xs leading-relaxed font-black shadow-xl ${meteorPalette.labelCls}`}
          >
            {meteorPalette.label}
          </p>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-400">แตะหน้าจอเพื่อเปิดผลทันที</p>
        </div>
      )}

      {/* ================================================================= */}
      {/* PHASE 2: FULL-SCREEN SPLASH ART CARD-BY-CARD REVEAL               */}
      {/* ================================================================= */}
      {phase === 'reveal' && (
        <div
          key={currentItem.id}
          onClick={handleAdvanceReveal}
          className="relative flex flex-1 cursor-pointer flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#0b1022] via-[#101830] to-[#050812] px-4 py-10"
        >
          {/* Top Counter */}
          <div
            className="z-20 flex items-center gap-2"
            style={{ paddingTop: 'max(0.25rem, env(safe-area-inset-top))' }}
          >
            <span className="rounded-full border border-amber-300/45 bg-slate-950/80 px-3 py-0.5 font-mono text-[10px] font-black text-amber-200">
              {revealIdx + 1} / {results.length}
            </span>
          </div>

          {/* Center Splash Card */}
          <div className="relative z-20 flex w-full max-w-[340px] flex-col items-center">
            {/* Ambient Glow Halo behind 5★/4★ */}
            {perf.bloomGlow && (
              <div
                className={`pointer-events-none absolute -inset-6 rounded-full blur-3xl ${
                  currentItem.rarity === 5
                    ? 'bg-amber-400/35'
                    : currentItem.rarity === 4
                      ? 'bg-violet-500/30'
                      : 'bg-sky-500/20'
                }`}
              />
            )}

            <div
              className={`animate-gacha-card relative w-full overflow-hidden rounded-3xl border-2 p-3 shadow-2xl ${
                currentItem.rarity === 5
                  ? 'rpg-frame-5star shimmer-5star border-amber-300 shadow-[0_0_40px_rgba(251,191,36,0.6)]'
                  : currentItem.rarity === 4
                    ? 'rpg-frame-4star border-violet-300 shadow-[0_0_28px_rgba(167,139,250,0.45)]'
                    : 'border-sky-400/55 bg-slate-950/90'
              }`}
            >
              {/* Badges Row */}
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-0.5">
                  {Array.from({ length: currentItem.rarity }, (_, idx) => (
                    <Star
                      key={idx}
                      className={`h-4 w-4 ${
                        currentItem.rarity === 5
                          ? 'fill-amber-300 text-amber-300'
                          : currentItem.rarity === 4
                            ? 'fill-violet-300 text-violet-300'
                            : 'fill-sky-300 text-sky-300'
                      }`}
                    />
                  ))}
                </span>

                {currentItem.badgeText === 'NEW!' ? (
                  <span className="rounded-full bg-emerald-400 px-2.5 py-0.5 font-mono text-[10px] font-black text-slate-950 shadow">
                    NEW!
                  </span>
                ) : (
                  <span className="rounded-full border border-amber-300/60 bg-amber-500/25 px-2.5 py-0.5 text-[9.5px] leading-relaxed font-black text-amber-200">
                    {currentItem.badgeText ? `${currentItem.badgeText} · ` : 'ซ้ำ · '}+
                    {currentItem.rarity === 5 ? 50 : currentItem.rarity === 4 ? 20 : 5} เศษแสงดารา
                  </span>
                )}
              </div>

              {/* 2D Splash Artwork */}
              <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-slate-950/85">
                {currentHeroDef && !splashImgError ? (
                  <img
                    src={currentHeroDef.cutinImage}
                    alt={currentHeroDef.name}
                    onError={() => setSplashImgError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : currentWeaponImg && !splashImgError ? (
                  <img
                    src={`.${currentWeaponImg}`}
                    alt={currentItem.nameTh}
                    onError={() => setSplashImgError(true)}
                    className="h-44 w-44 object-contain drop-shadow-[0_0_24px_rgba(251,191,36,0.5)]"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-amber-200">
                    {currentItem.itemType === 'weapon' ? (
                      <Sword className="h-14 w-14 text-amber-300" />
                    ) : (
                      <Sparkles className="h-14 w-14 text-amber-300" />
                    )}
                    <span className="text-xs leading-relaxed font-bold">{currentItem.nameTh}</span>
                  </div>
                )}
              </div>

              {/* Name & Lore Subtitle */}
              <div className="mt-3 text-center">
                <h3 className="font-display text-lg leading-relaxed font-black text-white">
                  {currentItem.nameTh}
                </h3>
                <p className="text-[11px] leading-relaxed text-amber-200/90">
                  {currentItem.subText}
                </p>
              </div>
            </div>
          </div>

          {/* Tap Hint */}
          <div className="z-20 flex items-center gap-1 text-[11px] leading-relaxed font-bold text-amber-200/90">
            <span>
              {revealIdx + 1 < results.length ? 'แตะเพื่อเปิดใบถัดไป' : 'แตะเพื่อดูสรุปผลทั้งหมด'}
            </span>
            <ChevronRight className="h-4 w-4 animate-pulse" />
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PHASE 3: 10-PULL SUMMARY GRID                                     */}
      {/* ================================================================= */}
      {phase === 'summary' && (
        <div className="flex min-h-0 flex-1 flex-col p-3">
          <div
            className="rpg-panel-ornate rpg-bg-astral flex min-h-0 flex-1 flex-col rounded-3xl p-3.5"
            style={{ marginTop: 'max(0.25rem, env(safe-area-inset-top))' }}
          >
            <div className="mb-2 flex shrink-0 items-center justify-between border-b border-amber-400/25 pb-2">
              <h3 className="font-display flex items-center gap-1.5 text-sm leading-relaxed font-black text-amber-200">
                <Sparkles className="h-4 w-4 text-amber-300" />
                สรุปผลการอัญเชิญ ({results.length} ครั้ง)
              </h3>
              <span className="font-mono text-[10px] font-bold text-amber-300">
                5★ ×{results.filter((r) => r.rarity === 5).length} · 4★ ×
                {results.filter((r) => r.rarity === 4).length}
              </span>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto py-1">
              {results.map((item, idx) => {
                const heroId = resolveHeroId(item);
                const wpnImg =
                  item.itemType === 'weapon' ? UPCOMING_WEAPON_ICONS[item.itemId] : undefined;
                const cardStyle =
                  item.rarity === 5
                    ? 'rpg-frame-5star shimmer-5star border-amber-300 bg-gradient-to-b from-amber-800/70 via-amber-950/80 to-slate-950'
                    : item.rarity === 4
                      ? 'rpg-frame-4star border-violet-400/80 bg-gradient-to-b from-violet-950/70 to-slate-950'
                      : 'border-sky-400/45 bg-sky-950/35';

                return (
                  <div
                    key={item.id}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className={`animate-gacha-card flex flex-col justify-between rounded-2xl border-2 p-2.5 ${cardStyle}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="flex items-center gap-0.5">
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
                        {item.badgeText === 'NEW!' ? (
                          <span className="rounded bg-emerald-400 px-1.5 py-0.5 font-mono text-[8px] font-black text-slate-950">
                            NEW!
                          </span>
                        ) : (
                          <span className="rounded bg-amber-500/25 px-1.5 py-0.5 font-mono text-[8px] font-bold text-amber-200">
                            +{item.rarity === 5 ? 50 : item.rarity === 4 ? 20 : 5} เศษดารา
                          </span>
                        )}
                      </div>

                      {heroId ? (
                        <HeroPortrait
                          heroId={heroId}
                          variant="banner"
                          className="mt-1.5 h-20 w-full rounded-xl border border-amber-300/50"
                        />
                      ) : wpnImg ? (
                        <div className="mt-1.5 flex h-20 w-full items-center justify-center rounded-xl border border-amber-300/40 bg-slate-950/75">
                          <img src={`.${wpnImg}`} alt={item.nameTh} className="h-16 w-16 object-contain" />
                        </div>
                      ) : null}

                      <p className="mt-1.5 truncate text-[11px] leading-relaxed font-black text-white">
                        {item.nameTh}
                      </p>
                      <p className="truncate text-[9px] leading-relaxed text-slate-300">
                        {item.subText}
                      </p>
                    </div>
                    <p className="tabular-nums mt-1 font-mono text-[8.5px] text-slate-400">
                      {item.itemType === 'character' ? 'ตัวละคร' : 'อาวุธ'} · Pity #{item.pityAtPull}
                    </p>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playUiTap();
                onClose();
              }}
              className="rpg-btn-gold mt-2.5 min-h-[44px] w-full shrink-0 cursor-pointer rounded-2xl text-xs leading-relaxed font-black active:scale-95"
            >
              ยืนยัน
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
