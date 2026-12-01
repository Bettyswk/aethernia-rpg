import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, SkipForward, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CHARACTER_MAP } from '../data/characters';
import type { CutsceneId } from '../data/cutscenes';
import { STORY_DIALOGUES, type StoryDialogueLine } from '../data/storyDialogues';
import { audioEngine } from '../utils/audioEngine';
import { McAvatar } from './McAvatar';

interface StoryDialogueModalProps {
  cutsceneId: CutsceneId | null;
  onFinish: () => void;
}

interface StageSpeaker {
  role: StoryDialogueLine['speakerRole'];
  name: string;
  heroId?: string;
  bossImage?: string;
}

function DialoguePortrait({
  speaker,
  active,
  mcGender,
}: {
  speaker: StageSpeaker;
  active: boolean;
  mcGender: 'male' | 'female';
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const src =
    speaker.role === 'hero' && speaker.heroId
      ? `./assets/characters/${speaker.heroId}_cutin.png`
      : speaker.role === 'boss' && speaker.bossImage
        ? `.${speaker.bossImage}`
        : '';

  useEffect(() => {
    setImgFailed(false);
  }, [src, speaker.role, mcGender]);

  const heroDef = speaker.heroId ? CHARACTER_MAP[speaker.heroId] : null;

  return (
    <div
      className={`pointer-events-none flex flex-col items-center justify-end transition-all duration-300 ${
        active
          ? 'z-20 scale-105 opacity-100 brightness-105 drop-shadow-[0_0_24px_rgba(251,191,36,0.55)]'
          : 'z-10 scale-92 opacity-65 brightness-45'
      }`}
    >
      {speaker.role === 'mc' ? (
        <div className="relative overflow-hidden rounded-2xl border-2 border-amber-300/85 bg-slate-950/75 p-1 shadow-[0_0_24px_rgba(251,191,36,0.45)]">
          <McAvatar gender={mcGender} className="h-44 w-36 rounded-xl" />
          <span className="absolute right-2 bottom-2 rounded-full bg-slate-950/90 px-2 py-0.5 text-[9px] font-black text-amber-200">
            {mcGender === 'female' ? 'MC หญิง' : 'MC ชาย'}
          </span>
        </div>
      ) : src && !imgFailed ? (
        <img
          src={src}
          alt={speaker.name}
          onError={() => setImgFailed(true)}
          className={
            speaker.role === 'boss'
              ? 'h-48 w-44 object-contain drop-shadow-[0_0_20px_rgba(244,63,94,0.45)]'
              : 'h-52 w-40 rounded-2xl border border-amber-300/60 object-cover object-top shadow-2xl'
          }
        />
      ) : (
        <div
          className="flex h-44 w-34 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-amber-300/75 p-3 shadow-2xl"
          style={{
            background: heroDef
              ? `linear-gradient(155deg, ${heroDef.cssColor}dd 0%, #090d16ee 80%)`
              : 'linear-gradient(155deg, #9f1239dd 0%, #090d16ee 80%)',
          }}
        >
          <Sparkles className="h-8 w-8 text-amber-200" />
          <span className="font-display text-center text-xs leading-relaxed font-black text-white">
            {speaker.name}
          </span>
        </div>
      )}
    </div>
  );
}

export function StoryDialogueModal({ cutsceneId, onFinish }: StoryDialogueModalProps) {
  const { state, activeAccount } = useGame();
  const script = cutsceneId ? STORY_DIALOGUES[cutsceneId] : null;

  const [lineIndex, setLineIndex] = useState(0);
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    setLineIndex(0);
    setTypedCount(0);
  }, [cutsceneId]);

  const currentLine = script ? script.lines[lineIndex] : null;
  const fullText = currentLine?.text ?? '';
  const isTyping = typedCount < fullText.length;

  useEffect(() => {
    if (!script || !fullText) return;
    if (typedCount >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setTypedCount((prev) => Math.min(fullText.length, prev + 2));
    }, 20);
    return () => window.clearTimeout(timer);
  }, [script, fullText, typedCount]);

  const mcDisplayName =
    state.mcName || activeAccount?.displayName || 'ผู้จารึกแห่งเอเธอร์เนีย';

  const { leftSpeaker, rightSpeaker, activeSide } = useMemo(() => {
    if (!script) {
      return { leftSpeaker: null, rightSpeaker: null, activeSide: 'center' as const };
    }
    let left: StageSpeaker | null = null;
    let right: StageSpeaker | null = null;
    for (let i = 0; i <= lineIndex && i < script.lines.length; i++) {
      const l = script.lines[i];
      if (l.speakerRole === 'narrator') continue;
      const sp: StageSpeaker = {
        role: l.speakerRole,
        name: l.speakerRole === 'mc' ? mcDisplayName : l.speakerName,
        heroId: l.heroId,
        bossImage: l.bossImage,
      };
      if (l.side === 'left') left = sp;
      else if (l.side === 'right') right = sp;
    }
    return {
      leftSpeaker: left,
      rightSpeaker: right,
      activeSide: script.lines[lineIndex]?.side ?? 'center',
    };
  }, [script, lineIndex, mcDisplayName]);

  if (!script || !currentLine) return null;

  const speakerLabel =
    currentLine.speakerRole === 'mc' ? mcDisplayName : currentLine.speakerName;

  const handleAdvance = () => {
    audioEngine.playUiTap();
    if (isTyping) {
      setTypedCount(fullText.length);
      return;
    }
    if (lineIndex + 1 < script.lines.length) {
      setLineIndex((idx) => idx + 1);
      setTypedCount(0);
    } else {
      onFinish();
    }
  };

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#060910] text-slate-100 select-none"
      onClick={handleAdvance}
    >
      {/* Chapter Scenic Background */}
      <img
        src={`.${script.background}`}
        alt={script.titleTh}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060910]/80 via-[#060910]/35 to-[#060910]/96" />

      {/* Top Bar: Story Title & [ข้าม (Skip)] Button */}
      <div
        className="relative z-30 flex items-start justify-between gap-2 px-3.5"
        style={{ paddingTop: 'max(0.85rem, env(safe-area-inset-top))' }}
      >
        <div className="rounded-2xl border border-amber-300/40 bg-slate-950/80 px-3 py-1.5 backdrop-blur-md">
          <p className="font-display text-xs leading-relaxed font-black text-amber-200">
            {script.titleTh}
          </p>
          <p className="text-[10px] leading-relaxed text-slate-300">{script.subtitleTh}</p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            audioEngine.playUiTap();
            onFinish();
          }}
          className="flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-full border border-amber-300/60 bg-slate-950/85 px-3 py-1 text-[11px] leading-relaxed font-black text-amber-200 shadow-lg transition-all hover:bg-amber-500/20 active:scale-95"
        >
          <SkipForward className="h-3.5 w-3.5" />
          ข้าม (Skip)
        </button>
      </div>

      {/* Center Stage: Left (MC/Ally) & Right (Boss/Hero) Portraits */}
      <div className="relative z-20 flex flex-1 items-end justify-between px-4 pb-3">
        <div className="flex w-[48%] justify-start">
          {leftSpeaker && (
            <DialoguePortrait
              speaker={leftSpeaker}
              active={activeSide === 'left'}
              mcGender={state.mcGender}
            />
          )}
        </div>
        <div className="flex w-[48%] justify-end">
          {rightSpeaker && (
            <DialoguePortrait
              speaker={rightSpeaker}
              active={activeSide === 'right'}
              mcGender={state.mcGender}
            />
          )}
        </div>
      </div>

      {/* Bottom Translucent Gold-Bordered Dialogue Box */}
      <div
        className="relative z-30 px-3.5"
        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
        <div className="arcane-glass rounded-3xl border-2 border-amber-300/65 bg-[#090d16]/90 p-4 shadow-[0_0_32px_rgba(0,0,0,0.8)]">
          {/* Speaker Nameplate */}
          <div className="mb-2 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs leading-relaxed font-black ${
                currentLine.speakerRole === 'boss'
                  ? 'border-rose-400/70 bg-rose-950/85 text-rose-200'
                  : currentLine.speakerRole === 'mc'
                    ? 'border-amber-300/80 bg-amber-500/25 text-amber-100'
                    : 'border-sky-300/60 bg-sky-950/80 text-sky-200'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {speakerLabel}
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              {lineIndex + 1} / {script.lines.length}
            </span>
          </div>

          {/* Typewriter Thai Text with leading-relaxed */}
          <p className="min-h-[76px] text-xs leading-relaxed font-medium text-slate-100">
            {fullText.slice(0, typedCount)}
            {isTyping && (
              <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-amber-300 align-middle" />
            )}
          </p>

          {/* Tap to Continue Hint */}
          <div className="mt-2 flex items-center justify-end gap-1 text-[10px] leading-relaxed font-bold text-amber-300/90">
            <span>{isTyping ? 'แตะเพื่อแสดงข้อความทั้งหมด' : lineIndex + 1 < script.lines.length ? 'แตะเพื่อไปต่อ' : 'แตะเพื่อเข้าสู่การต่อสู้'}</span>
            <ChevronRight className="h-3.5 w-3.5 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
