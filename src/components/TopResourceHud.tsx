import { useState, useSyncExternalStore } from 'react';
import {
  BookMarked,
  BookOpen,
  Coins,
  Crown,
  Gem,
  Settings,
  Sparkles,
  Ticket,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getChroniclerExpNeeded } from '../game/progressionCalculator';
import { soundEngine } from '../utils/soundEngine';
import { FantasyIcon } from './FantasyIcon';
import { SettingsModal } from './SettingsModal';

export function TopResourceHud() {
  const { state, activeAccount, unclaimedCodexCount, openCodex } = useGame();
  const audio = useSyncExternalStore(soundEngine.subscribe, soundEngine.getSnapshot);
  const [showSettings, setShowSettings] = useState(false);

  const { gold, soulShards, skillTomes, astralGems, summonTickets } = state.resources;
  const expNeeded = getChroniclerExpNeeded(state.chroniclerLevel);
  const expPct = Math.min(100, Math.round((state.chroniclerExp / expNeeded) * 100));

  return (
    <>
      <header
        className="relative shrink-0 space-y-1.5 border-b border-amber-400/25 bg-[#090d16]/95 px-2.5 pb-2 backdrop-blur-md"
        style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
      >
        {/* Row 1: Chronicler Rank Frame + Glowing EXP Bar + Codex, Mute & Settings */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="arcane-capsule flex min-w-0 flex-1 items-center gap-1.5 rounded-full px-2 py-1">
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-amber-400/25 to-amber-500/10 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-200 ring-1 ring-amber-400/40">
              <Crown className="h-3 w-3 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.7)]" />
              <span className="tabular-nums">Lv.{state.chroniclerLevel}</span>
            </span>

            <div className="min-w-0 flex-1">
              {activeAccount && (
                <div className="mb-0.5 flex items-center justify-between gap-1 text-[8px] leading-none">
                  <span className="truncate font-bold text-amber-100">{activeAccount.displayName}</span>
                  <span className="shrink-0 font-mono text-cyan-300">UID:{activeAccount.uid}</span>
                </div>
              )}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/90 ring-1 ring-amber-400/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 shadow-[0_0_10px_rgba(251,191,36,0.65)] transition-all"
                  style={{ width: `${expPct}%` }}
                />
              </div>
            </div>

            <span className="tabular-nums shrink-0 text-[9px] font-semibold text-amber-100/80">
              {state.chroniclerExp}/{expNeeded}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {summonTickets > 0 && (
              <span className="arcane-capsule tabular-nums flex items-center gap-0.5 rounded-full border-fuchsia-400/40 px-1.5 py-1 text-[9px] font-bold text-fuchsia-200">
                <FantasyIcon
                  src="/assets/ui/icon_summon_ticket.png"
                  alt="Summon Ticket"
                  className="h-3.5 w-3.5"
                  fallback={<Ticket className="h-2.5 w-2.5 text-fuchsia-300" />}
                />
                {summonTickets}
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                openCodex();
              }}
              className="arcane-capsule relative flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold text-amber-200 transition-all hover:border-amber-300/60"
              title="เปิดคัมภีร์ไร้หน้า (Codex)"
            >
              <FantasyIcon
                src="/assets/ui/icon_grimoire_codex.png"
                alt="Codex"
                className="h-3.5 w-3.5"
                fallback={<BookMarked className="h-3 w-3 text-amber-300" />}
              />
              คัมภีร์
              {unclaimedCodexCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.9)]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => soundEngine.toggleMute()}
              className={`arcane-capsule flex cursor-pointer items-center justify-center rounded-full p-1.5 transition-colors ${
                audio.muted
                  ? 'border-rose-400/50 text-rose-300'
                  : 'border-amber-400/35 text-amber-200 hover:border-amber-300'
              }`}
              title={audio.muted ? 'เปิดเสียง (Unmute)' : 'ปิดเสียง (Mute)'}
              aria-label="Toggle Mute"
            >
              {audio.muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowSettings(true);
              }}
              className="arcane-capsule flex cursor-pointer items-center justify-center rounded-full border-cyan-400/35 p-1.5 text-cyan-200 hover:border-cyan-300"
              title="ตั้งค่าเสียง & จำลองเวลา"
              aria-label="Open Settings"
            >
              <Settings className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Row 2: 4 Core Currencies in Frosted Glass Capsules with Fantasy Icons */}
        <div className="grid grid-cols-4 gap-1.5">
          <div className="arcane-capsule flex items-center justify-center gap-1 rounded-full px-1.5 py-1" title="Gold">
            <FantasyIcon
              src="/assets/ui/icon_gold_coin.png"
              alt="Gold"
              className="h-3.5 w-3.5"
              fallback={<Coins className="h-3 w-3 shrink-0 text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.5)]" />}
            />
            <span className="tabular-nums truncate text-[10px] font-bold text-amber-100">
              {gold.toLocaleString()}
            </span>
          </div>

          <div className="arcane-capsule flex items-center justify-center gap-1 rounded-full px-1.5 py-1" title="Soul Shards">
            <FantasyIcon
              src="/assets/ui/icon_soul_shard.png"
              alt="Soul Shards"
              className="h-3.5 w-3.5"
              fallback={<Sparkles className="h-3 w-3 shrink-0 text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />}
            />
            <span className="tabular-nums truncate text-[10px] font-bold text-cyan-100">
              {soulShards.toLocaleString()}
            </span>
          </div>

          <div className="arcane-capsule flex items-center justify-center gap-1 rounded-full px-1.5 py-1" title="Skill Tomes">
            <FantasyIcon
              src="/assets/ui/icon_skill_tome.png"
              alt="Skill Tomes"
              className="h-3.5 w-3.5"
              fallback={<BookOpen className="h-3 w-3 shrink-0 text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]" />}
            />
            <span className="tabular-nums truncate text-[10px] font-bold text-emerald-100">
              {skillTomes.toLocaleString()}
            </span>
          </div>

          <div className="arcane-capsule flex items-center justify-center gap-1 rounded-full px-1.5 py-1" title="Astral Gems">
            <FantasyIcon
              src="/assets/ui/icon_astral_gem.png"
              alt="Astral Gems"
              className="h-3.5 w-3.5"
              fallback={<Gem className="h-3 w-3 shrink-0 text-violet-400 drop-shadow-[0_0_5px_rgba(167,139,250,0.5)]" />}
            />
            <span className="tabular-nums truncate text-[10px] font-bold text-violet-100">
              {astralGems.toLocaleString()}
            </span>
          </div>
        </div>
      </header>

      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
    </>
  );
}
