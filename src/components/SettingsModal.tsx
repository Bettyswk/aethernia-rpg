import { useState, useSyncExternalStore } from 'react';
import {
  Clock,
  Copy,
  Cpu,
  Download,
  Eye,
  Film,
  Gauge,
  Layers,
  LogOut,
  Monitor,
  Music,
  Palette,
  Settings,
  Sparkles,
  Sun,
  Upload,
  User,
  Vibrate,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { combatEngine } from '../game/combatEngine';
import { audioEngine } from '../utils/audioEngine';
import {
  performanceSettings,
  type ColorGradingPreset,
  type DamageTextMode,
  type GraphicsQuality,
  type ParticleDensity,
  type ResolutionScale,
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
    exportSaveCode,
    importSaveCode,
    showToast,
  } = useGame();
  const audio = useSyncExternalStore(soundEngine.subscribe, soundEngine.getSnapshot);
  const procAudio = useSyncExternalStore(audioEngine.subscribe, audioEngine.getSnapshot);
  const perf = useSyncExternalStore(
    performanceSettings.subscribe,
    performanceSettings.getSnapshot,
  );

  const [tab, setTab] = useState<'graphics' | 'audio' | 'account'>('graphics');
  const [importBoxOpen, setImportBoxOpen] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importMsg, setImportMsg] = useState<{ ok: boolean; message: string } | null>(null);

  if (!open) return null;

  const handleCopySave = async () => {
    const code = exportSaveCode();
    try {
      await navigator.clipboard.writeText(code);
      audioEngine.playReward();
      showToast('คัดลอกรหัสเซฟ (Base64) ลงคลิปบอร์ดแล้ว!');
    } catch {
      setImportBoxOpen(true);
      setImportInput(code);
      showToast('แสดงรหัสเซฟในช่องด้านล่าง (แตะค้างเพื่อคัดลอก)');
    }
  };

  const handleImportSave = () => {
    const res = importSaveCode(importInput);
    setImportMsg(res);
    if (res.ok) {
      setImportInput('');
      setImportBoxOpen(false);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#060910]/88 p-3.5 backdrop-blur-md">
      <div className="arcane-glass rpg-bg-astral flex max-h-[90%] w-full max-w-[380px] flex-col overflow-hidden rounded-3xl border-amber-400/50 shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-amber-400/25 bg-[#090d16]/85 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/45 bg-amber-500/20 text-amber-300">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-black text-amber-200">ตั้งค่าระบบ Aethernia</h3>
              <p className="text-[10px] text-slate-400">กราฟิก · โทนสีภาพ · เสียง · สำรองเซฟ</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="cursor-pointer rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดหน้าต่างตั้งค่า"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Category Tabs */}
        <div className="grid shrink-0 grid-cols-3 gap-1.5 border-b border-amber-400/20 bg-[#090d16]/70 px-3 py-2">
          {(
            [
              { id: 'graphics', label: 'กราฟิก & ภาพ' },
              { id: 'audio', label: 'เสียง (Audio)' },
              { id: 'account', label: 'บัญชี & เซฟ' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTab(t.id);
              }}
              className={`cursor-pointer rounded-xl border py-1.5 text-[10.5px] font-black transition-all active:scale-95 ${
                tab === t.id
                  ? 'border-amber-300 bg-amber-400 text-slate-950 shadow'
                  : 'border-slate-700/80 bg-slate-900/75 text-slate-300 hover:border-amber-300/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
          {tab === 'graphics' && (
            <>
              {/* 4 Graphics Presets */}
              <div className="space-y-2 rounded-2xl border border-amber-400/35 bg-slate-950/75 p-3">
                <p className="flex items-center justify-between text-[10.5px] font-black text-amber-200">
                  <span className="flex items-center gap-1.5">
                    <Cpu className="h-3.5 w-3.5 text-amber-300" />
                    พรีเซ็ตกราฟิก (Graphics Preset)
                  </span>
                  {perf.graphicsQuality === 'custom' && (
                    <span className="rounded-full bg-cyan-500/25 px-2 py-0.5 text-[9px] text-cyan-200">
                      กำหนดเอง
                    </span>
                  )}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['low', 'ต่ำ (ประหยัดแบต)'],
                      ['medium', 'กลาง (สมดุล)'],
                      ['high', 'สูง (สวยเต็มระบบ)'],
                      ['custom', 'กำหนดเอง (Custom)'],
                    ] as [GraphicsQuality, string][]
                  ).map(([q, label]) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        performanceSettings.setGraphicsQuality(q);
                      }}
                      className={`cursor-pointer rounded-xl border py-1.5 text-[10px] font-black transition-all active:scale-95 ${
                        perf.graphicsQuality === q
                          ? 'border-amber-300 bg-amber-400 text-slate-950 shadow'
                          : 'border-slate-700 bg-slate-900/85 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* FPS & Resolution Scale */}
              <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/75 p-3">
                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold text-emerald-200">
                    <Gauge className="h-3.5 w-3.5 text-emerald-300" />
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
                        className={`cursor-pointer rounded-xl border py-1.5 text-[10px] font-bold transition-all ${
                          perf.targetFps === fps
                            ? 'border-emerald-300 bg-emerald-400 text-slate-950'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold text-sky-200">
                    <Monitor className="h-3.5 w-3.5 text-sky-300" />
                    ความละเอียดภาพ (Resolution Scale)
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        [0.75, '0.75x ลื่นสุด'],
                        [1.0, '1.0x มาตรฐาน'],
                        [1.5, '1.5x HD'],
                      ] as [ResolutionScale, string][]
                    ).map(([sc, label]) => (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          performanceSettings.setResolutionScale(sc);
                        }}
                        className={`cursor-pointer rounded-xl border py-1.5 text-[10px] font-bold transition-all ${
                          perf.resolutionScale === sc
                            ? 'border-sky-300 bg-sky-400 text-slate-950'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold text-violet-200">
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    ความหนาแน่นอนุภาค (Particles)
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['off', 'ปิด'],
                        ['low', 'น้อย'],
                        ['full', 'เต็มรูปแบบ'],
                      ] as [ParticleDensity, string][]
                    ).map(([pd, label]) => (
                      <button
                        key={pd}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          performanceSettings.setParticleDensity(pd);
                        }}
                        className={`cursor-pointer rounded-xl border py-1.5 text-[10px] font-bold transition-all ${
                          perf.particleDensity === pd
                            ? 'border-violet-300 bg-violet-400 text-slate-950'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Granular Effect Toggles + Damage Text */}
              <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950/75 p-3">
                {[
                  {
                    label: 'แสงเรืองรองเวทมนตร์ (Glow / Bloom)',
                    icon: Sparkles,
                    active: perf.bloomGlow,
                    onToggle: () => performanceSettings.setBloomGlow(!perf.bloomGlow),
                  },
                  {
                    label: 'เอฟเฟกต์กระจกขุ่น UI (Glass Blur)',
                    icon: Layers,
                    active: perf.glassBlur,
                    onToggle: () => performanceSettings.setGlassBlur(!perf.glassBlur),
                  },
                  {
                    label: 'สั่นหน้าจอตอนต่อสู้ (Camera Shake)',
                    icon: Vibrate,
                    active: perf.cameraShake,
                    onToggle: () => performanceSettings.setCameraShake(!perf.cameraShake),
                  },
                  {
                    label: 'ระบบสั่นมือถือ (Haptic Feedback)',
                    icon: Vibrate,
                    active: perf.hapticsEnabled,
                    onToggle: () => performanceSettings.setHapticsEnabled(!perf.hapticsEnabled),
                  },
                  {
                    label: 'คัตอินท่าไม้ตาย (Ultimate Cut-in)',
                    icon: Film,
                    active: perf.cutinEnabled,
                    onToggle: () => {
                      const next = !perf.cutinEnabled;
                      performanceSettings.setCutinEnabled(next);
                      combatEngine.setCutinEnabled(next);
                    },
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-900/70 px-2.5 py-2"
                    >
                      <span className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-200">
                        <Icon className="h-3.5 w-3.5 text-amber-300" />
                        {item.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          item.onToggle();
                        }}
                        className={`min-w-[48px] cursor-pointer rounded-lg px-2.5 py-1 text-[10px] font-black transition-all ${
                          item.active
                            ? 'bg-emerald-400 text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {item.active ? 'เปิด' : 'ปิด'}
                      </button>
                    </div>
                  );
                })}

                <div className="pt-1">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold text-amber-200">
                    <Eye className="h-3.5 w-3.5 text-amber-300" />
                    ตัวเลขความเสียหาย (Damage Text)
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['all', 'ทั้งหมด'],
                        ['crit_only', 'เฉพาะคริติคอล'],
                        ['hidden', 'ซ่อน'],
                      ] as [DamageTextMode, string][]
                    ).map(([m, label]) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          performanceSettings.setDamageTextMode(m);
                        }}
                        className={`cursor-pointer rounded-xl border py-1.5 text-[10px] font-bold transition-all ${
                          perf.damageTextMode === m
                            ? 'border-amber-300 bg-amber-400 text-slate-950'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Color Grading & Brightness Slider (Live Preview) */}
              <div className="space-y-2.5 rounded-2xl border border-amber-400/35 bg-slate-950/75 p-3">
                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-black text-amber-200">
                    <Palette className="h-3.5 w-3.5 text-amber-300" />
                    โทนสีภาพ (Color Grading)
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['midnight', 'รัตติกาลมาตรฐาน'],
                        ['solar', 'สุริยันอบอุ่น'],
                        ['vivid', 'แฟนตาซีสดใส'],
                      ] as [ColorGradingPreset, string][]
                    ).map(([cg, label]) => (
                      <button
                        key={cg}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          performanceSettings.setColorGrading(cg);
                        }}
                        className={`cursor-pointer rounded-xl border py-1.5 text-[9.5px] font-black transition-all ${
                          perf.colorGrading === cg
                            ? 'border-amber-300 bg-amber-400 text-slate-950 shadow'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[10.5px] font-bold text-amber-200">
                      <Sun className="h-3.5 w-3.5 text-amber-300" />
                      ความสว่างหน้าจอ (Brightness)
                    </span>
                    <span className="tabular-nums font-mono text-[10.5px] font-black text-amber-100">
                      {perf.brightness}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={120}
                    value={perf.brightness}
                    onChange={(e) => performanceSettings.setBrightness(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-amber-400"
                  />
                </label>
              </div>
            </>
          )}

          {tab === 'audio' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-slate-200">
                  {audio.muted ? (
                    <VolumeX className="h-4 w-4 text-rose-400" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-amber-300" />
                  )}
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

              <label className="block space-y-1 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 text-xs">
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

              <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 font-bold text-sky-200">
                    <Music className="h-3.5 w-3.5" />
                    เสียงเพลง (BGM) {audio.bossMode ? '· โหมดบอส' : ''}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums font-mono text-[10px] text-slate-300">
                      {procAudio.bgmEnabled ? `${Math.round(audio.bgmVolume * 100)}%` : 'ปิด'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !procAudio.bgmEnabled;
                        audioEngine.setBgmEnabled(next);
                        soundEngine.setBgmVolume(next ? procAudio.bgmVolume || 0.45 : 0);
                      }}
                      className={`cursor-pointer rounded-md px-2 py-0.5 text-[9.5px] font-black ${
                        procAudio.bgmEnabled
                          ? 'bg-sky-400/25 text-sky-200'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {procAudio.bgmEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={procAudio.bgmEnabled ? Math.round(audio.bgmVolume * 100) : 0}
                  onChange={(e) => {
                    const v = Number(e.target.value) / 100;
                    audioEngine.setBgmVolume(v);
                    audioEngine.setBgmEnabled(v > 0);
                    soundEngine.setBgmVolume(v);
                  }}
                  className="h-1.5 w-full cursor-pointer accent-sky-400"
                />
              </div>

              <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 font-bold text-emerald-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    เสียงเอฟเฟกต์ (SFX)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums font-mono text-[10px] text-slate-300">
                      {procAudio.sfxEnabled ? `${Math.round(audio.sfxVolume * 100)}%` : 'ปิด'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !procAudio.sfxEnabled;
                        audioEngine.setSfxEnabled(next);
                        soundEngine.setSfxVolume(next ? procAudio.sfxVolume || 0.8 : 0);
                        if (next) audioEngine.playUiTap();
                      }}
                      className={`cursor-pointer rounded-md px-2 py-0.5 text-[9.5px] font-black ${
                        procAudio.sfxEnabled
                          ? 'bg-emerald-400/25 text-emerald-200'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {procAudio.sfxEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={procAudio.sfxEnabled ? Math.round(audio.sfxVolume * 100) : 0}
                  onChange={(e) => {
                    const v = Number(e.target.value) / 100;
                    audioEngine.setSfxVolume(v);
                    audioEngine.setSfxEnabled(v > 0);
                    soundEngine.setSfxVolume(v);
                  }}
                  className="h-1.5 w-full cursor-pointer accent-emerald-400"
                />
              </div>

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
                    className="cursor-pointer rounded-lg bg-emerald-500/20 px-2 py-1 text-[10px] font-bold text-emerald-300"
                  >
                    Reward
                  </button>
                  <button
                    type="button"
                    onClick={() => soundEngine.playBreak()}
                    className="cursor-pointer rounded-lg bg-cyan-500/20 px-2 py-1 text-[10px] font-bold text-cyan-300"
                  >
                    Break
                  </button>
                  <button
                    type="button"
                    onClick={() => soundEngine.playMagicSkill('fire')}
                    className="cursor-pointer rounded-lg bg-violet-500/20 px-2 py-1 text-[10px] font-bold text-violet-300"
                  >
                    Magic Skill
                  </button>
                  <button
                    type="button"
                    onClick={() => soundEngine.playUltimate5Star()}
                    className="cursor-pointer rounded-lg bg-amber-500/20 px-2 py-1 text-[10px] font-bold text-amber-300"
                  >
                    5★ Ult
                  </button>
                  <button
                    type="button"
                    onClick={() => soundEngine.playGachaPull(5)}
                    className="cursor-pointer rounded-lg bg-fuchsia-500/20 px-2 py-1 text-[10px] font-bold text-fuchsia-300"
                  >
                    5★ Gacha
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'account' && (
            <div className="space-y-3">
              {/* Save Backup */}
              <div className="space-y-2 rounded-xl border border-amber-400/35 bg-slate-950/80 p-2.5">
                <p className="flex items-center gap-1 text-[10.5px] font-bold text-amber-200">
                  <Download className="h-3.5 w-3.5 text-amber-300" />
                  สำรองและย้ายเซฟ (Save Backup · JSON/Base64)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopySave()}
                    className="flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-amber-300/50 bg-amber-500/20 px-2 py-1.5 text-[10px] font-black text-amber-100 hover:bg-amber-500/30"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    คัดลอกรหัสเซฟ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playUiTap();
                      setImportBoxOpen((v) => !v);
                      setImportMsg(null);
                    }}
                    className="flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-2 py-1.5 text-[10px] font-black text-cyan-100 hover:bg-cyan-500/30"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    นำเข้าเซฟ
                  </button>
                </div>

                {importBoxOpen && (
                  <div className="space-y-1.5 pt-1">
                    <textarea
                      value={importInput}
                      onChange={(e) => setImportInput(e.target.value)}
                      rows={3}
                      placeholder="วางรหัสเซฟ AETH1:... หรือ JSON ที่นี่"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 font-mono text-[10px] text-amber-100 placeholder:text-slate-500 focus:border-amber-300 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleImportSave}
                      className="rpg-btn-gold min-h-[36px] w-full cursor-pointer rounded-lg py-1.5 text-[10.5px] font-black"
                    >
                      ยืนยันนำเข้าข้อมูลเซฟ
                    </button>
                    {importMsg && (
                      <p
                        className={`text-[10px] font-bold ${
                          importMsg.ok ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {importMsg.message}
                      </p>
                    )}
                  </div>
                )}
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
          )}
        </div>
      </div>
    </div>
  );
}
