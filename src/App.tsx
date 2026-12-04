import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Smartphone } from 'lucide-react';
import { computeColorFilterCss, performanceSettings } from './utils/performanceSettings';
import { audioEngine } from './utils/audioEngine';
import { combatEngine } from './game/combatEngine';
import { AstralLoader } from './components/AstralLoader';
import { BottomNavBar } from './components/BottomNavBar';
import { CharacterSelectorModal } from './components/CharacterSelectorModal';
import { McProfileModal } from './components/McProfileModal';
import { OfflineRewardsModal } from './components/OfflineRewardsModal';
import { PatchNotesModal } from './components/PatchNotesModal';
import { StoryDialogueModal } from './components/StoryDialogueModal';
import { TitleScreen } from './components/TitleScreen';
import { TopResourceHud } from './components/TopResourceHud';
import { GameProvider, useGame } from './context/GameContext';
import { AdventureView } from './views/AdventureView';
import { BattleHubView } from './views/BattleHubView';
import { CharactersView } from './views/CharactersView';
import { FormationView } from './views/FormationView';
import { InventoryView } from './views/InventoryView';
import { SummonView } from './views/SummonView';
import {
  getPreloadProgress,
  preloadGameImages,
  subscribePreloadProgress,
} from './utils/imagePreloader';

// Code-Split Heavy Modals via React.lazy to reduce initial RAM & startup time
const CodexModal = lazy(() =>
  import('./components/CodexModal').then((m) => ({ default: m.CodexModal })),
);
const ArtifactDungeonModal = lazy(() =>
  import('./components/ArtifactDungeonModal').then((m) => ({ default: m.ArtifactDungeonModal })),
);
const AstralDragonRaidModal = lazy(() =>
  import('./components/AstralDragonRaidModal').then((m) => ({ default: m.AstralDragonRaidModal })),
);
const AstralLabyrinthModal = lazy(() =>
  import('./components/AstralLabyrinthModal').then((m) => ({ default: m.AstralLabyrinthModal })),
);
const ShopModal = lazy(() =>
  import('./components/ShopModal').then((m) => ({ default: m.ShopModal })),
);
const AchievementsModal = lazy(() =>
  import('./components/AchievementsModal').then((m) => ({ default: m.AchievementsModal })),
);
const ResonanceCrystalModal = lazy(() =>
  import('./components/ResonanceCrystalModal').then((m) => ({ default: m.ResonanceCrystalModal })),
);
const MailboxModal = lazy(() =>
  import('./components/MailboxModal').then((m) => ({ default: m.MailboxModal })),
);
const EventsHubModal = lazy(() =>
  import('./components/EventsHubModal').then((m) => ({ default: m.EventsHubModal })),
);
const EventsModal = lazy(() =>
  import('./components/EventsModal').then((m) => ({ default: m.EventsModal })),
);
const BattleReportModal = lazy(() =>
  import('./components/BattleReportModal').then((m) => ({ default: m.BattleReportModal })),
);
const ParallelRiftModal = lazy(() =>
  import('./components/ParallelRiftModal').then((m) => ({ default: m.ParallelRiftModal })),
);

function NativeAppOnlyLockScreen() {
  return (
    <main className="flex min-h-[100dvh] w-full items-center justify-center bg-[#060912] p-6 text-slate-100">
      <div className="rpg-bg-astral rpg-panel-ornate w-full max-w-[380px] rounded-3xl border-2 border-amber-300/60 p-6 text-center shadow-[0_0_40px_rgba(251,191,36,0.2)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/60 bg-amber-500/20 text-amber-300">
          <Smartphone className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-lg leading-relaxed font-black text-amber-200">
          AETHERNIA
        </h1>
        <p className="mt-2 text-sm leading-relaxed font-bold text-white">
          กรุณาเล่นผ่านแอปพลิเคชัน Aethernia บนมือถือเท่านั้น
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          แอปนี้ถูกออกแบบและปรับจูนเพื่อประสบการณ์เกมมือถือ Native Android แบบเต็มหน้าจอ
        </p>
      </div>
    </main>
  );
}

function AetherniaShell() {
  const {
    inGame,
    activeTab,
    setActiveTab,
    toastMessage,
    codexOpen,
    closeCodex,
    eventsHubOpen,
    closeEventsHub,
    shopOpen,
    closeShop,
    achievementsOpen,
    closeAchievements,
    pendingOfflinePopup,
    dismissOfflinePopup,
    activeCutsceneId,
    finishActiveCutscene,
    starterSelectorOpen,
    setStarterSelectorOpen,
    mcProfileOpen,
    closeMcProfile,
    sceneTransition,
    pendingBattleReport,
    dismissBattleReport,
    labyrinthOpen,
    closeLabyrinth,
    mailboxOpen,
    closeMailbox,
    artifactDungeonOpen,
    closeArtifactDungeon,
    dragonRaidOpen,
    closeDragonRaid,
    eventCenterOpen,
    closeEventCenter,
    parallelRiftOpen,
    openParallelRift,
    closeParallelRift,
    state,
    markPatch13Seen,
    openMailbox,
    setFeaturedCharacter,
    showToast,
  } = useGame();
  const isFullscreenTab = activeTab === 'battle' || activeTab === 'adventure';
  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const colorFilterCss = computeColorFilterCss(perf.colorGrading, perf.brightness);
  const lastBackPressRef = useRef<number>(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [preloadPct, setPreloadPct] = useState<number>(() => getPreloadProgress());
  const [showInitialLoader, setShowInitialLoader] = useState<boolean>(() => getPreloadProgress() < 100);

  // Run initial asset preloader with Full-screen Astral Magic Circle Overlay (auto-closes cleanly)
  useEffect(() => {
    preloadGameImages();
    const unsub = subscribePreloadProgress((pct) => {
      setPreloadPct(pct);
      if (pct >= 100) {
        window.setTimeout(() => setShowInitialLoader(false), 260);
      }
    });
    const safetyTimeout = window.setTimeout(() => {
      setPreloadPct(100);
      setShowInitialLoader(false);
    }, 2400);
    return () => {
      unsub();
      window.clearTimeout(safetyTimeout);
    };
  }, []);

  // Automatic Scene BGM Crossfade (Title / Explore / Battle / Boss / Match-3 / Main)
  useEffect(() => {
    if (!inGame) {
      audioEngine.playBgm('bgm_title');
      return;
    }
    if (eventCenterOpen) {
      audioEngine.playBgm('bgm_match3');
      return;
    }
    if (activeTab === 'adventure') {
      audioEngine.playBgm('bgm_explore');
      return;
    }
    if (activeTab === 'battle') {
      const snap = combatEngine.getSnapshot();
      if (snap.combatMode === 'trial' && snap.heroes.some((h) => h.id === 'lorelei')) {
        audioEngine.playBgm('bgm_lorelei_aria');
      } else {
        audioEngine.playBgm(snap.isBossChallenge ? 'bgm_boss' : 'bgm_battle');
      }
      return;
    }
    audioEngine.playBgm('bgm_main');
  }, [inGame, activeTab, eventCenterOpen]);

  // Configure native Immersive StatusBar on Android/iOS
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void (async () => {
      try {
        await StatusBar.setOverlaysWebView({ overlay: true });
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: '#090D16' });
        await StatusBar.hide();
      } catch {
        // Ignore on unsupported web environments
      }
    })();
  }, []);

  // Android Hardware Back Button handler: close popups/tabs first before prompting to exit
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let removeListener: (() => Promise<void>) | null = null;

    void CapApp.addListener('backButton', () => {
      if (showExitConfirm) {
        setShowExitConfirm(false);
        return;
      }
      if (activeCutsceneId) {
        finishActiveCutscene();
        return;
      }
      if (mailboxOpen) {
        closeMailbox();
        return;
      }
      if (eventCenterOpen) {
        closeEventCenter();
        return;
      }
      if (dragonRaidOpen) {
        closeDragonRaid();
        return;
      }
      if (parallelRiftOpen) {
        closeParallelRift();
        return;
      }
      if (artifactDungeonOpen) {
        closeArtifactDungeon();
        return;
      }
      if (labyrinthOpen) {
        closeLabyrinth();
        return;
      }
      if (pendingBattleReport) {
        dismissBattleReport();
        return;
      }
      if (mcProfileOpen) {
        closeMcProfile();
        return;
      }
      if (achievementsOpen) {
        closeAchievements();
        return;
      }
      if (shopOpen) {
        closeShop();
        return;
      }
      if (eventsHubOpen) {
        closeEventsHub();
        return;
      }
      if (codexOpen) {
        closeCodex();
        return;
      }
      if (pendingOfflinePopup) {
        dismissOfflinePopup();
        return;
      }
      if (inGame && activeTab !== 'battle') {
        setActiveTab('battle');
        return;
      }
      // Double-tap Back within 2 seconds to exit app cleanly
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        void CapApp.exitApp();
      } else {
        lastBackPressRef.current = now;
        showToast('กดอีกครั้งเพื่อออกจากเกม');
      }
    }).then((handle) => {
      removeListener = () => handle.remove();
    });

    return () => {
      if (removeListener) {
        void removeListener();
      }
    };
  }, [
    showExitConfirm,
    activeCutsceneId,
    finishActiveCutscene,
    eventsHubOpen,
    closeEventsHub,
    shopOpen,
    closeShop,
    achievementsOpen,
    closeAchievements,
    codexOpen,
    closeCodex,
    eventsHubOpen,
    closeEventsHub,
    shopOpen,
    closeShop,
    achievementsOpen,
    closeAchievements,
    pendingOfflinePopup,
    dismissOfflinePopup,
    inGame,
    activeTab,
    setActiveTab,
    showToast,
  ]);

  return (
    <main className="flex h-[100dvh] w-full items-center justify-center bg-[#060910]">
      {/* Mobile-first vertical Arcane Fantasy RPG shell (max-w-480px centered) */}
      <div
        className="bg-arcane-night relative mx-auto flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.85)] sm:h-[96dvh] sm:max-h-[920px] sm:rounded-3xl sm:border sm:border-amber-400/30 sm:shadow-[0_0_50px_rgba(245,158,11,0.12)]"
        style={colorFilterCss !== 'none' ? { filter: colorFilterCss } : undefined}
      >
        {!inGame ? (
          <TitleScreen />
        ) : (
          <>
            {!isFullscreenTab && <TopResourceHud />}
            <div
              className={
                isFullscreenTab
                  ? 'relative h-full w-full flex-1 overflow-hidden'
                  : 'min-h-0 flex-1 overflow-hidden'
              }
            >
              {activeTab === 'battle' && <BattleHubView />}
              {activeTab === 'adventure' && <AdventureView />}
              {activeTab === 'summon' && <SummonView />}
              {activeTab === 'characters' && <CharactersView />}
              {activeTab === 'formation' && <FormationView />}
              {activeTab === 'inventory' && <InventoryView />}
            </div>
            <BottomNavBar floating={isFullscreenTab} />
            {activeTab === 'battle' && <OfflineRewardsModal />}
            <Suspense fallback={null}>
              {codexOpen && <CodexModal />}
              {eventsHubOpen && <EventsHubModal />}
              {eventCenterOpen && <EventsModal />}
              {shopOpen && <ShopModal />}
              {achievementsOpen && <AchievementsModal />}
              <ResonanceCrystalModal />
              {labyrinthOpen && <AstralLabyrinthModal />}
              {artifactDungeonOpen && <ArtifactDungeonModal />}
              {dragonRaidOpen && <AstralDragonRaidModal />}
              {parallelRiftOpen && <ParallelRiftModal />}
              {mailboxOpen && <MailboxModal />}
              {pendingBattleReport && (
                <BattleReportModal report={pendingBattleReport} onClose={dismissBattleReport} />
              )}
            </Suspense>
            <McProfileModal />
            <PatchNotesModal
              open={inGame && !(state.seenPatch13 ?? false)}
              onClose={markPatch13Seen}
              onOpenMailbox={openMailbox}
              onOpenParallelRift={openParallelRift}
              onOpenAstreaGacha={() => {
                setFeaturedCharacter('astrea');
                setActiveTab('summon');
              }}
            />
            <CharacterSelectorModal
              open={starterSelectorOpen}
              onClose={() => setStarterSelectorOpen(false)}
            />
          </>
        )}

        {/* Full-Screen Astral Magic Circle Preloader Overlay on initial app launch */}
        {showInitialLoader && <AstralLoader mode="fullscreen" progress={preloadPct} />}

        {/* Visual Novel Story Dialogue Overlay (MC Male/Female <-> Bosses) */}
        <StoryDialogueModal cutsceneId={activeCutsceneId} onFinish={finishActiveCutscene} />

        {/* Android Hardware Back Exit Confirmation Dialog */}
        {showExitConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-xs">
            <div className="rpg-panel-ornate rpg-bg-stone w-full max-w-[320px] rounded-2xl p-4 text-center shadow-2xl">
              <h3 className="font-display text-sm font-black text-amber-200">
                ยืนยันออกจากเกม Aethernia?
              </h3>
              <p className="mt-1.5 text-xs text-slate-300">
                ความคืบหน้าทั้งหมดถูกบันทึกอัตโนมัติลงในเครื่องเรียบร้อยแล้ว
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="rpg-btn-arcane cursor-pointer rounded-xl py-2 text-xs font-bold"
                >
                  เล่นต่อ
                </button>
                <button
                  type="button"
                  onClick={() => void CapApp.exitApp()}
                  className="rpg-btn-gold cursor-pointer rounded-xl py-2 text-xs font-black"
                >
                  ออกจากเกม
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Smooth Encounter Flash/Fade Transition Overlay (Exploration <-> Battle) */}
        {sceneTransition !== 'idle' && (
          <div
            className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center transition-opacity duration-200"
            style={{
              background:
                sceneTransition === 'to-battle'
                  ? 'radial-gradient(circle at center, rgba(253,224,71,0.92) 0%, rgba(15,23,42,0.95) 68%)'
                  : 'radial-gradient(circle at center, rgba(56,189,248,0.75) 0%, rgba(7,11,20,0.95) 70%)',
            }}
          >
            <div className="h-28 w-28 animate-ping rounded-full border-4 border-amber-200/80" />
          </div>
        )}

        {/* Unified Gold-Midnight Non-Blocking Top Toast Notification */}
        {toastMessage && (
          <div
            style={{ top: 'max(0.75rem, env(safe-area-inset-top))' }}
            className="pointer-events-none absolute right-4 left-4 z-[80] rounded-2xl border border-amber-300/65 bg-[#090e1c]/95 px-3.5 py-2 text-center text-[11px] leading-relaxed font-semibold text-amber-100 shadow-[0_8px_24px_rgba(0,0,0,0.65),0_0_16px_rgba(251,191,36,0.2)] transition-all duration-200"
          >
            ✦ {toastMessage}
          </div>
        )}
      </div>
    </main>
  );
}

export default function App() {
  // App-Only Guard: in production builds, block web browsers and allow only Native Mobile App
  if (import.meta.env.PROD && !Capacitor.isNativePlatform()) {
    return <NativeAppOnlyLockScreen />;
  }

  return (
    <GameProvider>
      <AetherniaShell />
    </GameProvider>
  );
}
