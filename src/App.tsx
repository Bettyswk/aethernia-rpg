import { useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { BottomNavBar } from './components/BottomNavBar';
import { CharacterSelectorModal } from './components/CharacterSelectorModal';
import { CodexModal } from './components/CodexModal';
import { CutsceneOverlay } from './components/CutsceneOverlay';
import { OfflineRewardsModal } from './components/OfflineRewardsModal';
import { TitleScreen } from './components/TitleScreen';
import { TopResourceHud } from './components/TopResourceHud';
import { GameProvider, useGame } from './context/GameContext';
import { AdventureView } from './views/AdventureView';
import { BattleHubView } from './views/BattleHubView';
import { CharactersView } from './views/CharactersView';
import { FormationView } from './views/FormationView';
import { InventoryView } from './views/InventoryView';
import { SummonView } from './views/SummonView';

function AetherniaShell() {
  const {
    inGame,
    activeTab,
    setActiveTab,
    toastMessage,
    codexOpen,
    closeCodex,
    pendingOfflinePopup,
    dismissOfflinePopup,
    activeCutsceneId,
    finishActiveCutscene,
    starterSelectorOpen,
    setStarterSelectorOpen,
  } = useGame();
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Configure native StatusBar color (#090D16) on Android/iOS
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void (async () => {
      try {
        await StatusBar.setOverlaysWebView({ overlay: false });
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: '#090D16' });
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
      setShowExitConfirm(true);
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
    codexOpen,
    closeCodex,
    pendingOfflinePopup,
    dismissOfflinePopup,
    inGame,
    activeTab,
    setActiveTab,
  ]);

  return (
    <main className="flex h-[100dvh] w-full items-center justify-center bg-[#060910]">
      {/* Mobile-first vertical Arcane Fantasy RPG shell (max-w-480px centered) */}
      <div className="bg-arcane-night relative mx-auto flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.85)] sm:h-[96dvh] sm:max-h-[920px] sm:rounded-3xl sm:border sm:border-amber-400/30 sm:shadow-[0_0_50px_rgba(245,158,11,0.12)]">
        {!inGame ? (
          <TitleScreen />
        ) : (
          <>
            <TopResourceHud />
            <div className="min-h-0 flex-1 overflow-hidden">
              {activeTab === 'battle' && <BattleHubView />}
              {activeTab === 'adventure' && <AdventureView />}
              {activeTab === 'summon' && <SummonView />}
              {activeTab === 'characters' && <CharactersView />}
              {activeTab === 'formation' && <FormationView />}
              {activeTab === 'inventory' && <InventoryView />}
            </div>
            <BottomNavBar />
            <OfflineRewardsModal />
            <CodexModal />
            <CharacterSelectorModal
              open={starterSelectorOpen}
              onClose={() => setStarterSelectorOpen(false)}
            />
          </>
        )}

        {/* Visual Novel Cutscene Overlay */}
        <CutsceneOverlay cutsceneId={activeCutsceneId} onFinish={finishActiveCutscene} />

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

        {/* Arcane Glass Toast Notification */}
        {toastMessage && (
          <div className="arcane-glass pointer-events-none absolute right-3 bottom-16 left-3 z-50 rounded-xl px-3 py-2 text-center text-[11px] font-semibold text-amber-200">
            {toastMessage}
          </div>
        )}
      </div>
    </main>
  );
}

export default function App() {
  return (
    <GameProvider>
      <AetherniaShell />
    </GameProvider>
  );
}
