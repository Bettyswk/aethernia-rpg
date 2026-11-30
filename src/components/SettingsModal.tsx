import { useSyncExternalStore } from 'react';
import { Clock, Cpu, Gauge, LogOut, Music, Settings, Sparkles, User, Volume2, VolumeX, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  performanceSettings,
  type GraphicsQuality,
  type TargetFps,
} from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const {
    activeAccount,
    effectiveDateStr,
    simulateOffline4Hours,
    simulateNextDay,
    debugResetRaidAndNextBoss,
    logoutAction,
  } = useGame();
  const audio = useSyncExternalStore(soundEngine.subscribe, soundEngine.getSnapshot);
  const perf = useSyncExternalStore(
    performanceSettings.subscribe,
    performanceSettings.getSnapshot,
  );

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#060910]/92 p-4 backdrop-blur-md">
      <div className="arcane-glass max-h-[90%] w-full max-w-[365px] overflow-y-auto rounded-2xl border-amber-400/45 p-4 shadow-2xl">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between border-b border-amber-400/25 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/20 text-amber-300">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-black text-amber-200">ตั้งค่าระบบเสียง & เวลา</h3>
              <p className="text-[10px] text-slate-400">MP3 Audio Engine + Web Audio API Fallback</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="cursor-pointer rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Master / BGM / SFX Sliders */}
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-slate-200">
              {audio.muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-amber-300" />}
              สถานะเสียง: {audio.muted ? 'ปิดเสียง (Muted)' : 'เปิดเสียง'}
            </span>
            <button
              type="button"
              onClick={() => soundEngine.toggleMute()}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-[10px] font-black ${
                audio.muted ? 'bg-rose-500/25 text-rose-200' : 'bg-amber-400 text-slate-950'
              }`}
            >
              {audio.muted ? 'เปิดเสียง' : 'ปิดเสียง'}
            </button>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="font-bold text-amber-200">Master Volume</span>
              <span className="tabular-nums font-mono text-[11px] text-slate-300">
                {Math.round(audio.masterVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audio.masterVolume * 100)}
              onChange={(e) => soundEngine.setMasterVolume(Number(e.target.value) / 100)}
              className="h-1.5 w-full cursor-pointer accent-amber-400"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="flex items-center gap-1 font-bold text-sky-200">
                <Music className="h-3 w-3" />
                BGM Volume {audio.bossMode ? '(🔥 โหมดบอส)' : '(D Dorian)'}
              </span>
              <span className="tabular-nums font-mono text-[11px] text-slate-300">
                {Math.round(audio.bgmVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audio.bgmVolume * 100)}
              onChange={(e) => soundEngine.setBgmVolume(Number(e.target.value) / 100)}
              className="h-1.5 w-full cursor-pointer accent-sky-400"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="flex items-center gap-1 font-bold text-emerald-200">
                <Sparkles className="h-3 w-3" />
                SFX Volume
              </span>
              <span className="tabular-nums font-mono text-[11px] text-slate-300">
                {Math.round(audio.sfxVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audio.sfxVolume * 100)}
              onChange={(e) => soundEngine.setSfxVolume(Number(e.target.value) / 100)}
              className="h-1.5 w-full cursor-pointer accent-emerald-400"
            />
          </label>

          {/* Graphics Quality & Frame Rate Performance Controls */}
          <div className="space-y-2 rounded-xl border border-amber-400/30 bg-slate-950/75 p-2.5">
            <div>
              <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold text-amber-200">
                <Cpu className="h-3 w-3 text-amber-300" />
                โหมดกราฟิก (Graphics Quality)
              </p>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ['low', 'ต่ำ (ลื่นพิเศษ)'],
                    ['medium', 'กลาง'],
                    ['high', 'สูง'],
                  ] as [GraphicsQuality, string][]
                ).map(([q, label]) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      performanceSettings.setGraphicsQuality(q);
                    }}
                    className={`cursor-pointer rounded-lg border py-1.5 text-[10px] font-bold transition-all ${
                      perf.graphicsQuality === q
                        ? 'border-amber-300 bg-amber-400 text-slate-950'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold text-emerald-200">
                <Gauge className="h-3 w-3 text-emerald-300" />
                เฟรมเรต (Frame Rate)
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    [30, '30 FPS (ประหยัดแบต)'],
                    [60, '60 FPS (ลื่นไหล)'],
                  ] as [TargetFps, string][]
                ).map(([fps, label]) => (
                  <button
                    key={fps}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      performanceSettings.setTargetFps(fps);
                    }}
                    className={`cursor-pointer rounded-lg border py-1.5 text-[10px] font-bold transition-all ${
                      perf.targetFps === fps
                        ? 'border-emerald-300 bg-emerald-400 text-slate-950'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SFX Preview Buttons */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
            <p className="mb-1.5 text-[10px] font-bold text-slate-400">ทดสอบเสียงเอฟเฟกต์ (SFX Test):</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => soundEngine.playClick()}
                className="cursor-pointer rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-slate-700"
              >
                Click
              </button>
              <button
                type="button"
                onClick={() => soundEngine.playReward()}
                className="cursor-pointer rounded-lg bg-emerald-500/20 px-2 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/30"
              >
                Reward
              </button>
              <button
                type="button"
                onClick={() => soundEngine.playBreak()}
                className="cursor-pointer rounded-lg bg-cyan-500/20 px-2 py-1 text-[10px] font-bold text-cyan-300 hover:bg-cyan-500/30"
              >
                Break
              </button>
              <button
                type="button"
                onClick={() => soundEngine.playMagicSkill('fire')}
                className="cursor-pointer rounded-lg bg-violet-500/20 px-2 py-1 text-[10px] font-bold text-violet-300 hover:bg-violet-500/30"
              >
                Magic Skill
              </button>
              <button
                type="button"
                onClick={() => soundEngine.playUltimate5Star()}
                className="cursor-pointer rounded-lg bg-amber-500/20 px-2 py-1 text-[10px] font-bold text-amber-300 hover:bg-amber-500/30"
              >
                5★ Ult
              </button>
              <button
                type="button"
                onClick={() => soundEngine.playGachaPull(5)}
                className="cursor-pointer rounded-lg bg-fuchsia-500/20 px-2 py-1 text-[10px] font-bold text-fuchsia-300 hover:bg-fuchsia-500/30"
              >
                5★ Gacha
              </button>
            </div>
          </div>

          {/* Debug Time Simulation Controls */}
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-2.5">
            <p className="tabular-nums mb-1.5 flex items-center gap-1 text-[10px] font-bold text-cyan-300">
              <Clock className="h-3 w-3" />
              เครื่องมือจำลองเวลา (วันที่ระบบ: {effectiveDateStr})
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  simulateOffline4Hours();
                  onClose();
                }}
                className="cursor-pointer rounded-lg bg-amber-400 px-2 py-1.5 text-[10px] font-black text-slate-950 hover:brightness-110"
              >
                +ออฟไลน์ 4 ชม.
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  simulateNextDay();
                  onClose();
                }}
                className="cursor-pointer rounded-lg bg-cyan-400 px-2 py-1.5 text-[10px] font-black text-slate-950 hover:brightness-110"
              >
                +ขึ้นวันใหม่
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                debugResetRaidAndNextBoss();
                onClose();
              }}
              className="mt-1.5 w-full cursor-pointer rounded-lg bg-gradient-to-r from-rose-500 to-violet-500 px-2 py-1.5 text-[10px] font-black text-white shadow hover:brightness-110"
            >
              รีเซ็ตตั๋วบอสเรดและสลับบอสสัปดาห์ถัดไป
            </button>
          </div>

          {/* Account Info & Log Out */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-slate-950/80 px-3 py-2">
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10px] font-bold text-amber-200">
                <User className="h-3 w-3 text-amber-300" />
                {activeAccount ? activeAccount.displayName : 'ผู้จารึก (Guest)'}
              </p>
              <p className="font-mono text-[9px] text-cyan-300">
                UID: {activeAccount ? activeAccount.uid : 'Local Save'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                logoutAction();
              }}
              className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-500/20 px-2.5 py-1.5 text-[10px] font-black text-rose-200 hover:bg-rose-500/30"
            >
              <LogOut className="h-3 w-3" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
