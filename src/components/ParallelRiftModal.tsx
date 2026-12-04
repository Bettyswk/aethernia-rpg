import { useMemo, useState, useSyncExternalStore } from 'react';
import { Check, Gift, Layers, Lock, Sparkles, Star, Swords, Users, Wand2, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP } from '../data/characters';
import { ELEMENTS } from '../data/lore';
import {
  getCurrentRiftWeekKey,
  PARALLEL_RIFT_FLOORS,
  PARALLEL_RIFT_STAR_MILESTONES,
} from '../data/parallelRift';
import { audioEngine } from '../utils/audioEngine';
import { performanceSettings } from '../utils/performanceSettings';
import { HeroPortrait } from './HeroPortrait';
import { TeamSynergyModal } from './TeamSynergyModal';

export function ParallelRiftModal() {
  const {
    state,
    parallelRiftOpen,
    closeParallelRift,
    startParallelRiftBattle,
    claimParallelRiftStarMilestone,
    showToast,
  } = useGame();
  const perf = useSyncExternalStore(
    performanceSettings.subscribe,
    performanceSettings.getSnapshot,
  );

  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [editingSide, setEditingSide] = useState<'A' | 'B'>('A');
  const [synergySide, setSynergySide] = useState<'A' | 'B' | null>(null);
  const [teamA, setTeamA] = useState<string[]>(() =>
    state.formation.filter((id): id is string => Boolean(id)).slice(0, 4),
  );
  const [teamB, setTeamB] = useState<string[]>(() => {
    const used = new Set(state.formation.filter(Boolean));
    return state.ownedHeroIds.filter((id) => !used.has(id)).slice(0, 4);
  });

  const weekKey = getCurrentRiftWeekKey();
  const progress = state.parallelRiftProgress ?? {};
  const claimedStars = state.parallelRiftClaimedStars ?? [];
  const totalStars = useMemo(
    () => Object.values(progress).reduce((sum, s) => sum + (s || 0), 0),
    [progress],
  );

  if (!parallelRiftOpen) return null;

  const floorSpec =
    PARALLEL_RIFT_FLOORS.find((f) => f.floor === selectedFloor) ?? PARALLEL_RIFT_FLOORS[0];
  const blurCls = perf.graphicsQuality === 'high' ? 'backdrop-blur-md' : '';

  const toggleHero = (heroId: string) => {
    audioEngine.playUiTap();
    if (editingSide === 'A') {
      if (teamB.includes(heroId)) {
        showToast('ตัวละครนี้ลงทีม B แล้ว! ห้ามใช้ตัวละครซ้ำกันในชั้นเดียวกัน');
        return;
      }
      setTeamA((prev) =>
        prev.includes(heroId)
          ? prev.filter((id) => id !== heroId)
          : prev.length < 4
            ? [...prev, heroId]
            : prev,
      );
    } else {
      if (teamA.includes(heroId)) {
        showToast('ตัวละครนี้ลงทีม A แล้ว! ห้ามใช้ตัวละครซ้ำกันในชั้นเดียวกัน');
        return;
      }
      setTeamB((prev) =>
        prev.includes(heroId)
          ? prev.filter((id) => id !== heroId)
          : prev.length < 4
            ? [...prev, heroId]
            : prev,
      );
    }
  };

  const handleLaunch = () => {
    if (teamA.length === 0 || teamB.length === 0) {
      showToast('กรุณาจัดตัวละครทั้ง ทีม A และ ทีม B อย่างน้อยทีมละ 1 ตัว!');
      return;
    }
    audioEngine.playUiTap();
    startParallelRiftBattle(floorSpec.floor, teamA, teamB);
  };

  return (
    <div
      style={{
        paddingTop: 'max(0.65rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.65rem, env(safe-area-inset-bottom))',
      }}
      className={`absolute inset-0 z-50 flex flex-col bg-[#060910]/94 px-2.5 text-slate-100 ${blurCls}`}
    >
      <div className="rpg-bg-astral rpg-panel-ornate relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-fuchsia-400/50 p-3 shadow-[0_0_32px_rgba(192,132,252,0.22)]">
        <img
          src="./assets/backgrounds/bg_parallel_rift.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        {/* Header with banner_parallel_rift.png */}
        <div className="relative z-10 mb-2 flex shrink-0 items-center justify-between overflow-hidden rounded-2xl border border-fuchsia-400/40 bg-slate-950/85 px-3 py-2.5">
          <img
            src="./assets/ui/banner_parallel_rift.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/65 to-slate-950/45" />
          <div className="relative z-10 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-fuchsia-300/60 bg-fuchsia-500/20 text-fuchsia-200">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                รอยแยกคู่ขนาน (Parallel Rift)
              </h2>
              <p className="text-[9.5px] leading-relaxed text-slate-200">
                Endgame 2 ทีม · รีเซ็ตสัปดาห์ <span className="font-mono text-cyan-300">{weekKey}</span> · สะสม{' '}
                <span className="font-mono font-black text-amber-300 tabular-nums">{totalStars}/24 ★</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              closeParallelRift();
            }}
            className="relative z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-200 active:scale-95 hover:border-amber-300 hover:text-white"
            aria-label="ปิดรอยแยกคู่ขนาน"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
          {/* Star Milestone Rewards Strip */}
          <div className="rounded-2xl border border-amber-400/35 bg-slate-950/80 p-2.5">
            <p className="mb-1.5 flex items-center gap-1 text-[10px] leading-relaxed font-black text-amber-200">
              <Gift className="h-3.5 w-3.5 text-amber-300" />
              รางวัลสะสมดาวรวม (สูงสุด 24★)
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {PARALLEL_RIFT_STAR_MILESTONES.map((m) => {
                const claimed = claimedStars.includes(m.starsRequired);
                const ready = totalStars >= m.starsRequired && !claimed;
                return (
                  <button
                    key={m.starsRequired}
                    type="button"
                    disabled={!ready}
                    onClick={() => claimParallelRiftStarMilestone(m.starsRequired)}
                    className={`flex shrink-0 flex-col items-center rounded-xl border px-2.5 py-1.5 text-[9px] leading-relaxed font-bold transition-all ${
                      claimed
                        ? 'border-emerald-400/40 bg-emerald-950/40 text-emerald-300'
                        : ready
                          ? 'cursor-pointer border-amber-300 bg-amber-400 text-slate-950 shadow active:scale-95'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400'
                    }`}
                  >
                    <span className="font-mono font-black">{m.starsRequired}★</span>
                    <span>+{m.astralGems} เพชร</span>
                    <span className="text-[8px] opacity-85">+{m.relicEssence} ผงผลึก</span>
                    {claimed && <Check className="mt-0.5 h-3 w-3" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8 Floor Selector Grid */}
          <div className="grid grid-cols-4 gap-1.5">
            {PARALLEL_RIFT_FLOORS.map((f) => {
              const stars = progress[f.floor] ?? 0;
              const active = selectedFloor === f.floor;
              return (
                <button
                  key={f.floor}
                  type="button"
                  onClick={() => {
                    audioEngine.playUiTap();
                    setSelectedFloor(f.floor);
                  }}
                  className={`flex cursor-pointer flex-col items-center rounded-xl border py-1.5 text-[10px] leading-relaxed font-black transition-all ${
                    active
                      ? 'border-fuchsia-300 bg-fuchsia-500/30 text-white shadow-[0_0_12px_rgba(232,121,249,0.4)]'
                      : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span>ชั้น {f.floor}</span>
                  <div className="mt-0.5 flex gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-2.5 w-2.5 ${
                          s <= stars ? 'fill-amber-300 text-amber-300' : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Floor Details & Buff */}
          <div className="rounded-2xl border border-fuchsia-400/35 bg-slate-950/85 p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-xs leading-relaxed font-black text-amber-200">{floorSpec.titleTh}</h3>
                <p className="text-[9.5px] leading-relaxed text-slate-400">
                  แนะนำ Lv.{floorSpec.recommendedLevel}+ · พลังทีม {floorSpec.recommendedPower.toLocaleString()}+
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-fuchsia-400/45 bg-fuchsia-950/60 px-2 py-0.5 text-[8.5px] leading-relaxed font-black text-fuchsia-200">
                {floorSpec.buffTitleTh}
              </span>
            </div>
            <p className="mt-1 rounded-lg bg-fuchsia-950/35 px-2 py-1 text-[9.5px] leading-relaxed text-fuchsia-100">
              ✦ บัฟประจำชั้น: {floorSpec.buffDescTh}
            </p>

            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[9.5px]">
              <div className="rounded-xl border border-amber-400/30 bg-slate-900/80 p-2">
                <p className="leading-relaxed font-black text-amber-200">ห้องมิติที่ 1 (ทีม A)</p>
                <p className="truncate leading-relaxed text-slate-300">{floorSpec.halfA.labelTh}</p>
                <p className="mt-0.5 text-[8.5px] leading-relaxed text-cyan-300">
                  ธาตุแนะนำ: {floorSpec.halfA.recommendedElements.map((e) => ELEMENTS[e].nameTh).join(' · ')}
                </p>
              </div>
              <div className="rounded-xl border border-cyan-400/30 bg-slate-900/80 p-2">
                <p className="leading-relaxed font-black text-cyan-200">ห้องมิติที่ 2 (ทีม B)</p>
                <p className="truncate leading-relaxed text-slate-300">{floorSpec.halfB.labelTh}</p>
                <p className="mt-0.5 text-[8.5px] leading-relaxed text-amber-300">
                  ธาตุแนะนำ: {floorSpec.halfB.recommendedElements.map((e) => ELEMENTS[e].nameTh).join(' · ')}
                </p>
              </div>
            </div>
          </div>

          {/* 2-Team Builder (No Duplicates Allowed!) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3">
            <div className="mb-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiTap();
                  setEditingSide('A');
                }}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl border py-1.5 text-[10.5px] leading-relaxed font-black ${
                  editingSide === 'A'
                    ? 'border-amber-300 bg-amber-400 text-slate-950'
                    : 'border-slate-700 bg-slate-900 text-amber-200'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                จัดทีม A ({teamA.length}/4)
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiTap();
                  setEditingSide('B');
                }}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl border py-1.5 text-[10.5px] leading-relaxed font-black ${
                  editingSide === 'B'
                    ? 'border-cyan-300 bg-cyan-400 text-slate-950'
                    : 'border-slate-700 bg-slate-900 text-cyan-200'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                จัดทีม B ({teamB.length}/4)
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {state.ownedHeroIds.map((hid) => {
                const def = CHARACTER_MAP[hid];
                if (!def) return null;
                const inA = teamA.includes(hid);
                const inB = teamB.includes(hid);
                const lockedByOther =
                  (editingSide === 'A' && inB) || (editingSide === 'B' && inA);
                const selectedHere =
                  (editingSide === 'A' && inA) || (editingSide === 'B' && inB);

                return (
                  <button
                    key={hid}
                    type="button"
                    onClick={() => toggleHero(hid)}
                    className={`relative flex cursor-pointer flex-col items-center rounded-xl border p-1.5 text-center transition-all ${
                      lockedByOther
                        ? 'border-slate-800 bg-slate-900/50 opacity-45 grayscale'
                        : selectedHere
                          ? editingSide === 'A'
                            ? 'border-amber-300 bg-amber-950/45 shadow'
                            : 'border-cyan-300 bg-cyan-950/45 shadow'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                    }`}
                  >
                    <HeroPortrait
                      heroId={hid}
                      variant="avatar"
                      className="h-10 w-10 rounded-lg border border-amber-300/45"
                    />
                    <p className="mt-1 w-full truncate text-[9px] leading-relaxed font-bold text-white">
                      {def.name}
                    </p>
                    <span className="font-mono text-[8px] text-amber-200">
                      Lv.{state.heroLevels[hid] ?? 1}
                    </span>

                    {lockedByOther && (
                      <span className="mt-0.5 inline-flex items-center gap-0.5 rounded bg-slate-950/90 px-1 text-[7.5px] leading-relaxed font-black text-slate-300">
                        <Lock className="h-2.5 w-2.5" />
                        ลงทีม {inA ? 'A' : 'B'} แล้ว
                      </span>
                    )}
                    {selectedHere && (
                      <span
                        className={`absolute top-1 right-1 rounded px-1 text-[7.5px] font-black text-slate-950 ${
                          editingSide === 'A' ? 'bg-amber-300' : 'bg-cyan-300'
                        }`}
                      >
                        {editingSide}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Launch Button */}
        <div className="mt-2 shrink-0 space-y-1.5 border-t border-fuchsia-400/25 pt-2">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setSynergySide('A')}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-amber-400/45 bg-amber-950/35 py-1.5 text-[10px] leading-relaxed font-black text-amber-200 hover:bg-amber-950/55"
            >
              <Wand2 className="h-3 w-3" />
              วิเคราะห์ทีม A
            </button>
            <button
              type="button"
              onClick={() => setSynergySide('B')}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-cyan-400/45 bg-cyan-950/35 py-1.5 text-[10px] leading-relaxed font-black text-cyan-200 hover:bg-cyan-950/55"
            >
              <Wand2 className="h-3 w-3" />
              วิเคราะห์ทีม B
            </button>
          </div>
          <button
            type="button"
            onClick={handleLaunch}
            className="rpg-btn-gold flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs leading-relaxed font-black shadow-lg active:scale-95"
          >
            <Swords className="h-4 w-4" />
            เริ่มท้าทายชั้น {floorSpec.floor} (ห้องมิติ 1 → ห้องมิติ 2 ต่อเนื่อง)
            <Sparkles className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <TeamSynergyModal
        open={synergySide !== null}
        onClose={() => setSynergySide(null)}
        titleTh={synergySide === 'A' ? 'วิเคราะห์ทีม A (ห้องมิติที่ 1)' : 'วิเคราะห์ทีม B (ห้องมิติที่ 2)'}
        heroIds={synergySide === 'A' ? teamA : teamB}
      />
    </div>
  );
}
