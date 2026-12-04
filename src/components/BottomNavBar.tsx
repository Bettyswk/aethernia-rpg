import { useState, useSyncExternalStore } from 'react';
import {
  Backpack,
  BookMarked,
  Compass,
  Mail,
  Menu,
  ScrollText,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useGame, type NavTab } from '../context/GameContext';
import { combatEngine } from '../game/combatEngine';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';
import { FantasyIcon } from './FantasyIcon';
import { SettingsModal } from './SettingsModal';

const TABS: { id: NavTab; labelTh: string; icon: typeof Swords }[] = [
  { id: 'battle', labelTh: 'สนามรบ', icon: Swords },
  { id: 'adventure', labelTh: 'ผจญภัย', icon: Compass },
  { id: 'characters', labelTh: 'ตัวละคร', icon: Users },
  { id: 'formation', labelTh: 'จัดทีม', icon: Shield },
  { id: 'summon', labelTh: 'อัญเชิญ', icon: Sparkles },
];

interface BottomNavBarProps {
  floating?: boolean;
}

export function BottomNavBar({ floating = false }: BottomNavBarProps) {
  const {
    activeTab,
    setActiveTab,
    openCodex,
    unclaimedCodexCount,
    openShop,
    canClaimDailyFreeSupply,
    openAchievements,
    unclaimedAchievementsCount,
    openResonance,
    resonanceLevel,
    openLabyrinth,
    openArtifactDungeon,
    openDragonRaid,
    openEventCenter,
    state,
    openMailbox,
    unreadOrUnclaimedMailCount,
  } = useGame();
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const snap = useSyncExternalStore(combatEngine.subscribe, combatEngine.getSnapshot);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showCombatHistory, setShowCombatHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const isLowGfx = perf.graphicsQuality === 'low';
  const navSurfaceClass = floating
    ? isLowGfx
      ? 'border-t border-amber-300/30 bg-slate-950/90'
      : 'border-t border-amber-300/30 bg-slate-950/60 backdrop-blur-md'
    : isLowGfx
      ? 'border-t border-amber-400/25 bg-[#090d16]'
      : 'border-t border-amber-400/25 bg-[#090d16]/95 backdrop-blur-md';

  const drawerSurfaceClass = isLowGfx
    ? 'border border-amber-300/35 bg-slate-950/95'
    : 'border border-amber-300/35 bg-slate-950/85 backdrop-blur-xl';

  return (
    <>
      <nav
        className={`${
          floating ? 'absolute right-0 bottom-0 left-0 z-30' : 'relative z-20 shrink-0'
        } grid grid-cols-6 gap-1 px-2 pt-1.5 ${navSurfaceClass}`}
        style={{ paddingBottom: 'max(0.55rem, env(safe-area-inset-bottom))' }}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                setActiveTab(tab.id);
              }}
              className={`relative flex min-h-[46px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition-all duration-200 ${
                active
                  ? '-translate-y-0.5 border border-amber-400/60 bg-gradient-to-b from-amber-400/25 to-amber-500/10 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                  : 'border border-transparent text-slate-300/80 hover:bg-slate-900/60 hover:text-white'
              }`}
            >
              {active && (
                <span className="absolute -top-0.5 left-1/2 h-[2.5px] w-7 -translate-x-1/2 rounded-full bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.95)]" />
              )}
              {tab.id === 'battle' ? (
                <FantasyIcon
                  src="/assets/ui/icon_battle_crest.png"
                  alt="สนามรบ"
                  className={`h-4.5 w-4.5 transition-transform ${
                    active ? 'scale-110 drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]' : 'opacity-85'
                  }`}
                  fallback={
                    <Icon
                      className={`h-4 w-4 transition-transform ${active ? 'scale-110 text-amber-300' : ''}`}
                    />
                  }
                />
              ) : tab.id === 'summon' ? (
                <FantasyIcon
                  src="/assets/ui/icon_summon_ticket.png"
                  alt="อัญเชิญ"
                  className={`h-4.5 w-4.5 transition-transform ${
                    active ? 'scale-110 drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]' : 'opacity-85'
                  }`}
                  fallback={
                    <Icon
                      className={`h-4 w-4 transition-transform ${active ? 'scale-110 text-amber-300' : ''}`}
                    />
                  }
                />
              ) : (
                <Icon
                  className={`h-4 w-4 transition-transform ${
                    active ? 'scale-110 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.75)]' : ''
                  }`}
                />
              )}
              <span className={`text-[10px] leading-snug font-bold ${active ? 'text-amber-200' : ''}`}>
                {tab.labelTh}
              </span>
            </button>
          );
        })}

        {/* [≡] Utility Drawer Toggle */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setDrawerOpen((v) => !v);
          }}
          className={`relative flex min-h-[46px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition-all duration-200 ${
            drawerOpen || activeTab === 'inventory'
              ? 'border border-cyan-400/60 bg-cyan-500/20 text-cyan-200 shadow-[0_0_14px_rgba(34,211,238,0.28)]'
              : 'border border-transparent text-slate-300/85 hover:bg-slate-900/60 hover:text-white'
          }`}
          aria-label="เมนูเสริม"
        >
          {(unclaimedCodexCount > 0 ||
            canClaimDailyFreeSupply ||
            unclaimedAchievementsCount > 0 ||
            unreadOrUnclaimedMailCount > 0) &&
            !drawerOpen && (
              <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-950" />
            )}
          {drawerOpen ? <X className="h-4 w-4 text-cyan-200" /> : <Menu className="h-4 w-4" />}
          <span className="text-[10px] leading-snug font-bold">เมนู</span>
        </button>

        {/* Floating Drawer Menu Popover */}
        {drawerOpen && (
          <div
            className={`absolute right-2 bottom-[66px] z-40 w-56 space-y-1.5 rounded-2xl p-2.5 shadow-2xl ${drawerSurfaceClass}`}
          >
            <p className="px-2 pb-1 text-[10px] font-black tracking-wider text-amber-300/90 uppercase">
              เมนูเสริม · Aethernia
            </p>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                openAchievements();
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-amber-400/35 bg-amber-950/30 px-3 py-2 text-left text-xs font-bold text-amber-100 hover:border-amber-300/70"
            >
              <span className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-300" />
                หอบันทึกความสำเร็จ
              </span>
              {unclaimedAchievementsCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                  {unclaimedAchievementsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                openMailbox();
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-amber-300/45 bg-amber-950/35 px-3 py-2 text-left text-xs font-bold text-amber-100 hover:border-amber-300"
            >
              <span className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-amber-300" />
                กล่องจดหมาย (Mailbox)
              </span>
              {unreadOrUnclaimedMailCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                  {unreadOrUnclaimedMailCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                openEventCenter();
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-fuchsia-400/50 bg-fuchsia-950/40 px-3 py-2 text-left text-xs leading-relaxed font-bold text-fuchsia-100 hover:border-fuchsia-300"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-fuchsia-300" />
                กิจกรรมเทศกาล & เรียงเพชร
              </span>
              <span className="rounded-full bg-fuchsia-400/20 px-1.5 py-0.5 text-[9px] font-black text-fuchsia-200">
                Match-3
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                openDragonRaid();
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-rose-400/50 bg-rose-950/40 px-3 py-2 text-left text-xs leading-relaxed font-bold text-rose-100 hover:border-rose-300"
            >
              <span className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-300" />
                บอสโลก: มังกรดาราจักร (2/วัน)
              </span>
              <span className="rounded-full bg-rose-400/20 px-1.5 py-0.5 text-[9px] font-black text-rose-200">
                World Boss
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                openArtifactDungeon();
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-amber-400/50 bg-amber-950/40 px-3 py-2 text-left text-xs leading-relaxed font-bold text-amber-100 hover:border-amber-300"
            >
              <span className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-300" />
                ดันเจี้ยนอาร์ติแฟกต์ (เซ็ต 5★)
              </span>
              <span className="rounded-full bg-cyan-400/20 px-1.5 py-0.5 font-mono text-[9px] font-black text-cyan-200">
                ⚡ {state.astralStamina ?? 120}/120
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                openLabyrinth();
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-violet-400/45 bg-violet-950/40 px-3 py-2 text-left text-xs font-bold text-violet-100 hover:border-violet-300"
            >
              <span className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-violet-300" />
                เขาวงกตดาราจักร (7 ห้อง)
              </span>
              <span className="rounded-full bg-violet-400/20 px-1.5 py-0.5 text-[9px] font-black text-violet-200">
                Endgame
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                openResonance();
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-cyan-400/40 bg-cyan-950/35 px-3 py-2 text-left text-xs font-bold text-cyan-100 hover:border-cyan-300"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-300" />
                แท่นเชื่อมพลังดาราจักร
              </span>
              <span className="rounded-full bg-cyan-400/20 px-1.5 py-0.5 font-mono text-[9px] font-black text-cyan-200">
                Lv.{resonanceLevel}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                openShop('supply');
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-amber-400/35 bg-amber-950/35 px-3 py-2 text-left text-xs font-bold text-amber-100 hover:border-amber-300/70"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-amber-300" />
                ร้านค้าดารา & โรงหลอม
              </span>
              {canClaimDailyFreeSupply && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-black text-white">
                  ฟรี!
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                openCodex('elements');
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border border-amber-400/25 bg-slate-900/75 px-3 py-2 text-left text-xs font-bold text-amber-100 hover:border-amber-300/60"
            >
              <span className="flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-amber-300" />
                คัมภีร์ไร้หน้า (Codex)
              </span>
              {unclaimedCodexCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-black text-white">
                  {unclaimedCodexCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                setActiveTab('inventory');
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/75 px-3 py-2 text-left text-xs font-bold text-slate-100 hover:border-amber-300/50"
            >
              <Backpack className="h-4 w-4 text-emerald-300" />
              กระเป๋า & ทรัพยากร
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                setShowCombatHistory(true);
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/75 px-3 py-2 text-left text-xs font-bold text-slate-100 hover:border-cyan-300/50"
            >
              <ScrollText className="h-4 w-4 text-sky-300" />
              ประวัติการต่อสู้
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDrawerOpen(false);
                setShowSettings(true);
              }}
              className="flex min-h-[40px] w-full cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/25 bg-slate-900/75 px-3 py-2 text-left text-xs font-bold text-cyan-100 hover:border-cyan-300/60"
            >
              <Settings className="h-4 w-4 text-cyan-300" />
              ตั้งค่า กราฟิก & บัญชี
            </button>
          </div>
        )}
      </nav>

      {/* Combat History Modal (opened from [≡] Drawer) */}
      {showCombatHistory && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3">
          <div className="rpg-panel-ornate rpg-bg-stone flex max-h-[75dvh] w-full max-w-[390px] flex-col rounded-2xl p-3.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-amber-400/25 pb-2">
              <h3 className="font-display flex items-center gap-1.5 text-sm font-black text-amber-200">
                <ScrollText className="h-4 w-4 text-amber-300" />
                ประวัติการต่อสู้ (Battle Log)
              </h3>
              <button
                type="button"
                onClick={() => setShowCombatHistory(false)}
                className="cursor-pointer rounded-lg bg-slate-900/80 p-1 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1 text-[11px] leading-relaxed">
              {snap.logs.length === 0 ? (
                <p className="py-6 text-center text-slate-400">ยังไม่มีบันทึกการต่อสู้</p>
              ) : (
                snap.logs.slice(0, 40).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-slate-800/80 bg-slate-950/75 px-2.5 py-1.5 text-slate-200"
                  >
                    <span className="mr-1.5 font-mono text-[9px] text-amber-300/80">
                      T{entry.turn}
                    </span>
                    {entry.message}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
    </>
  );
}
