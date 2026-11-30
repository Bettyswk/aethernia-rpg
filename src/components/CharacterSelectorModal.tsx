import { useState } from 'react';
import { CheckCircle2, Gift, Sparkles, Star, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { STANDARD_5STAR_CHARACTERS } from '../data/characters';
import { soundEngine } from '../utils/soundEngine';
import { HeroPortrait } from './HeroPortrait';

interface CharacterSelectorModalProps {
  open: boolean;
  onClose: () => void;
}

export function CharacterSelectorModal({ open, onClose }: CharacterSelectorModalProps) {
  const { state, claimFree5StarSelector } = useGame();
  const [claimedResult, setClaimedResult] = useState<{
    heroName: string;
    isEidolon: boolean;
    eidolonRank?: number;
  } | null>(null);

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#050811]/92 p-3 backdrop-blur-md">
      <div className="rpg-panel-ornate rpg-bg-stone flex max-h-[90%] w-full max-w-[390px] flex-col overflow-hidden rounded-2xl p-4 shadow-2xl">
        {/* Header */}
        <div className="mb-2.5 flex items-center justify-between border-b border-amber-400/30 pb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-500/20 text-amber-300">
              <Gift className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-black text-amber-200">
                กล่องพันธสัญญาดารา (เลือก 5★ ตู้ถาวรฟรี)
              </h3>
              <p className="text-[10px] text-amber-100/80">
                เลือก 1 ใน 4 วีรชนตู้ถาวรเริ่มต้น (สิทธิ์คงเหลือ:{' '}
                <span className="font-mono font-black text-amber-300">{state.free5StarSelectors}</span>)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setClaimedResult(null);
              onClose();
            }}
            className="cursor-pointer rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Claimed Confirmation Banner */}
        {claimedResult && (
          <div className="mb-2.5 flex items-center gap-2 rounded-xl border border-emerald-400/60 bg-emerald-950/60 p-2.5 text-xs text-emerald-100">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
            <div>
              <p className="font-black text-amber-200">อัญเชิญสำเร็จ!</p>
              <p className="text-[11px]">
                {claimedResult.isEidolon
                  ? `${claimedResult.heroName} อัปขั้นเป็น Eidolon E${claimedResult.eidolonRank} แล้ว!`
                  : `ได้รับตัวละคร 5★ ${claimedResult.heroName} เข้าสู่คลังแล้ว!`}
              </p>
            </div>
          </div>
        )}

        {/* 4 Standard 5★ Starter Characters Grid */}
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto py-1">
          {STANDARD_5STAR_CHARACTERS.map((hero) => {
            const owned = state.ownedHeroIds.includes(hero.id);
            const eidolon = state.heroEidolons[hero.id] ?? 0;
            const canClaim = state.free5StarSelectors > 0;

            return (
              <div
                key={hero.id}
                className="rpg-card-frame-5star flex flex-col justify-between overflow-hidden rounded-xl border border-amber-400/40 bg-slate-950/85 p-2"
              >
                <div>
                  <HeroPortrait
                    heroId={hero.id}
                    variant="banner"
                    className="h-24 w-full rounded-lg border border-amber-300/40"
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-black text-white">{hero.name}</span>
                    <span className="flex items-center gap-0.5 text-[9px] font-black text-amber-300">
                      <Star className="h-2.5 w-2.5 fill-amber-300" />5
                    </span>
                  </div>
                  <p className="truncate text-[9px] text-amber-200/85">
                    {hero.elementLabelTh} · {hero.pathLabelTh}
                  </p>
                  <p className="mt-0.5 text-[9px] font-bold text-fuchsia-300">
                    {owned ? `มีแล้ว (E${eidolon} → E${Math.min(6, eidolon + 1)})` : 'รับตัวละครใหม่!'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canClaim}
                  onClick={() => {
                    const res = claimFree5StarSelector(hero.id);
                    if (res) setClaimedResult(res);
                  }}
                  className="rpg-btn-gold mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-black"
                >
                  <Sparkles className="h-3 w-3" />
                  {canClaim ? 'เลือกตัวละครนี้' : 'ใช้สิทธิ์หมดแล้ว'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
