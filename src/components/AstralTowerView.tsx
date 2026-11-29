import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Crown,
  Gift,
  Lock,
  Shield,
  Sparkles,
  Star,
  Swords,
  Users,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP } from '../data/characters';
import {
  FACTION_TOWERS,
  getMainTowerFloor,
  MAIN_TOWER_MAX_FLOORS,
  TOWER_STAR_CONDITIONS,
  TOWER_STAR_MILESTONES,
} from '../data/endgame';
import { FACTIONS, type FactionId } from '../data/lore';
import { soundEngine } from '../utils/soundEngine';

const FLOORS_PER_PAGE = 10;

export function AstralTowerView() {
  const { state, startTowerFloor, claimTowerStarMilestone, setActiveTab } = useGame();
  const [towerTab, setTowerTab] = useState<'main' | 'faction'>('main');
  const [selectedFaction, setSelectedFaction] = useState<FactionId>('solarion');

  const nextMainFloor = Math.min(MAIN_TOWER_MAX_FLOORS, state.endgame.mainTowerClearedFloor + 1);
  const [mainPage, setMainPage] = useState<number>(() => Math.floor((nextMainFloor - 1) / FLOORS_PER_PAGE));

  const nextFactionFloor = Math.min(30, (state.endgame.factionTowerCleared[selectedFaction] ?? 0) + 1);
  const [factionPage, setFactionPage] = useState<number>(0);

  const totalMainStars = useMemo(
    () => Object.values(state.endgame.mainTowerStars).reduce((sum, s) => sum + s, 0),
    [state.endgame.mainTowerStars],
  );

  // Build floors bottom-to-top (highest floor at top of list)
  const mainFloorsOnPage = useMemo(() => {
    const start = mainPage * FLOORS_PER_PAGE + 1;
    const end = Math.min(MAIN_TOWER_MAX_FLOORS, start + FLOORS_PER_PAGE - 1);
    const list = [];
    for (let f = end; f >= start; f--) {
      list.push(getMainTowerFloor(f));
    }
    return list;
  }, [mainPage]);

  const factionMeta = FACTION_TOWERS.find((t) => t.faction === selectedFaction) ?? FACTION_TOWERS[0];
  const factionCleared = state.endgame.factionTowerCleared[selectedFaction] ?? 0;

  const factionFloorsOnPage = useMemo(() => {
    const start = factionPage * FLOORS_PER_PAGE + 1;
    const end = Math.min(factionMeta.maxFloors, start + FLOORS_PER_PAGE - 1);
    const list = [];
    for (let f = end; f >= start; f--) {
      list.push(getMainTowerFloor(f));
    }
    return list;
  }, [factionPage, factionMeta.maxFloors]);

  const deployedHeroIds = state.formation.filter((id): id is string => Boolean(id));
  const deployedHeroes = deployedHeroIds
    .map((id) => CHARACTER_MAP[id])
    .filter((h): h is NonNullable<typeof h> => Boolean(h));
  const isFactionTeamValid =
    deployedHeroes.length > 0 && deployedHeroes.every((h) => h.faction === selectedFaction);

  return (
    <div className="space-y-2.5">
      {/* Sub-mode switcher: Main Spire vs 4 Faction Towers */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setTowerTab('main');
          }}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-black transition-all ${
            towerTab === 'main'
              ? 'border-amber-400/60 bg-amber-500/20 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
              : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          หอคอยแกนกลาง (100 ชั้น)
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setTowerTab('faction');
          }}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-black transition-all ${
            towerTab === 'faction'
              ? 'border-violet-400/60 bg-violet-500/20 text-violet-200 shadow-[0_0_12px_rgba(167,139,250,0.2)]'
              : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          หอคอย 4 ฝ่าย
        </button>
      </div>

      {towerTab === 'main' ? (
        <>
          {/* Star Progress & 15-Star Bonus Chest Bar */}
          <div className="arcane-glass rounded-2xl border-amber-400/35 p-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-xs font-black text-amber-200">
                  หอคอยดาราจักร (Main Astral Spire)
                </h3>
                <p className="text-[10px] text-slate-400">
                  ผ่านสูงสุด: ชั้น {state.endgame.mainTowerClearedFloor}/{MAIN_TOWER_MAX_FLOORS} · บอสทุก 5 ชั้น
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-amber-400/40 bg-amber-500/15 px-2.5 py-1">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                <span className="tabular-nums font-mono text-xs font-black text-amber-200">
                  {totalMainStars}/300
                </span>
              </div>
            </div>

            {/* 15-star milestone chest strip */}
            <div className="mt-2.5">
              <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold text-amber-300">
                <Gift className="h-3 w-3" />
                หีบโบนัสสะสมดาว (ทุก 15 ดาว · รับ 150 เพชร + 20 Astral Seals)
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {TOWER_STAR_MILESTONES.map((threshold) => {
                  const claimed = state.endgame.claimedTowerStarMilestones.includes(threshold);
                  const canClaim = !claimed && totalMainStars >= threshold;
                  return (
                    <button
                      key={threshold}
                      type="button"
                      disabled={!canClaim}
                      onClick={() => claimTowerStarMilestone(threshold)}
                      className={`flex shrink-0 flex-col items-center rounded-xl border px-2.5 py-1.5 text-[10px] font-bold transition-all ${
                        claimed
                          ? 'border-emerald-500/35 bg-emerald-950/35 text-emerald-300'
                          : canClaim
                            ? 'cursor-pointer animate-pulse border-amber-300 bg-amber-400/25 text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.35)]'
                            : 'border-slate-800 bg-slate-950/75 text-slate-500'
                      }`}
                    >
                      <span className="flex items-center gap-0.5 font-mono">
                        <Star className="h-2.5 w-2.5 fill-current" />
                        {threshold}
                      </span>
                      <span className="text-[9px]">
                        {claimed ? 'รับแล้ว' : canClaim ? 'กดรับ!' : 'ล็อก'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3-Star Conditions */}
            <div className="mt-2 rounded-xl border border-slate-800/80 bg-slate-950/65 px-2.5 py-1.5 text-[9px] text-slate-300">
              <span className="font-bold text-amber-300">เงื่อนไข 3 ดาว: </span>
              {TOWER_STAR_CONDITIONS.map((c, idx) => `${idx + 1}) ${c}`).join(' · ')}
            </div>
          </div>

          {/* Floor Range Pagination */}
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 text-[10px]">
            <button
              type="button"
              disabled={mainPage <= 0}
              onClick={() => {
                soundEngine.playClick();
                setMainPage((p) => Math.max(0, p - 1));
              }}
              className="flex cursor-pointer items-center gap-0.5 rounded-lg bg-slate-800 px-2 py-1 font-bold text-slate-200 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              ชั้นล่าง
            </button>
            <span className="tabular-nums font-bold text-amber-200">
              ชั้น {mainPage * FLOORS_PER_PAGE + 1} –{' '}
              {Math.min(MAIN_TOWER_MAX_FLOORS, (mainPage + 1) * FLOORS_PER_PAGE)} (ไต่จากล่างขึ้นบน)
            </span>
            <button
              type="button"
              disabled={(mainPage + 1) * FLOORS_PER_PAGE >= MAIN_TOWER_MAX_FLOORS}
              onClick={() => {
                soundEngine.playClick();
                setMainPage((p) => p + 1);
              }}
              className="flex cursor-pointer items-center gap-0.5 rounded-lg bg-slate-800 px-2 py-1 font-bold text-slate-200 disabled:cursor-not-allowed disabled:opacity-35"
            >
              ชั้นบน
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Floors Stacked Bottom-to-Top */}
          <div className="space-y-2">
            {mainFloorsOnPage.map((info) => {
              const unlocked = info.floor <= state.endgame.mainTowerClearedFloor + 1;
              const earnedStars = state.endgame.mainTowerStars[info.floor] ?? 0;
              const isCurrentTarget = info.floor === nextMainFloor;

              return (
                <div
                  key={info.floor}
                  className={`rounded-2xl border p-2.5 transition-all ${
                    isCurrentTarget
                      ? 'border-amber-400/70 bg-gradient-to-r from-amber-950/45 via-slate-900/95 to-slate-950/95 shadow-[0_0_14px_rgba(251,191,36,0.2)]'
                      : info.isBoss
                        ? 'border-rose-500/45 bg-gradient-to-r from-rose-950/35 via-slate-900/90 to-slate-950/95'
                        : unlocked
                          ? 'border-slate-800 bg-slate-900/80'
                          : 'border-slate-800/60 bg-slate-950/60 opacity-65'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-black ${
                            info.isBoss
                              ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                              : 'bg-slate-800 text-amber-200'
                          }`}
                        >
                          ชั้น {info.floor}
                        </span>
                        {info.isBoss && (
                          <span className="flex items-center gap-0.5 rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-black text-amber-300">
                            <Crown className="h-2.5 w-2.5" />
                            BOSS
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400">Lv.{info.enemyLevel}</span>
                        <div className="ml-auto flex items-center gap-0.5">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`h-3 w-3 ${
                                earnedStars >= s
                                  ? 'fill-amber-300 text-amber-300'
                                  : 'text-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Floor Anomaly */}
                      <div className="mt-1.5 rounded-lg border border-cyan-500/25 bg-cyan-950/25 px-2 py-1 text-[9px]">
                        <span className="font-bold text-cyan-300">กฎพิเศษ [{info.anomalyTitleTh}]: </span>
                        <span className="text-slate-300">{info.anomalyDescTh}</span>
                      </div>

                      {/* Rewards */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[9px] text-slate-300">
                        <span>🪙 {info.rewardGold}</span>
                        <span className="text-amber-300">💎 {info.rewardGems}</span>
                        <span className="text-violet-300">🔱 {info.rewardSeals} Seals</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => startTowerFloor('main', info.floor)}
                      className={`mt-1 flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-black transition-all ${
                        unlocked
                          ? 'cursor-pointer bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow hover:brightness-110'
                          : 'cursor-not-allowed bg-slate-800 text-slate-500'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <Swords className="h-3.5 w-3.5" />
                          ท้าทาย
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" />
                          ล็อก
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {/* 4 Faction Tower Selector */}
          <div className="grid grid-cols-2 gap-1.5">
            {FACTION_TOWERS.map((ft) => {
              const active = selectedFaction === ft.faction;
              const cleared = state.endgame.factionTowerCleared[ft.faction] ?? 0;
              return (
                <button
                  key={ft.faction}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedFaction(ft.faction);
                    setFactionPage(Math.floor(Math.min(29, cleared) / FLOORS_PER_PAGE));
                  }}
                  className={`cursor-pointer rounded-xl border p-2 text-left transition-all ${
                    active
                      ? 'border-amber-400/70 bg-amber-500/15 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                      : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                  }`}
                >
                  <p className={`text-[11px] font-black ${ft.accentClass}`}>{ft.nameTh}</p>
                  <p className="text-[9px] text-slate-400">
                    ผ่านแล้ว {cleared}/{ft.maxFloors} ชั้น
                  </p>
                </button>
              );
            })}
          </div>

          {/* Faction Team Validation Banner */}
          <div
            className={`rounded-2xl border p-2.5 text-[10px] ${
              isFactionTeamValid
                ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
                : 'border-rose-500/45 bg-rose-950/30 text-rose-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-start gap-1.5">
                {isFactionTeamValid ? (
                  <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" />
                )}
                <div>
                  <p className="font-bold">
                    เงื่อนไขฝ่าย: ใช้เฉพาะตัวละครฝ่าย [{FACTIONS[selectedFaction].nameTh}]
                  </p>
                  <p className="text-[9px] opacity-85">
                    ทีมปัจจุบัน:{' '}
                    {deployedHeroes.length > 0
                      ? deployedHeroes.map((h) => `${h.name} (${FACTIONS[h.faction].nameTh})`).join(', ')
                      : 'ยังไม่ได้จัดทีม'}
                  </p>
                </div>
              </div>
              {!isFactionTeamValid && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab('formation');
                  }}
                  className="shrink-0 cursor-pointer rounded-lg bg-rose-400 px-2 py-1 text-[10px] font-black text-slate-950"
                >
                  จัดทีม
                </button>
              )}
            </div>
          </div>

          {/* Faction Tower Pagination */}
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 text-[10px]">
            <button
              type="button"
              disabled={factionPage <= 0}
              onClick={() => {
                soundEngine.playClick();
                setFactionPage((p) => Math.max(0, p - 1));
              }}
              className="flex cursor-pointer items-center gap-0.5 rounded-lg bg-slate-800 px-2 py-1 font-bold text-slate-200 disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              ชั้นล่าง
            </button>
            <span className="font-bold text-violet-200">
              {factionMeta.nameTh} · ชั้น {factionPage * FLOORS_PER_PAGE + 1}–
              {Math.min(factionMeta.maxFloors, (factionPage + 1) * FLOORS_PER_PAGE)}
            </span>
            <button
              type="button"
              disabled={(factionPage + 1) * FLOORS_PER_PAGE >= factionMeta.maxFloors}
              onClick={() => {
                soundEngine.playClick();
                setFactionPage((p) => p + 1);
              }}
              className="flex cursor-pointer items-center gap-0.5 rounded-lg bg-slate-800 px-2 py-1 font-bold text-slate-200 disabled:opacity-35"
            >
              ชั้นบน
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Faction Tower Floors Bottom-to-Top */}
          <div className="space-y-2">
            {factionFloorsOnPage.map((info) => {
              const unlocked = info.floor <= factionCleared + 1;
              const isTarget = info.floor === nextFactionFloor;
              return (
                <div
                  key={`${selectedFaction}_${info.floor}`}
                  className={`rounded-2xl border p-2.5 ${
                    isTarget
                      ? 'border-violet-400/65 bg-violet-950/30'
                      : unlocked
                        ? 'border-slate-800 bg-slate-900/80'
                        : 'border-slate-800/60 bg-slate-950/60 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-black text-violet-200">
                          ชั้น {info.floor}
                        </span>
                        {info.isBoss && (
                          <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[9px] font-black text-rose-200">
                            BOSS
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400">Lv.{info.enemyLevel}</span>
                      </div>
                      <p className="mt-1 text-[9px] text-slate-300">
                        กฎพิเศษ: {info.anomalyTitleTh} · รางวัล 💎 {info.rewardGems} · 🔱 {info.rewardSeals} Seals
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => startTowerFloor(selectedFaction, info.floor)}
                      className={`flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-black ${
                        unlocked
                          ? 'cursor-pointer bg-violet-400 text-slate-950 hover:brightness-110'
                          : 'cursor-not-allowed bg-slate-800 text-slate-500'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <Swords className="h-3.5 w-3.5" />
                          ท้าทาย
                        </>
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
