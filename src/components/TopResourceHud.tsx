import { useState, useSyncExternalStore } from 'react';
import {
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
import { UPCOMING_HUD_ICONS } from '../data/upcomingAssets';
import { getChroniclerExpNeeded } from '../game/progressionCalculator';
import { performanceSettings, type GraphicsQuality } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';
import { FantasyIcon } from './FantasyIcon';
import { SettingsModal } from './SettingsModal';

export function TopResourceHud() {
  const { state, activeAccount } = useGame();
  const audio = useSyncExternalStore(soundEngine.subscribe, soundEngine.getSnapshot);
  const perf = useSyncExternalStore(
    performanceSettings.subscribe,
    performanceSettings.getSnapshot,
  );

  const cycleQuickQuality = () => {
    const order: GraphicsQuality[] = ['low', 'medium', 'high'];
    const cur = order.indexOf(perf.graphicsQuality as GraphicsQuality);
    const next = order[(cur + 1) % order.length] ?? 'medium';
    performanceSettings.setGraphicsQuality(next);
    soundEngine.playClick();
  };
  const qualityBadgeLabel =
    perf.graphicsQuality === 'low'
      ? 'ต่ำ'
      : perf.graphicsQuality === 'high'
        ? 'สูง'
        : 'กลาง';
  const [showSettings, setShowSettings] = useState(false);

  const { gold, soulShards, skillTomes, astralGems, summonTickets } = state.resources;
  const expNeeded = getChroniclerExpNeeded(state.chroniclerLevel);
  const expPct = Math.min(100, Math.round((state.chroniclerExp / expNeeded) * 100));

  return (
    <>
      <header
        className="relative shrink-0 space-y-2 border-b border-amber-400/25 bg-[#090d16]/96 px-3 pb-2.5 backdrop-blur-md"
        style={{ paddingTop: 'max(0.6rem, env(safe-area-inset-top))' }}
      >
        {/* Row 1: Profile / Chronicler Name / UID + Astral Gems + Audio & Settings */}
        <div className="flex items-center justify-between gap-2">
          <div className="arcane-capsule flex min-w-0 flex-1 items-center gap-2 rounded-2xl px-2.5 py-1.5">
            <span className="flex shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-amber-400/25 to-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold text-amber-200 ring-1 ring-amber-400/40">
              <Crown className="h-3 w-3 text-amber-300" />
              <span className="tabular-nums">Lv.{state.chroniclerLevel}</span>
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5 text-[10px] leading-snug">
                <span className="truncate font-bold text-amber-100">
                  {activeAccount ? activeAccount.displayName : 'ผู้จารึก'}
                </span>
                {activeAccount && (
                  <span className="shrink-0 font-mono text-[9px] text-cyan-300">
                    UID:{activeAccount.uid}
                  </span>
                )}
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/90 ring-1 ring-amber-400/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all"
                  style={{ width: `${expPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {/* Astral Gems Highlight Pill */}
            <div
              className="arcane-capsule flex items-center gap-1.5 rounded-full border-violet-400/45 px-2.5 py-1.5"
              title="Astral Gems"
            >
              <FantasyIcon
                src={UPCOMING_HUD_ICONS.gem}
                alt="Astral Gems"
                className="h-4 w-4"
                fallback={
                  <FantasyIcon
                    src="/assets/ui/icon_astral_gem.png"
                    alt="Astral Gems"
                    className="h-4 w-4"
                    fallback={<Gem className="h-3.5 w-3.5 text-violet-400" />}
                  />
                }
              />
              <span className="tabular-nums text-[11px] font-black text-violet-100">
                {astralGems.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={cycleQuickQuality}
              className="arcane-capsule flex h-8 cursor-pointer items-center justify-center rounded-full border-cyan-400/40 px-2 text-[9.5px] leading-relaxed font-black text-cyan-200 transition-colors hover:border-cyan-300 active:scale-95"
              title="ตั้งค่าคุณภาพกราฟิกด่วน (ต่ำ / กลาง / สูง)"
            >
              {qualityBadgeLabel}
            </button>

            <button
              type="button"
              onClick={() => soundEngine.toggleMute()}
              className={`arcane-capsule flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                audio.muted
                  ? 'border-rose-400/50 text-rose-300'
                  : 'border-amber-400/35 text-amber-200 hover:border-amber-300'
              }`}
              title={audio.muted ? 'เปิดเสียง (Unmute)' : 'ปิดเสียง (Mute)'}
              aria-label="Toggle Mute"
            >
              {audio.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowSettings(true);
              }}
              className="arcane-capsule flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-cyan-400/35 text-cyan-200 hover:border-cyan-300"
              title="ตั้งค่าเสียง กราฟิก & บัญชี"
              aria-label="Open Settings"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Row 2: Clean 3 Core Resources (Gold, Soul Shards, Skill Tomes) + optional Tickets */}
        <div className={`grid gap-1.5 ${summonTickets > 0 ? 'grid-cols-4' : 'grid-cols-3'}`}>
          <div className="arcane-capsule flex items-center justify-center gap-1.5 rounded-xl px-2 py-1" title="Gold">
            <FantasyIcon
              src={UPCOMING_HUD_ICONS.gold}
              alt="Gold"
              className="h-4 w-4"
              fallback={
                <FantasyIcon
                  src="/assets/ui/icon_gold_coin.png"
                  alt="Gold"
                  className="h-4 w-4"
                  fallback={<Coins className="h-3.5 w-3.5 text-amber-400" />}
                />
              }
            />
            <span className="tabular-nums text-[11px] font-bold text-amber-100">
              {gold.toLocaleString()}
            </span>
          </div>

          <div className="arcane-capsule flex items-center justify-center gap-1.5 rounded-xl px-2 py-1" title="Soul Shards">
            <FantasyIcon
              src={UPCOMING_HUD_ICONS.soulShard}
              alt="Soul Shards"
              className="h-4 w-4"
              fallback={
                <FantasyIcon
                  src="/assets/ui/icon_soul_shard.png"
                  alt="Soul Shards"
                  className="h-4 w-4"
                  fallback={<Sparkles className="h-3.5 w-3.5 text-cyan-400" />}
                />
              }
            />
            <span className="tabular-nums text-[11px] font-bold text-cyan-100">
              {soulShards.toLocaleString()}
            </span>
          </div>

          <div className="arcane-capsule flex items-center justify-center gap-1.5 rounded-xl px-2 py-1" title="Skill Tomes">
            <FantasyIcon
              src="/assets/ui/icon_skill_tome.png"
              alt="Skill Tomes"
              className="h-4 w-4"
              fallback={<BookOpen className="h-3.5 w-3.5 text-emerald-400" />}
            />
            <span className="tabular-nums text-[11px] font-bold text-emerald-100">
              {skillTomes.toLocaleString()}
            </span>
          </div>

          {summonTickets > 0 && (
            <div className="arcane-capsule flex items-center justify-center gap-1.5 rounded-xl border-fuchsia-400/40 px-2 py-1" title="Summon Tickets">
              <FantasyIcon
                src="/assets/ui/icon_summon_ticket.png"
                alt="Summon Tickets"
                className="h-4 w-4"
                fallback={<Ticket className="h-3.5 w-3.5 text-fuchsia-300" />}
              />
              <span className="tabular-nums text-[11px] font-bold text-fuchsia-200">
                {summonTickets}
              </span>
            </div>
          )}
        </div>
      </header>

      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
    </>
  );
}
