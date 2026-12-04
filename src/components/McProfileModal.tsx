import { useEffect, useState, useSyncExternalStore } from 'react';
import { Award, Check, Crown, Frame, Lock, Sparkles, Trophy, UserRound, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { PLAYABLE_CHARACTERS } from '../data/characters';
import { evaluateDragonRank } from '../data/dragonRaid';
import { CAMPAIGN_STAGES } from '../data/world';
import {
  AVATAR_FRAMES,
  getProfileTitleById,
  isCosmeticUnlocked,
  PROFILE_TITLES,
} from '../data/profileCosmetics';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';
import { McAvatar, type McGender } from './McAvatar';

export function McProfileModal() {
  const {
    state,
    activeAccount,
    mcProfileOpen,
    closeMcProfile,
    setMcProfile,
    codexCompletionPercent,
    equipAvatarFrame,
    equipProfileTitle,
  } = useGame();

  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const blurCls = perf.graphicsQuality === 'low' ? '' : 'backdrop-blur-xs';

  const [selectedGender, setSelectedGender] = useState<McGender>(state.mcGender);
  const [nameInput, setNameInput] = useState<string>(
    state.mcName || activeAccount?.displayName || 'ผู้จารึกแห่งเอเธอร์เนีย',
  );
  const [sectionTab, setSectionTab] = useState<'profile' | 'frames' | 'titles' | 'hall'>('profile');

  useEffect(() => {
    if (mcProfileOpen) {
      setSelectedGender(state.mcGender);
      setNameInput(state.mcName || activeAccount?.displayName || 'ผู้จารึกแห่งเอเธอร์เนีย');
    }
  }, [mcProfileOpen, state.mcGender, state.mcName, activeAccount?.displayName]);

  if (!mcProfileOpen) return null;

  const dragonRank = evaluateDragonRank(state.highestDragonDamage ?? 0);
  const unlockCtx = {
    clearedChapter6: (state.clearedStageCodes ?? []).includes('6-10'),
    codexPercent: codexCompletionPercent,
    reachedDragonSSS: dragonRank.rank === 'SSS',
    clearedAstreaQuest: ['astrea_q1', 'astrea_q2', 'astrea_q3', 'astrea_q4'].every((id) =>
      (state.clearedAstreaQuestIds ?? []).includes(id),
    ),
  };
  const equippedTitle = getProfileTitleById(state.equippedTitleId);

  const handleSave = () => {
    soundEngine.playReward();
    setMcProfile(selectedGender, nameInput.trim() || 'ผู้จารึกแห่งเอเธอร์เนีย');
    closeMcProfile();
  };

  return (
    <div className={`absolute inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 ${blurCls}`}>
      <div className="rpg-panel-ornate rpg-bg-stone flex max-h-[90dvh] w-full max-w-[380px] flex-col overflow-hidden rounded-3xl border border-amber-300/50 shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-amber-400/25 bg-[#090d16]/90 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <McAvatar gender={selectedGender} className="h-11 w-11 shrink-0 rounded-xl" />
            <div className="min-w-0">
              <h3 className="truncate font-display text-sm leading-relaxed font-black text-amber-100">
                {nameInput || 'ผู้จารึกแห่งเอเธอร์เนีย'}
              </h3>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.2 text-[9px] leading-relaxed font-black ${equippedTitle.badgeClass}`}
              >
                <Crown className="h-2.5 w-2.5" />
                {equippedTitle.nameTh}
              </span>
              <p className="text-[9.5px] leading-relaxed text-slate-400">
                UID: {activeAccount?.uid ?? 'GUEST'} · Lv.{state.chroniclerLevel} · คัมภีร์ {codexCompletionPercent}%
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              closeMcProfile();
            }}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดหน้าต่างโปรไฟล์"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Profile Tabs (incl. Personal Hall of Fame) */}
        <div className="grid shrink-0 grid-cols-4 gap-1 border-b border-slate-800 bg-slate-950/80 px-2.5 py-2">
          {(
            [
              { id: 'profile' as const, label: 'ข้อมูลหลัก', icon: UserRound },
              { id: 'hall' as const, label: 'หอเกียรติยศ', icon: Trophy },
              { id: 'frames' as const, label: 'กรอบ', icon: Frame },
              { id: 'titles' as const, label: 'ฉายา', icon: Award },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = sectionTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSectionTab(t.id);
                }}
                className={`flex cursor-pointer items-center justify-center gap-0.5 rounded-xl border py-1.5 text-[9.5px] leading-relaxed font-black transition-all ${
                  active
                    ? 'border-amber-300 bg-amber-400 text-slate-950'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300/50'
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {sectionTab === 'profile' && (
            <>
              {/* Stats Strip */}
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-amber-400/25 bg-slate-950/75 p-2 text-center text-[9.5px]">
                <div>
                  <p className="text-slate-400">มังกรดาราจักร</p>
                  <p className="font-mono font-black text-amber-300">Rank {dragonRank.rank}</p>
                </div>
                <div>
                  <p className="text-slate-400">สะสมคัมภีร์</p>
                  <p className="font-mono font-black text-cyan-300">{codexCompletionPercent}%</p>
                </div>
                <div>
                  <p className="text-slate-400">เกียรติยศ</p>
                  <p className="font-mono font-black text-emerald-300">
                    {(state.honorPoints ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Gender Picker */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-[11px] leading-relaxed font-black text-amber-200">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  เลือกรูปลักษณ์ตัวละครหลัก (MC)
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'male' as const, label: 'ผู้จารึกชาย', sub: 'นักเดินทางถือตะเกียงทอง' },
                      { id: 'female' as const, label: 'ผู้จารึกหญิง', sub: 'นักเดินทางถือตะเกียงดารา' },
                    ] as const
                  ).map((opt) => {
                    const active = selectedGender === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedGender(opt.id);
                        }}
                        className={`relative flex cursor-pointer flex-col items-center rounded-2xl border-2 p-3 text-center transition-all active:scale-95 ${
                          active
                            ? 'border-amber-300 bg-amber-500/15 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                            : 'border-slate-700/80 bg-slate-900/75 opacity-80 hover:opacity-100'
                        }`}
                      >
                        {active && (
                          <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-950">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                        )}
                        <McAvatar gender={opt.id} className="h-14 w-14 rounded-2xl" />
                        <p className="mt-2 text-xs leading-relaxed font-black text-white">{opt.label}</p>
                        <p className="text-[9.5px] leading-relaxed text-slate-300">{opt.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MC Name Input */}
              <div>
                <label
                  htmlFor="mc-name-input"
                  className="mb-1.5 flex items-center gap-1.5 text-[11px] leading-relaxed font-black text-amber-200"
                >
                  <Crown className="h-3.5 w-3.5 text-amber-300" />
                  ชื่อผู้จารึก (แสดงในบทสนทนาเนื้อเรื่อง & โปรไฟล์)
                </label>
                <input
                  id="mc-name-input"
                  type="text"
                  maxLength={24}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-xl border border-amber-400/35 bg-slate-950/90 px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-300"
                />
              </div>

              <button
                type="button"
                onClick={handleSave}
                className="rpg-btn-gold min-h-[42px] w-full cursor-pointer rounded-2xl py-2.5 text-xs leading-relaxed font-black"
              >
                บันทึกโปรไฟล์
              </button>
            </>
          )}

          {sectionTab === 'frames' && (
            <div className="space-y-2">
              {AVATAR_FRAMES.map((frame) => {
                const unlocked = isCosmeticUnlocked(frame.id, unlockCtx);
                const equipped = (state.equippedFrameId ?? 'frame_default') === frame.id;
                return (
                  <div
                    key={frame.id}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 ${
                      equipped
                        ? 'border-amber-300 bg-amber-950/35'
                        : unlocked
                          ? 'border-slate-700 bg-slate-950/80'
                          : 'border-slate-800 bg-slate-950/55 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <McAvatar
                        gender={selectedGender}
                        frameId={frame.id}
                        className="h-11 w-11 shrink-0 rounded-xl"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] leading-relaxed font-black text-white">{frame.nameTh}</p>
                        <p className="text-[9.5px] leading-relaxed text-slate-400">{frame.unlockDescTh}</p>
                      </div>
                    </div>
                    {equipped ? (
                      <span className="shrink-0 rounded-lg bg-amber-400 px-2 py-1 text-[9.5px] font-black text-slate-950">
                        ใช้งานอยู่
                      </span>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => equipAvatarFrame(frame.id)}
                        className="rpg-btn-arcane shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[9.5px] font-black"
                      >
                        สวมใส่
                      </button>
                    ) : (
                      <span className="flex shrink-0 items-center gap-1 text-[9.5px] text-slate-500">
                        <Lock className="h-3 w-3" /> ล็อก
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {sectionTab === 'hall' && (() => {
            const highestStageCode =
              CAMPAIGN_STAGES[state.highestUnlockedStageIndex ?? 0]?.code ?? '1-1';
            const totalRiftStars = Object.values(state.parallelRiftProgress ?? {}).reduce(
              (sum, v) => sum + (v || 0),
              0,
            );
            const hallRecords = [
              {
                label: 'ด่านเนื้อเรื่องไกลสุด',
                value: `ด่าน ${highestStageCode}`,
                sub: `เคลียร์โหมดฝันร้าย ${(state.nightmareClearedStageCodes ?? []).length} ด่าน`,
                color: 'border-amber-400/45 text-amber-200',
              },
              {
                label: 'ดาเมจบอสโลกมังกรสูงสุด',
                value: `${(state.highestDragonDamage ?? 0).toLocaleString()}`,
                sub: `ระดับสูงสุด: Rank ${dragonRank.rank}`,
                color: 'border-rose-400/45 text-rose-200',
              },
              {
                label: 'เขาวงกตดาราจักรลึกสุด',
                value: `ห้อง ${state.labyrinth?.highestRoomClearedThisWeek ?? 0} / 7`,
                sub: 'บันทึกประจำสัปดาห์ปัจจุบัน',
                color: 'border-cyan-400/45 text-cyan-200',
              },
              {
                label: 'ดาวรอยแยกคู่ขนานสูงสุด',
                value: `${totalRiftStars} / 24 ★`,
                sub: 'โหมด Endgame 2 ทีม (8 ชั้น)',
                color: 'border-fuchsia-400/45 text-fuchsia-200',
              },
              {
                label: 'สถิติอัญมณี Match-3 สูงสุด',
                value: `${(state.match3HighScore ?? 0).toLocaleString()} คะแนน`,
                sub: `คอมโบสูงสุด: ${state.highestMatch3Combo ?? 0}x`,
                color: 'border-violet-400/45 text-violet-200',
              },
              {
                label: 'สะสมตัวละคร & คัมภีร์',
                value: `${(state.ownedHeroIds ?? []).length} / ${PLAYABLE_CHARACTERS.length} ตัว`,
                sub: `ความสมบูรณ์คัมภีร์ ${codexCompletionPercent}%`,
                color: 'border-emerald-400/45 text-emerald-200',
              },
            ];
            return (
              <div className="space-y-2">
                <div className="rounded-2xl border border-amber-300/45 bg-gradient-to-r from-amber-950/40 to-indigo-950/40 p-2.5 text-center">
                  <p className="flex items-center justify-center gap-1.5 text-xs leading-relaxed font-black text-amber-200">
                    <Trophy className="h-4 w-4 text-amber-300" />
                    หอเกียรติยศประจำไอดี (UID: {activeAccount?.uid ?? 'GUEST'})
                  </p>
                  <p className="text-[9.5px] leading-relaxed text-slate-300">
                    บันทึกสถิติสูงสุดทุกโหมดของบัญชีนี้
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {hallRecords.map((rec, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl border bg-slate-950/85 p-2.5 ${rec.color}`}
                    >
                      <p className="text-[9.5px] leading-relaxed font-bold text-slate-400">
                        {rec.label}
                      </p>
                      <p className="mt-0.5 font-mono text-xs leading-relaxed font-black">
                        {rec.value}
                      </p>
                      <p className="mt-0.5 text-[8.5px] leading-relaxed text-slate-400">
                        {rec.sub}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {sectionTab === 'titles' && (
            <div className="space-y-2">
              {PROFILE_TITLES.map((title) => {
                const unlocked = isCosmeticUnlocked(title.id, unlockCtx);
                const equipped = (state.equippedTitleId ?? 'title_chronicler') === title.id;
                return (
                  <div
                    key={title.id}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 ${
                      equipped
                        ? 'border-amber-300 bg-amber-950/35'
                        : unlocked
                          ? 'border-slate-700 bg-slate-950/80'
                          : 'border-slate-800 bg-slate-950/55 opacity-70'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] leading-relaxed font-black ${title.badgeClass}`}
                      >
                        <Crown className="h-3 w-3" />
                        {title.nameTh}
                      </span>
                      <p className="mt-1 text-[9.5px] leading-relaxed text-slate-400">{title.unlockDescTh}</p>
                    </div>
                    {equipped ? (
                      <span className="shrink-0 rounded-lg bg-amber-400 px-2 py-1 text-[9.5px] font-black text-slate-950">
                        ใช้งานอยู่
                      </span>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => equipProfileTitle(title.id)}
                        className="rpg-btn-arcane shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[9.5px] font-black"
                      >
                        สวมใส่
                      </button>
                    ) : (
                      <span className="flex shrink-0 items-center gap-1 text-[9.5px] text-slate-500">
                        <Lock className="h-3 w-3" /> ล็อก
                      </span>
                    )}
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
