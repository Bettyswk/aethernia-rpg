import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  CheckCircle2,
  Coins,
  FastForward,
  Flame,
  Gem,
  Lock,
  Plus,
  Shield,
  Snowflake,
  Sparkles,
  Swords,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  ARTIFACT_DUNGEONS,
  ARTIFACT_DUNGEON_MAP,
  ARTIFACT_DUNGEON_STAMINA_COST,
  ARTIFACT_DUNGEON_TIERS,
  computeRegeneratedStamina,
  getArtifactTierKey,
  MAX_ASTRAL_STAMINA,
  MAX_STAMINA_REFILLS_PER_DAY,
  STAMINA_REFILL_AMOUNT,
  STAMINA_REFILL_GEM_COST,
  type ArtifactDungeonId,
} from '../data/artifactDungeons';
import { EQUIPMENT_SETS, formatModifierLabel } from '../data/equipment';
import { audioEngine } from '../utils/audioEngine';
import { performanceSettings } from '../utils/performanceSettings';
import { ArtifactIcon } from './ArtifactIcon';

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function ArtifactDungeonModal() {
  const {
    state,
    effectiveDateStr,
    artifactDungeonOpen,
    closeArtifactDungeon,
    lastArtifactDropResult,
    clearLastArtifactDropResult,
    startArtifactDungeon,
    sweepArtifactDungeon,
    refillAstralStamina,
    toggleAutoSalvage3Star,
    toggleArtifactLock,
  } = useGame();

  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const blurCls = perf.graphicsQuality === 'low' ? '' : 'backdrop-blur-md';

  const [selectedDungeonId, setSelectedDungeonId] = useState<ArtifactDungeonId>('solar_astral_sanctum');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!artifactDungeonOpen) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [artifactDungeonOpen]);

  if (!artifactDungeonOpen) return null;

  const staminaInfo = computeRegeneratedStamina(
    state.astralStamina ?? MAX_ASTRAL_STAMINA,
    state.lastStaminaRegenAt ?? nowMs,
    nowMs,
  );
  const currentStamina = staminaInfo.stamina;
  const refillsUsedToday =
    state.staminaRefillDate === effectiveDateStr ? (state.staminaRefillsToday ?? 0) : 0;
  const refillsLeft = Math.max(0, MAX_STAMINA_REFILLS_PER_DAY - refillsUsedToday);
  const clearedSet = new Set(state.clearedArtifactTiers ?? []);
  const activeDungeon = ARTIFACT_DUNGEON_MAP[selectedDungeonId];

  return (
    <div className={`absolute inset-0 z-50 flex flex-col bg-[#060910]/94 p-2.5 text-slate-100 ${blurCls}`}>
      <div className="rpg-bg-astral rpg-panel-ornate flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-amber-300/45 p-3.5 shadow-[0_0_32px_rgba(251,191,36,0.2)]">
        {/* Header */}
        <div className="mb-2.5 flex shrink-0 items-center justify-between border-b border-amber-400/30 pb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-500/20 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.3)]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                ดันเจี้ยนอาร์ติแฟกต์ (Artifact Dungeons)
              </h2>
              <p className="text-[10px] leading-relaxed text-slate-300">
                ฟาร์มเซ็ตอาร์ติแฟกต์ระดับ 3★–5★ และผงผลึกเสริมพลัง
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              closeArtifactDungeon();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดดันเจี้ยนอาร์ติแฟกต์"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Astral Stamina Bar */}
        <div className="mb-2 flex shrink-0 items-center justify-between gap-2 rounded-2xl border border-cyan-400/35 bg-slate-950/85 px-3 py-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-cyan-300" />
              <span className="text-[11px] leading-relaxed font-black text-cyan-100">
                พลังงานดารา (Astral Stamina)
              </span>
              <span className="rounded-md bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[11px] font-black text-cyan-200">
                {currentStamina} / {MAX_ASTRAL_STAMINA}
              </span>
            </div>
            <p className="text-[9.5px] leading-relaxed text-slate-400">
              {currentStamina >= MAX_ASTRAL_STAMINA
                ? 'พลังงานเต็มแล้ว (ใช้รอบละ 20 หน่วย · แพ้ไม่เสียพลังงาน)'
                : `ฟื้นฟู +1 ในอีก ${formatCountdown(staminaInfo.nextRegenInMs)} · ใช้รอบละ ${ARTIFACT_DUNGEON_STAMINA_COST} หน่วย`}
            </p>
          </div>

          <button
            type="button"
            disabled={refillsLeft <= 0 || state.resources.astralGems < STAMINA_REFILL_GEM_COST}
            onClick={() => {
              audioEngine.playUiTap();
              refillAstralStamina();
            }}
            className={`flex shrink-0 cursor-pointer flex-col items-center rounded-xl border px-2.5 py-1.5 text-[9.5px] leading-relaxed font-black transition-all active:scale-95 ${
              refillsLeft > 0 && state.resources.astralGems >= STAMINA_REFILL_GEM_COST
                ? 'border-amber-300/70 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                : 'cursor-not-allowed border-slate-800 bg-slate-900/70 text-slate-500'
            }`}
          >
            <span className="flex items-center gap-0.5">
              <Plus className="h-3 w-3" />
              {STAMINA_REFILL_AMOUNT} ⚡
            </span>
            <span className="flex items-center gap-0.5 font-mono text-[8.5px] opacity-90">
              <Gem className="h-2.5 w-2.5 text-violet-300" />
              {STAMINA_REFILL_GEM_COST} ({refillsLeft}/{MAX_STAMINA_REFILLS_PER_DAY})
            </span>
          </button>
        </div>

        {/* Auto-Salvage 3★ Toggle Bar */}
        <button
          type="button"
          onClick={toggleAutoSalvage3Star}
          className={`mb-2.5 flex shrink-0 cursor-pointer items-center justify-between rounded-xl border px-3 py-1.5 text-[10px] leading-relaxed font-bold transition-all ${
            state.autoSalvage3StarArtifacts
              ? 'border-emerald-400/60 bg-emerald-950/45 text-emerald-200'
              : 'border-slate-800 bg-slate-950/75 text-slate-400 hover:border-slate-600'
          }`}
        >
          <span>ย่อยอาร์ติแฟกต์ 3★ อัตโนมัติหลังจบด่าน (แปลงเป็นผงผลึกทันที)</span>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-black ${
              state.autoSalvage3StarArtifacts
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {state.autoSalvage3StarArtifacts ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* 2 Main Dungeons Switcher */}
        <div className="mb-2.5 grid shrink-0 grid-cols-2 gap-2">
          {ARTIFACT_DUNGEONS.map((d) => {
            const active = selectedDungeonId === d.id;
            const Icon = d.id === 'solar_astral_sanctum' ? Flame : Snowflake;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  audioEngine.playUiTap();
                  setSelectedDungeonId(d.id);
                }}
                className={`flex cursor-pointer flex-col items-start rounded-2xl border p-2.5 text-left transition-all active:scale-[0.98] ${
                  active
                    ? `${d.accentBorder} bg-gradient-to-br ${d.themeGradient} shadow-[0_0_16px_rgba(251,191,36,0.18)]`
                    : 'border-slate-800 bg-slate-950/75 text-slate-400 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      d.id === 'solar_astral_sanctum' ? 'text-amber-300' : 'text-cyan-300'
                    }`}
                  />
                  <span className="text-[11px] leading-relaxed font-black text-white">
                    {d.nameTh}
                  </span>
                </div>
                <p className="mt-0.5 text-[9px] leading-relaxed text-amber-200/85">
                  {d.setDisplayNames.join(' · ')}
                </p>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content: Set Preview + 5 Tiers */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
          {/* Active Dungeon Set Preview Card */}
          <div
            className={`rounded-2xl border bg-gradient-to-br p-3 ${activeDungeon.accentBorder} ${activeDungeon.themeGradient}`}
          >
            <p className="text-[10.5px] leading-relaxed font-bold text-amber-200">
              {activeDungeon.enemyThemeDescTh}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {activeDungeon.dropSetIds.map((setId) => {
                const setDef = EQUIPMENT_SETS[setId];
                return (
                  <div
                    key={setId}
                    className="flex items-start gap-2 rounded-xl border border-white/10 bg-slate-950/75 p-2"
                  >
                    <ArtifactIcon
                      setId={setId}
                      slot="head"
                      rarity="legendary"
                      className="h-9 w-9 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10px] leading-relaxed font-black text-amber-200">
                        {setDef.nameTh}
                      </p>
                      <p className="text-[8.5px] leading-relaxed text-slate-300">
                        2 ชิ้น: {setDef.twoPieceDesc}
                      </p>
                      <p className="line-clamp-2 text-[8.5px] leading-relaxed text-amber-100/85">
                        4 ชิ้น: {setDef.fourPieceDesc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5 Difficulty Tiers (I - V) */}
          <div className="space-y-2">
            {ARTIFACT_DUNGEON_TIERS.map((cfg) => {
              const tierKey = getArtifactTierKey(selectedDungeonId, cfg.tier);
              const isCleared = clearedSet.has(tierKey);
              const hasEnoughStamina = currentStamina >= cfg.staminaCost;

              return (
                <div
                  key={cfg.tier}
                  className={`rounded-2xl border p-3 transition-all ${
                    cfg.tier >= 4
                      ? 'border-amber-400/50 bg-slate-950/90'
                      : 'border-slate-800 bg-slate-950/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-black ${
                          cfg.tier >= 4
                            ? 'bg-gradient-to-br from-amber-400 to-yellow-300 text-slate-950'
                            : 'bg-slate-800 text-amber-200'
                        }`}
                      >
                        {cfg.roman}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs leading-relaxed font-black text-white">
                            ระดับความยาก {cfg.roman}
                          </span>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] font-bold text-cyan-200">
                            แนะนำ Lv.{cfg.recommendedLevel}
                          </span>
                          {cfg.guaranteed5StarMin >= 1 && (
                            <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[8.5px] font-black text-amber-300">
                              การันตี 5★
                            </span>
                          )}
                        </div>
                        <p className="text-[9.5px] leading-relaxed text-emerald-200/90">
                          {cfg.dropSummaryTh}
                        </p>
                      </div>
                    </div>

                    {isCleared && (
                      <span className="flex shrink-0 items-center gap-0.5 rounded-full border border-emerald-400/45 bg-emerald-950/60 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        ผ่านแล้ว
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      disabled={!hasEnoughStamina}
                      onClick={() => {
                        audioEngine.playUiTap();
                        startArtifactDungeon(selectedDungeonId, cfg.tier);
                      }}
                      className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[10px] leading-relaxed font-black transition-all active:scale-95 ${
                        hasEnoughStamina
                          ? 'rpg-btn-gold cursor-pointer'
                          : 'cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500'
                      }`}
                    >
                      <Swords className="h-3.5 w-3.5 shrink-0" />
                      สู้ ({cfg.staminaCost}⚡)
                    </button>

                    <button
                      type="button"
                      disabled={!isCleared || !hasEnoughStamina}
                      onClick={() => {
                        audioEngine.playUiTap();
                        sweepArtifactDungeon(selectedDungeonId, cfg.tier, 1);
                      }}
                      className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[10px] leading-relaxed font-black transition-all active:scale-95 ${
                        isCleared && hasEnoughStamina
                          ? 'cursor-pointer border-cyan-400/60 bg-cyan-950/75 text-cyan-100 hover:border-cyan-300'
                          : 'cursor-not-allowed border-slate-800 bg-slate-900/70 text-slate-500'
                      }`}
                    >
                      <FastForward className="h-3.5 w-3.5 shrink-0" />
                      {isCleared ? 'กวาด x1' : 'ล็อก'}
                    </button>

                    <button
                      type="button"
                      disabled={!isCleared || currentStamina < cfg.staminaCost * 3}
                      onClick={() => {
                        audioEngine.playUiTap();
                        sweepArtifactDungeon(selectedDungeonId, cfg.tier, 3);
                      }}
                      className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[10px] leading-relaxed font-black transition-all active:scale-95 ${
                        isCleared && currentStamina >= cfg.staminaCost * 3
                          ? 'cursor-pointer border-amber-300/70 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                          : 'cursor-not-allowed border-slate-800 bg-slate-900/70 text-slate-500'
                      }`}
                    >
                      <FastForward className="h-3.5 w-3.5 shrink-0" />
                      {isCleared ? `กวาด x3` : 'ล็อก'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Drop Reward Popup Overlay */}
      {lastArtifactDropResult && (
        <div className={`absolute inset-0 z-60 flex items-center justify-center bg-[#04070f]/92 p-4 ${blurCls}`}>
          <div className="arcane-glass rpg-bg-astral w-full max-w-[360px] rounded-3xl border-2 border-amber-300/75 p-4 shadow-2xl">
            <div className="text-center">
              <Sparkles className="mx-auto h-7 w-7 text-amber-300" />
              <h3 className="mt-1 font-display text-base leading-relaxed font-black text-amber-200">
                ได้รับรางวัลอาร์ติแฟกต์!
              </h3>
              <p className="text-[10.5px] leading-relaxed text-slate-300">
                {ARTIFACT_DUNGEON_MAP[lastArtifactDropResult.dungeonId].nameTh} · ระดับ{' '}
                {ARTIFACT_DUNGEON_TIERS[lastArtifactDropResult.tier - 1]?.roman}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-center gap-3 rounded-xl border border-slate-800 bg-slate-950/80 py-2 text-xs font-bold">
              <span className="flex items-center gap-1 text-amber-300">
                <Coins className="h-3.5 w-3.5" />+{lastArtifactDropResult.gold.toLocaleString()}
              </span>
              <span className="flex items-center gap-1 text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />+{lastArtifactDropResult.enhancementDust} ผงผลึก
              </span>
            </div>

            <div className="mt-3 max-h-[42dvh] space-y-2 overflow-y-auto pr-0.5">
              {lastArtifactDropResult.items.map((item) => {
                const bagItem = state.equipmentBag.find((b) => b.uid === item.uid);
                const locked = bagItem?.isLocked ?? item.isLocked ?? false;
                return (
                <div
                  key={item.uid}
                  className={`flex items-center gap-2.5 rounded-2xl border p-2.5 ${
                    item.rarity === 'legendary'
                      ? 'border-amber-300/75 bg-amber-950/35'
                      : item.rarity === 'epic'
                        ? 'border-violet-400/60 bg-violet-950/30'
                        : 'border-sky-400/50 bg-sky-950/25'
                  }`}
                >
                  <ArtifactIcon
                    setId={item.setId}
                    slot={item.slot}
                    rarity={item.rarity}
                    className="h-11 w-11 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-xs leading-relaxed font-black text-white">
                          {item.nameTh}
                        </span>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-black ${
                            item.rarity === 'legendary'
                              ? 'bg-amber-400 text-slate-950'
                              : item.rarity === 'epic'
                                ? 'bg-violet-400 text-slate-950'
                                : 'bg-sky-400 text-slate-950'
                          }`}
                        >
                          {item.rarity === 'legendary' ? '5★' : item.rarity === 'epic' ? '4★' : '3★'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleArtifactLock(item.uid)}
                        className={`flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border ${
                          locked
                            ? 'border-amber-300 bg-amber-500/25 text-amber-200'
                            : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-amber-200'
                        }`}
                        title={locked ? 'ปลดล็อก' : 'ล็อกป้องกันการย่อย'}
                      >
                        {locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                      </button>
                    </div>
                    <p className="text-[9.5px] leading-relaxed text-amber-200/90">
                      {EQUIPMENT_SETS[item.setId].nameTh}
                    </p>
                    <p className="font-mono text-[9px] text-emerald-300">
                      {item.bonuses.map(formatModifierLabel).join(' · ')}
                    </p>
                  </div>
                </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playUiTap();
                clearLastArtifactDropResult();
              }}
              className="rpg-btn-gold mt-4 min-h-[42px] w-full cursor-pointer rounded-2xl py-2.5 text-xs leading-relaxed font-black"
            >
              เก็บลงกระเป๋า
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
