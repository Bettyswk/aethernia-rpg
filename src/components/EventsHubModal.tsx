import { useState, useSyncExternalStore } from 'react';
import {
  CalendarCheck,
  Check,
  CheckCircle2,
  Gem,
  Gift,
  KeyRound,
  Lock,
  Play,
  Sparkles,
  Sword,
  Trophy,
  X,
} from 'lucide-react';
import { useGame, type EventsHubTab } from '../context/GameContext';
import { LIMITED_5STAR_CHARACTERS, PLAYABLE_CHARACTERS } from '../data/characters';
import { CONQUEROR_PATH_MILESTONES } from '../data/conquerorPath';
import { formatRedeemRewardSummary, REDEEM_CODES } from '../data/redeemCodes';
import { SIGNATURE_WEAPONS_5STAR } from '../data/weapons';
import { CHECK_IN_7_DAYS } from '../game/progressionCalculator';
import { performanceSettings } from '../utils/performanceSettings';
import { soundEngine } from '../utils/soundEngine';
import { HeroPortrait } from './HeroPortrait';

export function EventsHubModal() {
  const {
    state,
    eventsHubOpen,
    eventsHubTab,
    closeEventsHub,
    setEventsHubTab,
    setStarterSelectorOpen,
    canClaimCheckInToday,
    nextCheckInDay,
    claimCheckInDay,
    claimConquerorMilestone,
    conquerorClaimableCount,
    startHeroTrial,
    redeemGiftCode,
  } = useGame();

  const perf = useSyncExternalStore(performanceSettings.subscribe, performanceSettings.getSnapshot);
  const isLowGfx = perf.graphicsQuality === 'low';

  const [day7HeroId, setDay7HeroId] = useState<string>(PLAYABLE_CHARACTERS[0].id);
  const [codeInput, setCodeInput] = useState('');
  const [redeemFeedback, setRedeemFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [claimedPopup, setClaimedPopup] = useState<{ title: string; summary: string } | null>(null);

  if (!eventsHubOpen) return null;

  const unclaimedTrialsCount = LIMITED_5STAR_CHARACTERS.filter(
    (h) => !state.claimedTrials.includes(h.id),
  ).length;

  const tabs: {
    id: EventsHubTab;
    label: string;
    icon: typeof Gift;
    badgeCount: number;
  }[] = [
    {
      id: 'gift',
      label: 'ของขวัญผู้จารึก',
      icon: Gift,
      badgeCount: state.free5StarSelectors > 0 ? state.free5StarSelectors : 0,
    },
    {
      id: 'checkin',
      label: '7 วันใต้แสงดารา',
      icon: CalendarCheck,
      badgeCount: canClaimCheckInToday ? 1 : 0,
    },
    {
      id: 'conqueror',
      label: 'เส้นทางผู้พิชิต',
      icon: Trophy,
      badgeCount: conquerorClaimableCount,
    },
    {
      id: 'trial',
      label: 'เวทีประลองดารา',
      icon: Sword,
      badgeCount: unclaimedTrialsCount,
    },
    {
      id: 'redeem',
      label: 'จารึกรหัสลับ',
      icon: KeyRound,
      badgeCount: 0,
    },
  ];

  const overlayClass = isLowGfx
    ? 'bg-slate-950/92'
    : 'bg-slate-950/80 backdrop-blur-sm';

  const modalShellClass = isLowGfx
    ? 'border border-amber-300/60 bg-[#090e1c]'
    : 'border border-amber-300/60 bg-gradient-to-b from-[#0d152b]/98 to-[#070b15]/98 shadow-[0_0_40px_rgba(251,191,36,0.2)] backdrop-blur-xl';

  const handleRedeemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = codeInput.trim().toUpperCase();
    const matched = REDEEM_CODES.find((c) => c.code === trimmed);
    const res = redeemGiftCode(codeInput);
    setRedeemFeedback(res);
    if (res.ok) {
      setCodeInput('');
      setClaimedPopup({
        title: matched ? `แลกรหัส ${matched.code} สำเร็จ!` : 'แลกรหัสลับสำเร็จ!',
        summary: matched ? formatRedeemRewardSummary(matched) : res.message,
      });
    }
  };

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center p-2.5 text-slate-100 ${overlayClass}`}
    >
      <div
        className={`flex max-h-[88dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-3xl ${modalShellClass}`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-amber-300/25 bg-slate-950/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300/60 bg-gradient-to-br from-amber-500/30 to-amber-600/15 text-amber-300">
              <Gift className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                ศูนย์รวมกิจกรรมดาราจักร
              </h2>
              <p className="text-[10px] leading-snug text-slate-300">
                รวมรางวัลต้อนรับ ภารกิจพิชิตด่าน ทดลอง 5★ และรหัสลับ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              closeEventsHub();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/90 text-slate-300 hover:border-amber-300/60 hover:text-white"
            aria-label="ปิดหน้าต่างกิจกรรม"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable 5-Tab Pill Strip */}
        <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-amber-400/20 bg-slate-950/75 px-3 py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = eventsHubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setEventsHubTab(tab.id);
                }}
                className={`relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] leading-relaxed font-bold transition-all ${
                  active
                    ? 'border-amber-300 bg-gradient-to-r from-amber-500/30 to-amber-400/20 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                    : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-amber-400/40 hover:text-white'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-amber-300' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badgeCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[9px] font-black text-white">
                    {tab.badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5 leading-relaxed">
          {/* ============================================================== */}
          {/* TAB 1: ของขวัญผู้จารึก (Free 5★ Standard Selector)             */}
          {/* ============================================================== */}
          {eventsHubTab === 'gift' && (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-2xl border border-amber-300/50 bg-gradient-to-br from-amber-950/60 via-[#101830] to-slate-950 p-4 text-center shadow-lg">
                <Sparkles className="mx-auto h-9 w-9 text-amber-300" />
                <h3 className="font-display mt-2 text-base leading-relaxed font-black text-amber-200">
                  กล่องอัญเชิญต้อนรับผู้จารึกใหม่ (5★ ฟรี)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  เลือกรับตัวละคร 5★ ตู้ถาวรระดับตำนาน 1 ตัวฟรีทันที (ออเรเลีย, โอไรออน, กัสตัส หรือ ลิลิธ)
                  เพื่อเริ่มต้นการเดินทางในโลกเอเธอร์เนีย
                </p>

                <div className="mt-4 flex items-center justify-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${
                      state.free5StarSelectors > 0
                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-700 bg-slate-900/80 text-slate-400'
                    }`}
                  >
                    สถานะกล่องคงเหลือ: {state.free5StarSelectors} กล่อง
                  </span>
                </div>

                <button
                  type="button"
                  disabled={state.free5StarSelectors <= 0}
                  onClick={() => {
                    soundEngine.playClick();
                    closeEventsHub();
                    setStarterSelectorOpen(true);
                  }}
                  className={`mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black ${
                    state.free5StarSelectors > 0
                      ? 'rpg-btn-gold cursor-pointer'
                      : 'cursor-not-allowed border border-slate-800 bg-slate-900/70 text-slate-500'
                  }`}
                >
                  <Gift className="h-4 w-4" />
                  {state.free5StarSelectors > 0
                    ? 'เปิดหน้าต่างเลือกตัวละคร 5★ ฟรีทันที'
                    : 'รับของขวัญต้อนรับผู้จารึกครบแล้ว'}
                </button>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: 7 วันใต้แสงดารา (7-Day Check-In)                         */}
          {/* ============================================================== */}
          {eventsHubTab === 'checkin' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-amber-300/30 bg-slate-950/70 px-3 py-2 text-xs leading-relaxed text-slate-200">
                ล็อกอินสะสมครบ 7 วันเพื่อรับเพชรดารา ตั๋วอัญเชิญ อุปกรณ์ระดับตำนาน และ{' '}
                <span className="font-bold text-amber-300">กล่องเลือกตัวละคร 5★ ฟรีในวันที่ 7!</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {CHECK_IN_7_DAYS.map((entry) => {
                  const claimed = state.checkIn.claimedDays.includes(entry.day);
                  const isNext = nextCheckInDay === entry.day && canClaimCheckInToday;
                  return (
                    <div
                      key={entry.day}
                      className={`rounded-2xl border p-2.5 transition-all ${
                        entry.day === 7 ? 'col-span-2' : ''
                      } ${
                        claimed
                          ? 'border-emerald-500/45 bg-emerald-950/30'
                          : isNext
                            ? 'border-amber-300 bg-amber-950/45 shadow-[0_0_16px_rgba(251,191,36,0.28)]'
                            : 'border-slate-800 bg-slate-950/75'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-md bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] font-black text-amber-300">
                          วันที่ {entry.day}
                        </span>
                        {claimed && (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" /> รับแล้ว
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed font-black text-white">
                        {entry.titleTh}
                      </p>
                      <p className="text-[10.5px] leading-relaxed text-amber-200/90">
                        {entry.descTh}
                      </p>

                      {entry.day === 7 && isNext && (
                        <div className="mt-2">
                          <p className="mb-1 text-[10px] font-bold text-amber-200">
                            เลือกตัวละคร 5★ ที่ต้องการรับ:
                          </p>
                          <div className="grid grid-cols-4 gap-1">
                            {PLAYABLE_CHARACTERS.slice(0, 8).map((c) => (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => setDay7HeroId(c.id)}
                                className={`cursor-pointer rounded-lg border px-1 py-1 text-[9.5px] font-bold ${
                                  day7HeroId === c.id
                                    ? 'border-amber-300 bg-amber-500/30 text-amber-100'
                                    : 'border-slate-800 bg-slate-900/80 text-slate-300'
                                }`}
                              >
                                {c.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {isNext && (
                        <button
                          type="button"
                          onClick={() =>
                            claimCheckInDay(entry.day, entry.day === 7 ? day7HeroId : undefined)
                          }
                          className="rpg-btn-gold mt-2 min-h-[38px] w-full cursor-pointer rounded-xl py-1.5 text-xs font-black"
                        >
                          กดรับรางวัลวันที่ {entry.day}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: เส้นทางผู้พิชิต (Conqueror Path 1-2 .. 4-5)               */}
          {/* ============================================================== */}
          {eventsHubTab === 'conqueror' && (
            <div className="space-y-2.5">
              {claimedPopup && (
                <div className="rounded-xl border border-emerald-400/60 bg-emerald-950/60 p-2.5 text-xs leading-relaxed text-emerald-100">
                  <p className="font-black text-emerald-300">✦ {claimedPopup.title}</p>
                  <p>{claimedPopup.summary}</p>
                </div>
              )}

              {CONQUEROR_PATH_MILESTONES.map((m) => {
                const cleared = state.clearedStageCodes.includes(m.stageCode);
                const claimed = state.claimedConquerorSteps.includes(m.stageCode);
                const canClaim = cleared && !claimed;

                return (
                  <div
                    key={m.stageCode}
                    className={`rounded-2xl border p-3 ${
                      claimed
                        ? 'border-emerald-500/40 bg-emerald-950/20 opacity-80'
                        : canClaim
                          ? 'border-amber-300 bg-amber-950/40 shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                          : 'border-slate-800 bg-slate-950/75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-black text-amber-300">
                            ด่าน {m.stageCode}
                          </span>
                          <h4 className="truncate text-xs leading-relaxed font-black text-white">
                            {m.titleTh}
                          </h4>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-amber-200/90">
                          {m.rewardSummaryTh}
                        </p>
                      </div>

                      {claimed ? (
                        <span className="flex shrink-0 items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-300">
                          <Check className="h-3.5 w-3.5" /> รับแล้ว
                        </span>
                      ) : canClaim ? (
                        <button
                          type="button"
                          onClick={() => {
                            const res = claimConquerorMilestone(m.stageCode);
                            if (res) setClaimedPopup(res);
                          }}
                          className="rpg-btn-gold min-h-[38px] shrink-0 cursor-pointer rounded-xl px-3 text-[11px] font-black"
                        >
                          รับรางวัล
                        </button>
                      ) : (
                        <span className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-[10px] font-bold text-slate-400">
                          <Lock className="h-3 w-3" /> ยังไม่ผ่าน
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 4: เวทีประลองดารา (8 Limited 5★ Hero Trials -> +100 Gems)  */}
          {/* ============================================================== */}
          {eventsHubTab === 'trial' && (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-amber-300/35 bg-slate-950/75 px-3 py-2 text-xs leading-relaxed text-slate-200">
                ทดลองเล่นตัวละคร 5★ พิเศษทั้ง 8 ตัวที่{' '}
                <span className="font-bold text-amber-300">Lv.80 + อาวุธประจำตัว R1</span> พร้อมปล่อยอัลติเมท 2D
                Cut-in! เคลียร์ครั้งแรกตัวละ{' '}
                <span className="font-black text-violet-300">+100 เพชรดารา</span> (สูงสุด 800 เพชร)
              </div>

              <div className="grid grid-cols-1 gap-2">
                {LIMITED_5STAR_CHARACTERS.map((hero) => {
                  const sigWeapon = SIGNATURE_WEAPONS_5STAR.find(
                    (w) => w.signatureCharacterId === hero.id,
                  );
                  const cleared = state.claimedTrials.includes(hero.id);

                  return (
                    <div
                      key={hero.id}
                      className={`flex items-center gap-2.5 rounded-2xl border p-2.5 ${
                        cleared
                          ? 'border-emerald-500/35 bg-emerald-950/20'
                          : 'border-amber-300/35 bg-slate-950/80'
                      }`}
                    >
                      <HeroPortrait
                        heroId={hero.id}
                        variant="avatar"
                        className="h-12 w-12 shrink-0 rounded-xl border border-amber-300/60"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs leading-relaxed font-black text-white">
                            {hero.name}
                          </p>
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                            {hero.elementLabelTh}
                          </span>
                        </div>
                        <p className="truncate text-[10px] leading-snug text-cyan-200/90">
                          อาวุธประจำตัว: {sigWeapon?.name ?? 'อาวุธ 5★'} (Lv.80 · R1)
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10px] font-bold">
                          {cleared ? (
                            <span className="flex items-center gap-1 text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" /> รับรางวัล +100 เพชรดาราแล้ว
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-violet-300">
                              <Gem className="h-3 w-3" /> รางวัลครั้งแรก: +100 เพชรดารา
                            </span>
                          )}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => startHeroTrial(hero.id)}
                        className={`flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1 rounded-xl px-3 text-[11px] font-black ${
                          cleared ? 'rpg-btn-arcane' : 'rpg-btn-gold'
                        }`}
                      >
                        <Play className="h-3.5 w-3.5" />
                        ทดลองเล่น
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 5: จารึกรหัสลับ (Redeem Gift Codes per-UID)                 */}
          {/* ============================================================== */}
          {eventsHubTab === 'redeem' && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-amber-300/40 bg-slate-950/80 p-3.5">
                <h3 className="font-display flex items-center gap-1.5 text-sm leading-relaxed font-black text-amber-200">
                  <KeyRound className="h-4 w-4 text-amber-300" />
                  จารึกรหัสลับ (Redeem Gift Code)
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  กรอกโค้ดของขวัญเพื่อรับเพชรดารา ตั๋วอัญเชิญ และทรัพยากรฟรี (ใช้ได้ 1 ครั้งต่อ 1 รหัสต่อไอดี
                  รองรับทั้งตัวพิมพ์เล็กและใหญ่)
                </p>

                <form onSubmit={handleRedeemSubmit} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="กรอกรหัส เช่น AETHER5000"
                    className="min-h-[44px] flex-1 rounded-xl border border-amber-300/40 bg-slate-900/90 px-3 text-xs font-bold tracking-wider text-amber-100 uppercase placeholder:text-slate-500 focus:border-amber-300 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rpg-btn-gold min-h-[44px] shrink-0 cursor-pointer rounded-xl px-4 text-xs font-black"
                  >
                    ยืนยันรหัส
                  </button>
                </form>

                {redeemFeedback && (
                  <div
                    className={`mt-2.5 rounded-xl border px-3 py-2 text-xs leading-relaxed font-bold ${
                      redeemFeedback.ok
                        ? 'border-emerald-400/60 bg-emerald-950/60 text-emerald-200'
                        : 'border-rose-400/60 bg-rose-950/60 text-rose-200'
                    }`}
                  >
                    {redeemFeedback.message}
                  </div>
                )}
              </div>

              {/* Active Gift Code Hints / Redeemed Status */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-3">
                <p className="text-[11px] font-bold text-amber-300">
                  รายการรหัสลับที่แลกแล้วในไอดีนี้ ({state.redeemedCodes.length}/{REDEEM_CODES.length})
                </p>
                <div className="mt-2 space-y-1.5">
                  {REDEEM_CODES.map((c) => {
                    const used = state.redeemedCodes.includes(c.code);
                    return (
                      <div
                        key={c.code}
                        className={`flex items-center justify-between rounded-xl border px-2.5 py-2 text-[11px] ${
                          used
                            ? 'border-emerald-500/35 bg-emerald-950/25 text-emerald-200'
                            : 'border-slate-800 bg-slate-900/75 text-slate-300'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-mono font-black text-amber-200">{c.code}</p>
                          <p className="truncate text-[10px] leading-snug text-slate-400">
                            {formatRedeemRewardSummary(c)}
                          </p>
                        </div>
                        {used ? (
                          <span className="flex shrink-0 items-center gap-1 text-[10px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" /> แลกแล้ว
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setCodeInput(c.code)}
                            className="shrink-0 cursor-pointer rounded-lg border border-amber-400/40 bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-200 hover:bg-amber-500/25"
                          >
                            ใส่รหัส
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
