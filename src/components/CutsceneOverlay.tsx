import { useEffect, useMemo, useState } from 'react';
import { FastForward, Play, Pause, SkipForward, Sparkles } from 'lucide-react';
import { CHARACTER_MAP } from '../data/characters';
import { CUTSCENES, type CutsceneChoice, type CutsceneId } from '../data/cutscenes';
import { soundEngine } from '../utils/soundEngine';

interface CutsceneOverlayProps {
  cutsceneId: CutsceneId | null;
  onFinish: () => void;
}

interface StageActor {
  speakerName: string;
  speakerId?: string;
  enemyImage?: string;
}

function CutscenePortrait({
  actor,
  active,
  side,
}: {
  actor: StageActor;
  active: boolean;
  side: 'left' | 'right';
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = actor.speakerId
    ? `/assets/characters/${actor.speakerId}_cutin.png`
    : actor.enemyImage ?? '';

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const def = actor.speakerId ? CHARACTER_MAP[actor.speakerId] : null;
  const isBossSprite = Boolean(actor.enemyImage && !actor.speakerId);

  return (
    <div
      className={`pointer-events-none flex flex-col items-center justify-end transition-all duration-300 ${
        active
          ? 'z-20 scale-105 opacity-100 brightness-105 drop-shadow-[0_0_24px_rgba(251,191,36,0.5)]'
          : 'z-10 scale-92 opacity-70 brightness-45'
      } ${side === 'left' ? 'items-start' : 'items-end'}`}
    >
      {src && !imgFailed ? (
        <img
          src={src}
          alt={actor.speakerName}
          onError={() => setImgFailed(true)}
          className={
            isBossSprite
              ? 'h-48 w-44 object-contain [image-rendering:pixelated]'
              : 'h-60 w-44 object-contain object-bottom'
          }
        />
      ) : (
        <div
          className="flex h-48 w-32 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-amber-300/70 p-3 shadow-2xl"
          style={{
            background: def
              ? `linear-gradient(155deg, ${def.cssColor}dd 0%, #090d16ee 80%)`
              : 'linear-gradient(155deg, #9f1239dd 0%, #090d16ee 80%)',
          }}
        >
          <Sparkles className="h-8 w-8 text-amber-200" />
          <span className="font-display text-center text-xs font-black text-white">
            {actor.speakerName}
          </span>
        </div>
      )}
    </div>
  );
}

export function CutsceneOverlay({ cutsceneId, onFinish }: CutsceneOverlayProps) {
  const script = cutsceneId ? CUTSCENES[cutsceneId] : null;
  const [lineIndex, setLineIndex] = useState(0);
  const [replyState, setReplyState] = useState<{ speaker: string; text: string } | null>(null);
  const [typedCount, setTypedCount] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);

  // Reset playback whenever a new cutscene starts
  useEffect(() => {
    setLineIndex(0);
    setReplyState(null);
    setTypedCount(0);
    setAutoPlay(false);
    setBgFailed(false);
  }, [cutsceneId]);

  const currentLine = script ? script.lines[lineIndex] : null;
  const fullText = replyState ? replyState.text : currentLine?.text ?? '';
  const activeSpeakerName = replyState ? replyState.speaker : currentLine?.speakerName ?? '';
  const isTyping = typedCount < fullText.length;

  // Typewriter effect
  useEffect(() => {
    if (!script || !fullText) return;
    if (typedCount >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setTypedCount((prev) => Math.min(fullText.length, prev + 2));
    }, 22);
    return () => window.clearTimeout(timer);
  }, [script, fullText, typedCount]);

  // Compute persistent left & right stage actors up to current lineIndex
  const { leftActor, rightActor, activeSide } = useMemo(() => {
    if (!script) return { leftActor: null, rightActor: null, activeSide: 'center' as const };
    let left: StageActor | null = null;
    let right: StageActor | null = null;
    for (let i = 0; i <= lineIndex && i < script.lines.length; i++) {
      const l = script.lines[i];
      if ((l.speakerId || l.enemyImage) && l.side === 'left') {
        left = { speakerName: l.speakerName, speakerId: l.speakerId, enemyImage: l.enemyImage };
      } else if ((l.speakerId || l.enemyImage) && l.side === 'right') {
        right = { speakerName: l.speakerName, speakerId: l.speakerId, enemyImage: l.enemyImage };
      }
    }
    const side = replyState ? 'center' : (script.lines[lineIndex]?.side ?? 'center');
    return { leftActor: left, rightActor: right, activeSide: side };
  }, [script, lineIndex, replyState]);

  const showingChoices =
    !replyState &&
    !isTyping &&
    Boolean(currentLine?.choices && currentLine.choices.length > 0);

  const advance = () => {
    if (!script || !currentLine) return;
    soundEngine.playClick();

    // If still typing, finish typing immediately
    if (isTyping) {
      setTypedCount(fullText.length);
      return;
    }

    // If choices are waiting, user must click a choice
    if (showingChoices) return;

    // Move to next line or finish
    setReplyState(null);
    if (lineIndex + 1 < script.lines.length) {
      setLineIndex((i) => i + 1);
      setTypedCount(0);
    } else {
      onFinish();
    }
  };

  // Auto-play timer when enabled & no choices waiting
  useEffect(() => {
    if (!autoPlay || !script || isTyping || showingChoices) return;
    const timer = window.setTimeout(() => {
      setReplyState(null);
      if (lineIndex + 1 < script.lines.length) {
        setLineIndex((i) => i + 1);
        setTypedCount(0);
      } else {
        onFinish();
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [autoPlay, script, isTyping, showingChoices, lineIndex, onFinish]);

  if (!script || !currentLine) return null;

  const handleSelectChoice = (choice: CutsceneChoice) => {
    soundEngine.playClick();
    if (choice.replyText) {
      setReplyState({
        speaker: choice.replySpeaker ?? 'บรรยาย',
        text: choice.replyText,
      });
      setTypedCount(0);
    } else {
      setReplyState(null);
      if (lineIndex + 1 < script.lines.length) {
        setLineIndex((i) => i + 1);
        setTypedCount(0);
      } else {
        onFinish();
      }
    }
  };

  const isNarrator =
    activeSpeakerName === 'บรรยาย' || activeSpeakerName === 'เสียงกระซิบปริศนา';
  const isBossSpeaker = Boolean(!replyState && currentLine.enemyImage);

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#070a14] text-slate-100 select-none">
      {/* Full-Screen Scene Background + Atmospheric Vignette */}
      {!bgFailed && (
        <img
          src={script.background}
          alt={script.titleTh}
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070a14]/80 via-[#090d16]/35 to-[#060910]/96" />

      {/* Top Bar: Chapter Title + Auto & Skip Controls */}
      <div className="relative z-30 flex items-center justify-between gap-2 px-3 pt-3">
        <div className="arcane-capsule min-w-0 rounded-full px-3 py-1">
          <p
            className="truncate text-[10px] font-bold text-amber-200"
            style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
          >
            ✦ {script.titleTh}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setAutoPlay((v) => !v);
            }}
            className={`flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold backdrop-blur-md transition-all ${
              autoPlay
                ? 'border-amber-300 bg-amber-400/25 text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.35)]'
                : 'border-slate-600/80 bg-slate-950/75 text-slate-300 hover:border-amber-400/50'
            }`}
          >
            {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {autoPlay ? 'อัตโนมัติ: เปิด' : 'เล่นอัตโนมัติ'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onFinish();
            }}
            className="flex cursor-pointer items-center gap-1 rounded-full border border-slate-600/80 bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-slate-200 backdrop-blur-md hover:border-rose-400/60 hover:text-rose-200"
          >
            <SkipForward className="h-3 w-3" />
            ข้ามฉาก
          </button>
        </div>
      </div>

      {/* Middle Character Portrait Stage (Left & Right) */}
      <div className="relative z-20 flex flex-1 items-end justify-between px-2 pb-1">
        <div className="flex w-1/2 justify-start">
          {leftActor && (
            <CutscenePortrait actor={leftActor} active={activeSide === 'left'} side="left" />
          )}
        </div>
        <div className="flex w-1/2 justify-end">
          {rightActor && (
            <CutscenePortrait actor={rightActor} active={activeSide === 'right'} side="right" />
          )}
        </div>
      </div>

      {/* Bottom Interactive Choices & Visual Novel Dialogue Box */}
      <div className="relative z-30 space-y-2 px-3 pb-4">
        {/* Player Choice Buttons */}
        {showingChoices && currentLine.choices && (
          <div className="space-y-1.5">
            {currentLine.choices.map((choice, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectChoice(choice)}
                className="rpg-btn-gold flex w-full cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold shadow-xl"
                style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-950/60 font-mono text-[10px] font-black text-amber-200">
                  {idx === 0 ? 'A' : 'B'}
                </span>
                <span className="leading-snug">{choice.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Dialogue Panel (Tap to finish typing / advance) */}
        <div
          role="button"
          tabIndex={0}
          onClick={advance}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') advance();
          }}
          className="rpg-panel-ornate rpg-bg-stone relative min-h-[146px] cursor-pointer rounded-2xl p-4 shadow-2xl"
        >
          {/* Speaker Nameplate */}
          <div className="mb-2 flex items-center justify-between">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-black tracking-wide ${
                isBossSpeaker
                  ? 'border-rose-400/70 bg-rose-950/85 text-rose-200'
                  : isNarrator
                    ? 'border-violet-400/60 bg-violet-950/80 text-violet-200'
                    : 'border-amber-300/75 bg-amber-950/80 text-amber-200'
              }`}
              style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
            >
              {activeSpeakerName}
            </span>

            <span className="tabular-nums font-mono text-[9px] text-slate-400">
              {lineIndex + 1} / {script.lines.length}
            </span>
          </div>

          {/* Typewriter Dialogue Body */}
          <p
            className="min-h-[68px] text-[13px] leading-relaxed text-amber-50/95"
            style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
          >
            {fullText.slice(0, typedCount)}
            {isTyping && (
              <span className="ml-0.5 inline-block h-3.5 w-1 animate-pulse bg-amber-300 align-middle" />
            )}
          </p>

          {/* Bottom Tap Indicator */}
          {!showingChoices && (
            <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] font-bold text-amber-300/90">
              <span>{isTyping ? 'แตะเพื่อแสดงทั้งหมด' : 'แตะเพื่อดำเนินการต่อ'}</span>
              <FastForward className="h-3 w-3 animate-pulse" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
