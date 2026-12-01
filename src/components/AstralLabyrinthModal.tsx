import {
  Check,
  Coins,
  Compass,
  Crown,
  Gift,
  Heart,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  LABYRINTH_BLESSING_MAP,
  LABYRINTH_ROOMS,
  LABYRINTH_WEEKLY_MILESTONES,
} from '../data/labyrinth';
import { audioEngine } from '../utils/audioEngine';

export function AstralLabyrinthModal() {
  const {
    state,
    labyrinthOpen,
    closeLabyrinth,
    startLabyrinthRun,
    enterCurrentLabyrinthRoom,
    pickLabyrinthBlessing,
    resolveLabyrinthEvent,
    buyLabyrinthShopOffer,
    claimLabyrinthWeeklyMilestone,
    abandonLabyrinthRun,
  } = useGame();

  if (!labyrinthOpen) return null;

  const lab = state.labyrinth;
  const currentSpec = LABYRINTH_ROOMS.find((r) => r.room === lab.currentRoom) ?? LABYRINTH_ROOMS[0];
  const hasPendingBlessings = lab.pendingBlessingChoices.length > 0;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#060910]/94 p-2.5 text-slate-100 backdrop-blur-md">
      <div className="rpg-bg-astral rpg-panel-ornate flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-2 border-violet-400/55 p-3.5 shadow-[0_0_40px_rgba(139,92,246,0.28)]">
        {/* Header */}
        <div className="mb-2.5 flex shrink-0 items-center justify-between border-b border-violet-400/25 pb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-300/65 bg-violet-500/20 text-violet-200 shadow-[0_0_16px_rgba(167,139,250,0.45)]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                เขาวงกตดาราจักร (Astral Labyrinth)
              </h2>
              <p className="text-[10px] leading-relaxed text-violet-200/85">
                โหมดโร้กไลค์ 7 ห้องต่อเนื่อง · สะสมการ์ดบัฟ & รางวัลรายสัปดาห์
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              closeLabyrinth();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดเขาวงกตดาราจักร"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
          {/* Weekly Milestones Strip */}
          <div className="rounded-2xl border border-amber-400/35 bg-slate-950/80 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="flex items-center gap-1 text-[10.5px] leading-relaxed font-black text-amber-200">
                <Gift className="h-3.5 w-3.5 text-amber-300" />
                รางวัลใหญ่รายสัปดาห์ (สูงสุดสัปดาห์นี้: ห้อง {lab.highestRoomClearedThisWeek}/7)
              </p>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {LABYRINTH_WEEKLY_MILESTONES.map((m) => {
                const reached = lab.highestRoomClearedThisWeek >= m.roomsRequired;
                const claimed = lab.claimedWeeklyMilestones.includes(m.roomsRequired);
                return (
                  <button
                    key={m.roomsRequired}
                    type="button"
                    disabled={!reached || claimed}
                    onClick={() => claimLabyrinthWeeklyMilestone(m.roomsRequired)}
                    className={`flex flex-col items-center rounded-xl border p-1.5 text-center transition-all ${
                      claimed
                        ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-300 opacity-75'
                        : reached
                          ? 'cursor-pointer border-amber-300 bg-amber-500/25 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.45)] active:scale-95'
                          : 'cursor-not-allowed border-slate-800 bg-slate-900/75 text-slate-400'
                    }`}
                  >
                    <span className="text-[9px] font-black">{m.titleTh}</span>
                    <span className="mt-0.5 font-mono text-[9px] font-bold text-violet-200">
                      +{m.astralGems}💎
                    </span>
                    <span className="mt-0.5 text-[8px]">
                      {claimed ? (
                        <Check className="inline h-3 w-3 text-emerald-300" />
                      ) : reached ? (
                        'รับเลย!'
                      ) : (
                        `+${m.starlightDust}ดารา`
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7-Room Progress Track */}
          <div className="rounded-2xl border border-violet-400/30 bg-slate-950/80 p-3">
            <div className="mb-2 flex items-center justify-between text-[10px]">
              <span className="font-black text-violet-200">เส้นทาง 7 ห้องเขาวงกต</span>
              {lab.active && (
                <span className="flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 font-mono font-black text-amber-200">
                  <Coins className="h-3 w-3" />
                  {lab.labyrinthCoins} เหรียญเขาวงกต
                </span>
              )}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {LABYRINTH_ROOMS.map((r) => {
                const isDone = lab.active ? r.room < lab.currentRoom : lab.currentRoom === 8;
                const isCurrent = lab.active && r.room === lab.currentRoom;
                return (
                  <div
                    key={r.room}
                    className={`flex flex-col items-center rounded-xl border py-1.5 text-center ${
                      isCurrent
                        ? 'border-amber-300 bg-amber-500/30 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                        : isDone
                          ? 'border-emerald-400/50 bg-emerald-950/45 text-emerald-300'
                          : 'border-slate-800 bg-slate-900/75 text-slate-500'
                    }`}
                  >
                    <span className="font-mono text-[10px] font-black">{r.room}</span>
                    <span className="text-[7.5px] font-bold">
                      {r.kind === 'boss'
                        ? 'บอส'
                        : r.kind === 'elite'
                          ? 'แกร่ง'
                          : r.kind === 'event'
                            ? 'สุ่ม'
                            : r.kind === 'shop'
                              ? 'ร้าน'
                              : 'สู้'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3-Card Blessing Selector (After Victory / Event / Shop) */}
          {hasPendingBlessings ? (
            <div className="space-y-2 rounded-2xl border-2 border-amber-300/75 bg-gradient-to-b from-amber-950/45 to-slate-950/95 p-3.5">
              <p className="text-center font-display text-xs leading-relaxed font-black text-amber-200">
                ✦ เลือกการ์ดบัฟดาราจักร 1 ใบ (แสดงผลจริงใน BattleScene ตลอดรอบนี้) ✦
              </p>
              <div className="space-y-2">
                {lab.pendingBlessingChoices.map((bid) => {
                  const b = LABYRINTH_BLESSING_MAP[bid];
                  if (!b) return null;
                  return (
                    <button
                      key={bid}
                      type="button"
                      onClick={() => pickLabyrinthBlessing(bid)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-amber-300/60 bg-slate-900/90 p-3 text-left transition-all hover:border-amber-200 hover:bg-amber-950/35 active:scale-95"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-amber-400/25 px-1.5 py-0.5 text-[9px] font-black text-amber-300">
                            {b.pathTagTh} · {b.rarity}★
                          </span>
                          <p className="truncate text-xs leading-relaxed font-black text-white">
                            {b.nameTh}
                          </p>
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-amber-100/90">
                          {b.descTh}
                        </p>
                      </div>
                      <Sparkles className="h-5 w-5 shrink-0 text-amber-300" />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : !lab.active ? (
            /* Not Active: Start New 7-Room Run */
            <div className="rounded-2xl border border-violet-400/40 bg-slate-950/85 p-4 text-center">
              <Crown className="mx-auto h-10 w-10 text-amber-300" />
              <h3 className="mt-2 font-display text-sm leading-relaxed font-black text-amber-100">
                {lab.currentRoom === 8
                  ? 'พิชิตเขาวงกตดาราจักรครบทั้ง 7 ห้องแล้ว!'
                  : 'พร้อมท้าทายเขาวงกตดาราจักร 7 ห้องหรือยัง?'}
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                HP และพลังงานทีมจะต่อเนื่องข้ามห้อง สะสมการ์ดบัฟดาราจักรและรับเพชรดารา เศษแสงดารา และผงผลึกอาร์ติแฟกต์ทุกห้องที่ผ่าน!
              </p>
              <button
                type="button"
                onClick={startLabyrinthRun}
                className="rpg-btn-gold mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-xs leading-relaxed font-black active:scale-95"
              >
                <Swords className="h-4 w-4" />
                เริ่มสำรวจเขาวงกตรอบใหม่ (ฟรี)
              </button>
            </div>
          ) : (
            /* Active Run Room Action Panel */
            <div className="space-y-2.5 rounded-2xl border border-amber-300/50 bg-slate-950/85 p-3.5">
              <div>
                <p className="font-display text-xs leading-relaxed font-black text-amber-200">
                  {currentSpec.titleTh}
                </p>
                <p className="text-[10.5px] leading-relaxed text-slate-300">
                  {currentSpec.subtitleTh}
                </p>
              </div>

              {currentSpec.kind === 'event' ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => resolveLabyrinthEvent('blessing')}
                    className="rpg-btn-gold flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-xl p-2 text-[10.5px] font-black active:scale-95"
                  >
                    <Sparkles className="mb-0.5 h-4 w-4" />
                    สุ่มรับการ์ดบัฟฟรี 1 ใบ
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveLabyrinthEvent('heal')}
                    className="flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-xl border border-emerald-400/60 bg-emerald-950/60 p-2 text-[10.5px] font-black text-emerald-200 active:scale-95"
                  >
                    <Heart className="mb-0.5 h-4 w-4" />
                    ฟื้นฟู HP +50% & พลังงานเต็ม
                  </button>
                </div>
              ) : currentSpec.kind === 'shop' ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => buyLabyrinthShopOffer('blessing')}
                      className="rpg-btn-gold flex min-h-[46px] cursor-pointer flex-col items-center justify-center rounded-xl p-2 text-[10px] font-black active:scale-95"
                    >
                      <ShoppingBag className="mb-0.5 h-4 w-4" />
                      ซื้อการ์ดบัฟ (80 เหรียญ)
                    </button>
                    <button
                      type="button"
                      onClick={() => buyLabyrinthShopOffer('heal')}
                      className="flex min-h-[46px] cursor-pointer flex-col items-center justify-center rounded-xl border border-emerald-400/60 bg-emerald-950/60 p-2 text-[10px] font-black text-emerald-200 active:scale-95"
                    >
                      <Heart className="mb-0.5 h-4 w-4" />
                      ฟื้นฟูทีม 100% (60 เหรียญ)
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => buyLabyrinthShopOffer('skip')}
                    className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-900 py-2 text-[10.5px] font-bold text-slate-300 hover:border-amber-300"
                  >
                    ผ่านไปยังห้องที่ 5 โดยไม่ซื้อ
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={enterCurrentLabyrinthRoom}
                  className="rpg-btn-gold flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-xs leading-relaxed font-black active:scale-95"
                >
                  <Swords className="h-4 w-4" />
                  เข้าสู่การต่อสู้ {currentSpec.titleTh}
                </button>
              )}

              {/* Active Blessings List */}
              {lab.blessings.length > 0 && (
                <div className="pt-1">
                  <p className="mb-1 text-[10px] font-black text-cyan-300">
                    การ์ดบัฟที่เปิดใช้งาน ({lab.blessings.length} ใบ):
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {lab.blessings.map((bid) => (
                      <span
                        key={bid}
                        className="rounded-lg border border-cyan-400/40 bg-cyan-950/50 px-2 py-0.5 text-[9.5px] leading-relaxed font-bold text-cyan-100"
                        title={LABYRINTH_BLESSING_MAP[bid]?.descTh}
                      >
                        ✦ {LABYRINTH_BLESSING_MAP[bid]?.nameTh}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={abandonLabyrinthRun}
                className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-xl border border-rose-500/35 bg-rose-950/25 py-1.5 text-[10px] font-bold text-rose-300 hover:bg-rose-950/45"
              >
                <RotateCcw className="h-3 w-3" />
                รีเซ็ตรอบเขาวงกต
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
