import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  CalendarCheck,
  Check,
  Coins,
  Crown,
  Gem,
  Gift,
  Play,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LIMITED_5STAR_CHARACTERS } from '../data/characters';
import { ASTREA_STORY_STAGES } from '../data/storyDialogues';
import {
  ASTRAL_PASS_EXP_PER_LEVEL,
  ASTRAL_PASS_TIERS,
  EVENT_LOGIN_REWARDS,
  FESTIVAL_SHOP_OFFERS,
  MATCH3_DAILY_PLAYS,
  MATCH3_GEM_COLORS,
  MATCH3_GEM_META,
  MATCH3_MAX_MOVES,
  MATCH3_SIZE,
  type Match3GemColor,
  type Match3SpecialKind,
} from '../data/events';
import { audioEngine } from '../utils/audioEngine';
import { haptics } from '../utils/haptics';
import { performanceSettings } from '../utils/performanceSettings';
import { FantasyIcon } from './FantasyIcon';
import { HeroPortrait } from './HeroPortrait';

interface Match3Cell {
  id: number;
  color: Match3GemColor;
  special: Match3SpecialKind;
}

let cellUidCounter = 1;

function randomColor(): Match3GemColor {
  return MATCH3_GEM_COLORS[Math.floor(Math.random() * MATCH3_GEM_COLORS.length)];
}

function createCleanBoard(): Match3Cell[][] {
  const grid: Match3Cell[][] = [];
  for (let r = 0; r < MATCH3_SIZE; r++) {
    const row: Match3Cell[] = [];
    for (let c = 0; c < MATCH3_SIZE; c++) {
      let color = randomColor();
      while (
        (c >= 2 && row[c - 1].color === color && row[c - 2].color === color) ||
        (r >= 2 && grid[r - 1][c].color === color && grid[r - 2][c].color === color)
      ) {
        color = randomColor();
      }
      row.push({ id: cellUidCounter++, color, special: 'none' });
    }
    grid.push(row);
  }
  return grid;
}

interface MatchRun {
  cells: [number, number][];
  color: Match3GemColor;
}

function findMatchRuns(board: Match3Cell[][]): MatchRun[] {
  const runs: MatchRun[] = [];
  // Horizontal
  for (let r = 0; r < MATCH3_SIZE; r++) {
    let c = 0;
    while (c < MATCH3_SIZE) {
      const color = board[r][c].color;
      let end = c + 1;
      while (end < MATCH3_SIZE && board[r][end].color === color) end++;
      if (end - c >= 3) {
        const cells: [number, number][] = [];
        for (let k = c; k < end; k++) cells.push([r, k]);
        runs.push({ cells, color });
      }
      c = end;
    }
  }
  // Vertical
  for (let c = 0; c < MATCH3_SIZE; c++) {
    let r = 0;
    while (r < MATCH3_SIZE) {
      const color = board[r][c].color;
      let end = r + 1;
      while (end < MATCH3_SIZE && board[end][c].color === color) end++;
      if (end - r >= 3) {
        const cells: [number, number][] = [];
        for (let k = r; k < end; k++) cells.push([k, c]);
        runs.push({ cells, color });
      }
      r = end;
    }
  }
  return runs;
}

function GemVisual({ cell }: { cell: Match3Cell }) {
  const [imgErr, setImgErr] = useState(false);
  const meta = MATCH3_GEM_META[cell.color];
  const src =
    cell.special === 'rainbow'
      ? './assets/icons/gem_rainbow.png'
      : cell.special === 'bomb'
        ? './assets/icons/gem_bomb.png'
        : `.${meta.iconPath}`;

  if (!imgErr) {
    return (
      <img
        src={src}
        alt={meta.nameTh}
        draggable={false}
        onError={() => setImgErr(true)}
        className="pointer-events-none h-7 w-7 object-contain drop-shadow"
      />
    );
  }

  if (cell.special === 'rainbow') {
    return (
      <svg viewBox="0 0 36 36" className="pointer-events-none h-7 w-7 drop-shadow">
        <defs>
          <linearGradient id={`rb_${cell.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#e879f9" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <polygon
          points="18,2 22,13 34,14 25,22 28,34 18,27 8,34 11,22 2,14 14,13"
          fill={`url(#rb_${cell.id})`}
          stroke="#ffffff"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" className="pointer-events-none h-7 w-7 drop-shadow">
      <polygon
        points="18,3 31,13 26,31 10,31 5,13"
        fill={meta.hex}
        stroke={cell.special === 'bomb' ? '#fef08a' : '#ffffff'}
        strokeWidth={cell.special === 'bomb' ? '2.6' : '1.4'}
      />
      <polygon points="18,6 26,14 18,22 10,14" fill="rgba(255,255,255,0.38)" />
      {cell.special === 'bomb' && <circle cx="18" cy="18" r="4.5" fill="#fef08a" />}
    </svg>
  );
}

export function EventsModal() {
  const {
    state,
    effectiveDateStr,
    eventCenterOpen,
    closeEventCenter,
    claimEventLoginDay,
    completeMatch3Run,
    buyFestivalOffer,
    claimAstralPassLevel,
    startHeroTrial,
    startAstreaStoryQuest,
  } = useGame();

  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const blurCls = perf.graphicsQuality === 'low' ? '' : 'backdrop-blur-md';

  const [tab, setTab] = useState<'match3' | 'checkin' | 'shop_pass' | 'trials'>('match3');

  // Match-3 State
  const [board, setBoard] = useState<Match3Cell[][]>(() => createCleanBoard());
  const [movesLeft, setMovesLeft] = useState<number>(MATCH3_MAX_MOVES);
  const [score, setScore] = useState<number>(0);
  const [comboText, setComboText] = useState<string | null>(null);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [runFinished, setRunFinished] = useState<{ score: number; tokens: number; passExp: number } | null>(null);
  const [flashKeys, setFlashKeys] = useState<Set<string>>(new Set());

  const swipeStartRef = useRef<{ r: number; c: number; x: number; y: number } | null>(null);

  const usedToday = state.lastMatch3Date === effectiveDateStr ? (state.match3DailyPlays ?? 0) : 0;
  const playsLeft = Math.max(0, MATCH3_DAILY_PLAYS - usedToday);

  const resetMatch3Board = useCallback(() => {
    setBoard(createCleanBoard());
    setMovesLeft(MATCH3_MAX_MOVES);
    setScore(0);
    setComboText(null);
    setSelectedCell(null);
    setBusy(false);
    setRunFinished(null);
    setFlashKeys(new Set());
  }, []);

  useEffect(() => {
    if (!eventCenterOpen) {
      setSelectedCell(null);
    }
  }, [eventCenterOpen]);

  if (!eventCenterOpen) return null;

  const resolveBoardCascades = async (
    initialBoard: Match3Cell[][],
    startScore: number,
    nextMovesLeft: number,
  ) => {
    setBusy(true);
    let current = initialBoard.map((row) => row.map((cell) => ({ ...cell })));
    let accScore = startScore;
    let combo = 0;

    while (true) {
      const runs = findMatchRuns(current);
      if (runs.length === 0) break;
      combo += 1;

      const toClear = new Set<string>();
      const spawnSpecials: { r: number; c: number; color: Match3GemColor; special: Match3SpecialKind }[] = [];

      for (const run of runs) {
        for (const [r, c] of run.cells) {
          toClear.add(`${r},${c}`);
          if (current[r][c].special === 'bomb') {
            for (let k = 0; k < MATCH3_SIZE; k++) {
              toClear.add(`${r},${k}`);
              toClear.add(`${k},${c}`);
            }
          }
        }
        if (run.cells.length >= 5) {
          const [sr, sc] = run.cells[2];
          spawnSpecials.push({ r: sr, c: sc, color: run.color, special: 'rainbow' });
        } else if (run.cells.length === 4) {
          const [sr, sc] = run.cells[1];
          spawnSpecials.push({ r: sr, c: sc, color: run.color, special: 'bomb' });
        }
      }

      const gained = toClear.size * 35 * combo;
      accScore += gained;
      setScore(accScore);
      setFlashKeys(new Set(toClear));
      setComboText(combo >= 2 ? `COMBO ×${combo}! +${gained}` : `+${gained}`);

      audioEngine.playMatch3Combo(combo);
      if (combo >= 2) {
        haptics.mediumImpact();
      } else {
        haptics.lightTap();
      }

      await new Promise((res) => window.setTimeout(res, 150));
      setFlashKeys(new Set());

      // Remove matched cells & apply gravity
      const nullable: (Match3Cell | null)[][] = current.map((row, r) =>
        row.map((cell, c) => (toClear.has(`${r},${c}`) ? null : cell)),
      );
      for (const sp of spawnSpecials) {
        nullable[sp.r][sp.c] = { id: cellUidCounter++, color: sp.color, special: sp.special };
      }

      for (let c = 0; c < MATCH3_SIZE; c++) {
        const surviving: Match3Cell[] = [];
        for (let r = MATCH3_SIZE - 1; r >= 0; r--) {
          if (nullable[r][c]) surviving.push(nullable[r][c]!);
        }
        let idx = 0;
        for (let r = MATCH3_SIZE - 1; r >= 0; r--) {
          if (idx < surviving.length) {
            current[r][c] = surviving[idx++];
          } else {
            current[r][c] = { id: cellUidCounter++, color: randomColor(), special: 'none' };
          }
        }
      }

      setBoard(current.map((row) => [...row]));
      await new Promise((res) => window.setTimeout(res, 120));
    }

    setBusy(false);
    if (nextMovesLeft <= 0) {
      const res = completeMatch3Run(accScore);
      setRunFinished({ score: accScore, tokens: res.tokensEarned, passExp: res.passExpEarned });
    }
  };

  const attemptSwap = async (r1: number, c1: number, r2: number, c2: number) => {
    if (busy || runFinished || playsLeft <= 0 || movesLeft <= 0) return;
    if (r2 < 0 || r2 >= MATCH3_SIZE || c2 < 0 || c2 >= MATCH3_SIZE) return;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const a = board[r1][c1];
    const b = board[r2][c2];
    const nextMoves = movesLeft - 1;

    // Rainbow Star special swap: clears ALL gems of the swapped color!
    if (a.special === 'rainbow' || b.special === 'rainbow') {
      const targetColor = a.special === 'rainbow' ? b.color : a.color;
      const nextBoard = board.map((row) => row.map((cell) => ({ ...cell })));
      const cleared = new Set<string>([`${r1},${c1}`, `${r2},${c2}`]);
      for (let r = 0; r < MATCH3_SIZE; r++) {
        for (let c = 0; c < MATCH3_SIZE; c++) {
          if (nextBoard[r][c].color === targetColor) cleared.add(`${r},${c}`);
        }
      }
      const gained = cleared.size * 55;
      const nextScore = score + gained;
      setMovesLeft(nextMoves);
      setScore(nextScore);
      setSelectedCell(null);
      setComboText(`🌈 ดาวประกายรุ้งล้างกระดาน! +${gained}`);
      setFlashKeys(cleared);
      audioEngine.playReward();
      haptics.mediumImpact();
      setBusy(true);
      await new Promise((res) => window.setTimeout(res, 180));
      setFlashKeys(new Set());

      for (let c = 0; c < MATCH3_SIZE; c++) {
        const surviving: Match3Cell[] = [];
        for (let r = MATCH3_SIZE - 1; r >= 0; r--) {
          if (!cleared.has(`${r},${c}`)) surviving.push(nextBoard[r][c]);
        }
        let idx = 0;
        for (let r = MATCH3_SIZE - 1; r >= 0; r--) {
          nextBoard[r][c] =
            idx < surviving.length
              ? surviving[idx++]
              : { id: cellUidCounter++, color: randomColor(), special: 'none' };
        }
      }
      setBoard(nextBoard);
      await resolveBoardCascades(nextBoard, nextScore, nextMoves);
      return;
    }

    const swapped = board.map((row) => row.map((cell) => ({ ...cell })));
    swapped[r1][c1] = b;
    swapped[r2][c2] = a;

    if (findMatchRuns(swapped).length === 0) {
      audioEngine.playUiTap();
      setSelectedCell(null);
      return;
    }

    setMovesLeft(nextMoves);
    setSelectedCell(null);
    setBoard(swapped);
    await resolveBoardCascades(swapped, score, nextMoves);
  };

  const handleCellTap = (r: number, c: number) => {
    if (busy || runFinished || playsLeft <= 0) return;
    if (!selectedCell) {
      audioEngine.playUiTap();
      setSelectedCell([r, c]);
      return;
    }
    const [sr, sc] = selectedCell;
    if (sr === r && sc === c) {
      setSelectedCell(null);
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      void attemptSwap(sr, sc, r, c);
    } else {
      audioEngine.playUiTap();
      setSelectedCell([r, c]);
    }
  };

  const passExp = state.astralPassExp ?? 0;
  const passLevel = Math.min(20, Math.floor(passExp / ASTRAL_PASS_EXP_PER_LEVEL));
  const eventCheckedToday = (state.lastEventLoginDate ?? '') === effectiveDateStr;

  return (
    <div className={`absolute inset-0 z-50 flex flex-col bg-[#060910]/94 p-2.5 text-slate-100 ${blurCls}`}>
      <div className="rpg-bg-astral rpg-panel-ornate flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-amber-300/50 p-3.5 shadow-[0_0_32px_rgba(251,191,36,0.2)]">
        {/* Header */}
        <div className="mb-2 flex shrink-0 items-center justify-between border-b border-amber-400/30 pb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-500/20 text-amber-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                ศูนย์รวมกิจกรรมเทศกาล (Event Hub)
              </h2>
              <p className="flex items-center gap-2 text-[10px] leading-relaxed text-slate-300">
                <span className="flex items-center gap-1 font-mono font-bold text-amber-300">
                  <FantasyIcon
                    src="/assets/icons/icon_event_token.png"
                    alt="เหรียญเทศกาล"
                    className="h-3.5 w-3.5"
                    fallback={<Coins className="h-3 w-3" />}
                  />
                  เหรียญเทศกาล: {(state.eventTokens ?? 0).toLocaleString()}
                </span>
                <span className="font-mono text-cyan-300">Pass Lv.{passLevel}/20</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              closeEventCenter();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดศูนย์รวมกิจกรรม"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Event Tabs */}
        <div className="mb-2.5 grid shrink-0 grid-cols-4 gap-1">
          {(
            [
              { id: 'match3' as const, label: 'เรียงเพชร', icon: Gem },
              { id: 'checkin' as const, label: 'เช็กอิน 7 วัน', icon: CalendarCheck },
              { id: 'shop_pass' as const, label: 'ร้านค้า & Pass', icon: ShoppingBag },
              { id: 'trials' as const, label: 'ทดลอง 5★', icon: Swords },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  audioEngine.playUiTap();
                  setTab(t.id);
                }}
                className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border py-1.5 text-[9px] leading-relaxed font-black transition-all ${
                  active
                    ? 'border-amber-300 bg-amber-400 text-slate-950 shadow'
                    : 'border-slate-700/80 bg-slate-950/75 text-slate-300 hover:border-amber-300/50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
          {/* TAB 1: MATCH-3 MINIGAME */}
          {tab === 'match3' && (
            <div className="space-y-2.5">
              {/* Match-3 Event Welcome Banner */}
              <div className="relative overflow-hidden rounded-2xl border border-amber-400/45 bg-gradient-to-r from-[#1a153a] via-[#132245] to-[#1e1b4b] px-3.5 py-2.5 shadow-lg">
                <img
                  src="./assets/ui/banner_event_match3.png"
                  alt=""
                  aria-hidden="true"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090d16]/90 via-[#0e162e]/65 to-[#090d16]/35" />
                <div className="relative z-10">
                  <span className="inline-block rounded-full border border-amber-300/50 bg-amber-500/20 px-2 py-0.5 text-[8.5px] leading-relaxed font-black text-amber-200">
                    ✦ เทศกาลอัญมณีดาราจักร (MATCH-3 EVENT)
                  </span>
                  <p className="mt-0.5 text-xs leading-relaxed font-black text-white drop-shadow">
                    เรียงอัญมณีธาตุรับเหรียญเทศกาล & แต้ม Astral Pass!
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-amber-400/35 bg-slate-950/85 px-3 py-2 text-[10.5px]">
                <div>
                  <p className="leading-relaxed font-black text-amber-200">
                    คะแนน: <span className="font-mono text-sm text-white">{score.toLocaleString()}</span>
                  </p>
                  <p className="text-[9.5px] leading-relaxed text-slate-400">
                    สูงสุด: {(state.match3HighScore ?? 0).toLocaleString()} · สิทธิ์วันนี้: {playsLeft}/{MATCH3_DAILY_PLAYS}
                  </p>
                </div>
                <div className="text-right">
                  <span className="rounded-lg border border-cyan-400/50 bg-cyan-950/70 px-2 py-0.5 font-mono text-xs font-black text-cyan-200">
                    เหลือ {movesLeft} เทิร์น
                  </span>
                  {comboText && (
                    <p className="mt-0.5 text-[9.5px] leading-relaxed font-black text-amber-300">
                      {comboText}
                    </p>
                  )}
                </div>
              </div>

              {/* 7x7 Match-3 Board with touch-action: none */}
              <div
                style={{ touchAction: 'none' }}
                className="relative mx-auto grid aspect-square w-full max-w-[340px] grid-cols-7 gap-1 rounded-2xl border-2 border-amber-400/45 bg-slate-950/90 p-1.5 shadow-[0_0_24px_rgba(251,191,36,0.14)] select-none"
              >
                {board.map((row, r) =>
                  row.map((cell, c) => {
                    const isSel = selectedCell?.[0] === r && selectedCell?.[1] === c;
                    const isFlashing = flashKeys.has(`${r},${c}`);
                    return (
                      <button
                        key={cell.id}
                        type="button"
                        onClick={() => handleCellTap(r, c)}
                        onPointerDown={(e) => {
                          swipeStartRef.current = { r, c, x: e.clientX, y: e.clientY };
                        }}
                        onPointerUp={(e) => {
                          const start = swipeStartRef.current;
                          swipeStartRef.current = null;
                          if (!start) return;
                          const dx = e.clientX - start.x;
                          const dy = e.clientY - start.y;
                          if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
                          if (Math.abs(dx) > Math.abs(dy)) {
                            void attemptSwap(start.r, start.c, start.r, start.c + (dx > 0 ? 1 : -1));
                          } else {
                            void attemptSwap(start.r, start.c, start.r + (dy > 0 ? 1 : -1), start.c);
                          }
                        }}
                        className={`flex aspect-square cursor-pointer items-center justify-center rounded-xl border transition-transform ${
                          isFlashing
                            ? 'scale-110 border-yellow-200 bg-amber-300/50'
                            : isSel
                              ? 'scale-105 border-amber-300 bg-amber-500/25 shadow-[0_0_10px_rgba(251,191,36,0.6)]'
                              : 'border-slate-800/90 bg-slate-900/80 hover:border-slate-600'
                        }`}
                      >
                        <GemVisual cell={cell} />
                      </button>
                    );
                  }),
                )}

                {(runFinished || playsLeft <= 0) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-slate-950/90 p-4 text-center">
                    <Trophy className="h-9 w-9 text-amber-300" />
                    <p className="mt-1 font-display text-base leading-relaxed font-black text-amber-200">
                      {runFinished ? 'จบรอบอัญมณีดาราจักร!' : 'เล่นครบ 3 รอบของวันนี้แล้ว'}
                    </p>
                    {runFinished && (
                      <p className="mt-1 text-xs leading-relaxed text-emerald-200">
                        คะแนน {runFinished.score.toLocaleString()} · รับ +{runFinished.tokens} เหรียญเทศกาล & +{runFinished.passExp} Pass EXP
                      </p>
                    )}
                    {playsLeft > 0 && (
                      <button
                        type="button"
                        onClick={resetMatch3Board}
                        className="rpg-btn-gold mt-3 flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        เล่นรอบถัดไป ({playsLeft}/{MATCH3_DAILY_PLAYS})
                      </button>
                    )}
                  </div>
                )}
              </div>

              <p className="text-center text-[9.5px] leading-relaxed text-slate-400">
                ปัดนิ้วหรือแตะสลับ 2 ช่อง · เรียง 4 ได้อัญมณีระเบิดแถว · เรียง 5 ได้ดาวประกายรุ้งล้างสีทั้งกระดาน!
              </p>
            </div>
          )}

          {/* TAB 2: 7-DAY EVENT CHECK-IN (DAY 7 = FREE 4★ KAI!) */}
          {tab === 'checkin' && (
            <div className="space-y-2.5">
              <div className="rounded-2xl border border-amber-300/50 bg-gradient-to-br from-violet-950/60 via-slate-950 to-amber-950/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs leading-relaxed font-black text-amber-200">
                      เช็กอินเทศกาลครบ 7 วัน รับฟรี 4★ ไค (Kai)!
                    </p>
                    <p className="text-[10px] leading-relaxed text-slate-300">
                      เช็กอินแล้ว {state.eventLoginDays ?? 0}/7 วัน
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={eventCheckedToday || (state.eventLoginDays ?? 0) >= 7}
                    onClick={claimEventLoginDay}
                    className={`shrink-0 rounded-xl px-3 py-2 text-[11px] leading-relaxed font-black ${
                      !eventCheckedToday && (state.eventLoginDays ?? 0) < 7
                        ? 'rpg-btn-gold cursor-pointer'
                        : 'cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500'
                    }`}
                  >
                    {eventCheckedToday ? 'รับวันนี้แล้ว' : 'เช็กอินวันนี้'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {EVENT_LOGIN_REWARDS.map((r) => {
                  const claimed = (state.eventLoginDays ?? 0) >= r.day;
                  const isDay7 = r.day === 7;
                  return (
                    <div
                      key={r.day}
                      className={`rounded-2xl border p-2.5 ${
                        isDay7 ? 'col-span-2 border-amber-300/75 bg-amber-950/35' : ''
                      } ${
                        claimed
                          ? 'border-emerald-400/50 bg-emerald-950/25'
                          : !isDay7
                            ? 'border-slate-800 bg-slate-950/80'
                            : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-black text-amber-300">
                          วันที่ {r.day}
                        </span>
                        {claimed && (
                          <span className="flex items-center gap-0.5 text-[9px] font-bold text-emerald-300">
                            <Check className="h-3 w-3" /> รับแล้ว
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed font-black text-white">
                        {r.labelTh}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: FESTIVAL SHOP & ASTRAL PASS LV.1-20 */}
          {tab === 'shop_pass' && (
            <div className="space-y-3">
              {/* Festival Token Shop */}
              <div className="rounded-2xl border border-amber-400/35 bg-slate-950/85 p-3">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] leading-relaxed font-black text-amber-300">
                  <Gift className="h-3.5 w-3.5" />
                  ร้านค้าเทศกาล (ใช้เหรียญเทศกาลจากมินิเกม)
                </p>
                <div className="space-y-1.5">
                  {FESTIVAL_SHOP_OFFERS.map((offer) => {
                    const canAfford = (state.eventTokens ?? 0) >= offer.tokenCost;
                    return (
                      <div
                        key={offer.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] leading-relaxed font-black text-white">{offer.nameTh}</p>
                          <p className="text-[9.5px] leading-relaxed text-slate-400">{offer.descTh}</p>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => buyFestivalOffer(offer.id)}
                          className={`shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-black ${
                            canAfford
                              ? 'rpg-btn-gold cursor-pointer'
                              : 'cursor-not-allowed bg-slate-800 text-slate-500'
                          }`}
                        >
                          {offer.tokenCost} เหรียญ
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Astral Pass Lv.1-20 */}
              <div className="rounded-2xl border border-cyan-400/35 bg-slate-950/85 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[11px] leading-relaxed font-black text-cyan-200">
                    <Crown className="h-3.5 w-3.5 text-amber-300" />
                    Astral Pass (Lv.{passLevel} / 20)
                  </p>
                  <span className="font-mono text-[10px] font-bold text-amber-300">
                    {passExp} EXP
                  </span>
                </div>
                <div className="space-y-1.5">
                  {ASTRAL_PASS_TIERS.map((tier) => {
                    const reached = passExp >= tier.expRequired;
                    const claimed = (state.astralPassClaimedLevels ?? []).includes(tier.level);
                    return (
                      <div
                        key={tier.level}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-[10px] ${
                          claimed
                            ? 'border-emerald-500/35 bg-emerald-950/20'
                            : reached
                              ? 'border-amber-300/60 bg-amber-950/30'
                              : 'border-slate-800 bg-slate-900/60 opacity-75'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-mono font-black text-cyan-300">Lv.{tier.level}</span>{' '}
                          <span className="leading-relaxed font-bold text-white">{tier.labelTh}</span>
                        </div>
                        {claimed ? (
                          <span className="shrink-0 text-[9.5px] font-bold text-emerald-300">รับแล้ว</span>
                        ) : reached ? (
                          <button
                            type="button"
                            onClick={() => claimAstralPassLevel(tier.level)}
                            className="rpg-btn-gold shrink-0 cursor-pointer rounded-lg px-2 py-0.5 text-[9.5px] font-black"
                          >
                            รับรางวัล
                          </button>
                        ) : (
                          <span className="shrink-0 font-mono text-[9px] text-slate-500">
                            {tier.expRequired} EXP
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ASTREA STORY QUEST + 5★ CHARACTER TRIALS */}
          {tab === 'trials' && (
            <div className="space-y-2.5">
              {/* Astrea Story Quest Block (4 Stages -> 500 Gems + Genesis Witness Frame/Title) */}
              <div className="space-y-2 rounded-2xl border-2 border-amber-300/65 bg-gradient-to-br from-[#1f1238] via-[#1b152a] to-[#0a1020] p-3 shadow-[0_0_20px_rgba(251,191,36,0.22)]">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full border border-amber-200/80 bg-gradient-to-r from-amber-400/35 via-fuchsia-400/35 to-cyan-300/35 px-2 py-0.5 text-[8.5px] leading-relaxed font-black text-amber-100">
                      ✦ บทตำนานปฐมเทพี (MYTHIC STORY QUEST)
                    </span>
                    <h3 className="mt-0.5 text-xs leading-relaxed font-black text-amber-200">
                      ลำนำแห่งวงโคจรที่ศูนย์ (4 ด่าน · มี Trial แอสเทรียช่วยสู้)
                    </h3>
                    <p className="text-[9.5px] leading-relaxed text-slate-300">
                      เคลียร์ครบ 4 ด่านรับ 500 เพชรดารา + กรอบ & ฉายา "พยานแห่งปฐมกาล"!
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg border border-amber-300/50 bg-slate-950/80 px-2 py-1 font-mono text-[10px] font-black text-amber-200">
                    {(state.clearedAstreaQuestIds ?? []).length}/4
                  </span>
                </div>

                <div className="space-y-1.5">
                  {ASTREA_STORY_STAGES.map((st) => {
                    const done = (state.clearedAstreaQuestIds ?? []).includes(st.id);
                    return (
                      <div
                        key={st.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-slate-950/80 px-2.5 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10.5px] leading-relaxed font-black text-white">
                            {st.titleTh}
                          </p>
                          <p className="truncate text-[9px] leading-relaxed text-slate-400">
                            {st.subtitleTh}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => startAstreaStoryQuest(st.id)}
                          className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[9.5px] leading-relaxed font-black active:scale-95 ${
                            done
                              ? 'border border-emerald-400/45 bg-emerald-950/50 text-emerald-300'
                              : 'rpg-btn-gold'
                          }`}
                        >
                          {done ? 'เล่นซ้ำ ✓' : `ลุย (+${st.rewardGems} เพชร)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <p className="rounded-xl border border-amber-400/30 bg-slate-950/80 px-3 py-2 text-[10.5px] leading-relaxed text-amber-100">
                ทดลองใช้ตัวละคร 5★ ลิมิเต็ด (รวม แอสเทรีย MYTHIC, ไอริส, ลอเรไล, ออโรรา) สู้ 1 เวฟ รับรางวัล +100 เพชรดาราต่อตัวละคร!
              </p>
              {LIMITED_5STAR_CHARACTERS.map((hero) => {
                const claimed =
                  (state.trialClaimed ?? []).includes(hero.id) ||
                  (state.claimedTrials ?? []).includes(hero.id);
                return (
                  <div
                    key={hero.id}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 ${
                      hero.isMythic
                        ? 'border-amber-200/90 bg-gradient-to-r from-amber-950/45 via-fuchsia-950/35 to-slate-950/90 shadow-[0_0_16px_rgba(251,191,36,0.28)]'
                        : 'border-slate-800 bg-slate-950/85'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <HeroPortrait
                        heroId={hero.id}
                        variant="avatar"
                        className="h-11 w-11 shrink-0 rounded-xl border border-amber-300/60"
                      />
                      <div className="min-w-0">
                        <p className="text-xs leading-relaxed font-black text-white">
                          {hero.name} <span className="text-amber-300">5★</span>
                        </p>
                        <p className="text-[9.5px] leading-relaxed text-slate-400">
                          {hero.titleTh} · {hero.elementLabelTh}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playUiTap();
                        closeEventCenter();
                        startHeroTrial(hero.id);
                      }}
                      className="rpg-btn-gold flex shrink-0 cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] leading-relaxed font-black"
                    >
                      <Play className="h-3 w-3" />
                      {claimed ? 'เล่นซ้ำ' : 'ทดลอง (+50 💎)'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
