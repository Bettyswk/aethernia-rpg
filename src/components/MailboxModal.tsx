import { useState } from 'react';
import {
  Check,
  Coins,
  Gem,
  Mail,
  MailOpen,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { hasMailRewards } from '../data/mailbox';
import { audioEngine } from '../utils/audioEngine';

export function MailboxModal() {
  const {
    state,
    mailboxOpen,
    closeMailbox,
    markMailRead,
    claimMailReward,
    claimAllMailRewards,
    deleteReadMails,
  } = useGame();

  const [selectedMailId, setSelectedMailId] = useState<string | null>(null);

  if (!mailboxOpen) return null;

  const mails = state.mailbox ?? [];
  const activeMail = mails.find((m) => m.id === selectedMailId) ?? mails[0] ?? null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#060910]/94 p-2.5 text-slate-100 backdrop-blur-md">
      <div className="rpg-bg-astral rpg-panel-ornate flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-2 border-amber-300/55 p-3.5 shadow-[0_0_32px_rgba(251,191,36,0.22)]">
        {/* Header */}
        <div className="mb-2.5 flex shrink-0 items-center justify-between border-b border-amber-400/25 pb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-500/20 text-amber-200">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm leading-relaxed font-black text-amber-200">
                กล่องจดหมายดาราจักร (Mailbox)
              </h2>
              <p className="text-[10px] leading-relaxed text-slate-300">
                จดหมายทั้งหมด {mails.length} ฉบับ · กดอ่านเพื่อรับของรางวัล
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playUiTap();
              closeMailbox();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
            aria-label="ปิดกล่องจดหมาย"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body: Mail List + Reader */}
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
          {mails.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center text-slate-400">
              <MailOpen className="h-10 w-10 opacity-45" />
              <p className="mt-2 text-xs leading-relaxed font-bold">ไม่มีจดหมายในกล่องข้อความ</p>
            </div>
          ) : (
            <>
              {/* Mail List */}
              <div className="max-h-44 shrink-0 space-y-1.5 overflow-y-auto pr-0.5">
                {mails.map((m) => {
                  const isSelected = activeMail?.id === m.id;
                  const canClaim = hasMailRewards(m.rewards) && !m.claimed;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playUiTap();
                        setSelectedMailId(m.id);
                        if (!m.read) markMailRead(m.id);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border p-2.5 text-left transition-all ${
                        isSelected
                          ? 'border-amber-300 bg-amber-500/20 shadow'
                          : 'border-slate-800 bg-slate-950/80 hover:border-amber-300/45'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <div className="relative shrink-0">
                          {m.read ? (
                            <MailOpen className="h-4.5 w-4.5 text-slate-400" />
                          ) : (
                            <Mail className="h-4.5 w-4.5 text-amber-300" />
                          )}
                          {(!m.read || canClaim) && (
                            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-rose-500" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] leading-relaxed font-black text-white">
                            {m.titleTh}
                          </p>
                          <p className="truncate text-[9px] leading-relaxed text-slate-400">
                            จาก: {m.senderTh}
                          </p>
                        </div>
                      </div>
                      {canClaim ? (
                        <span className="shrink-0 rounded-full bg-amber-400 px-2 py-0.5 text-[8.5px] font-black text-slate-950">
                          มีรางวัล
                        </span>
                      ) : (
                        <span className="shrink-0 text-[9px] text-emerald-300">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selected Mail Reader */}
              {activeMail && (
                <div className="flex flex-1 flex-col justify-between rounded-2xl border border-amber-400/35 bg-slate-950/85 p-3.5">
                  <div>
                    <h3 className="font-display text-xs leading-relaxed font-black text-amber-200">
                      {activeMail.titleTh}
                    </h3>
                    <p className="text-[9.5px] leading-relaxed text-slate-400">
                      ผู้ส่ง: {activeMail.senderTh}
                    </p>
                    <p className="mt-2.5 text-[11px] leading-relaxed text-slate-200">
                      {activeMail.bodyTh}
                    </p>

                    {/* Attached Rewards */}
                    {hasMailRewards(activeMail.rewards) && (
                      <div className="mt-3 rounded-xl border border-amber-400/25 bg-slate-900/80 p-2.5">
                        <p className="mb-1.5 text-[10px] leading-relaxed font-black text-amber-300">
                          ของรางวัลแนบมากับจดหมาย:
                        </p>
                        <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                          {activeMail.rewards.astralGems ? (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-violet-400/40 bg-violet-950/50 px-2 py-1 text-violet-200">
                              <Gem className="h-3 w-3" />+{activeMail.rewards.astralGems.toLocaleString()} เพชรดารา
                            </span>
                          ) : null}
                          {activeMail.rewards.summonTickets ? (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-400/40 bg-fuchsia-950/50 px-2 py-1 text-fuchsia-200">
                              <Ticket className="h-3 w-3" />+{activeMail.rewards.summonTickets} ตั๋วดาราจักร
                            </span>
                          ) : null}
                          {activeMail.rewards.gold ? (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-950/50 px-2 py-1 text-amber-200">
                              <Coins className="h-3 w-3" />+{activeMail.rewards.gold.toLocaleString()} Gold
                            </span>
                          ) : null}
                          {activeMail.rewards.starlightDust ? (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-950/50 px-2 py-1 text-sky-200">
                              <Sparkles className="h-3 w-3" />+{activeMail.rewards.starlightDust} เศษแสงดารา
                            </span>
                          ) : null}
                          {activeMail.rewards.relicEssence ? (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-950/50 px-2 py-1 text-emerald-200">
                              <Sparkles className="h-3 w-3" />+{activeMail.rewards.relicEssence} ผงผลึก
                            </span>
                          ) : null}
                        </div>
                      </div>
                    )}
                  </div>

                  {hasMailRewards(activeMail.rewards) && (
                    <button
                      type="button"
                      disabled={activeMail.claimed}
                      onClick={() => claimMailReward(activeMail.id)}
                      className={`mt-3 min-h-[40px] w-full rounded-xl text-xs leading-relaxed font-black ${
                        activeMail.claimed
                          ? 'cursor-not-allowed border border-emerald-500/35 bg-emerald-950/35 text-emerald-300'
                          : 'rpg-btn-gold cursor-pointer active:scale-95'
                      }`}
                    >
                      {activeMail.claimed ? 'รับรางวัลฉบับนี้แล้ว' : 'รับรางวัลฉบับนี้'}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions: Claim All & Delete Read */}
        <div className="mt-2.5 grid shrink-0 grid-cols-2 gap-2 border-t border-amber-400/20 pt-2.5">
          <button
            type="button"
            onClick={deleteReadMails}
            className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2 text-[10.5px] leading-relaxed font-bold text-slate-300 hover:border-rose-400 hover:text-rose-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
            ลบจดหมายที่อ่านแล้ว
          </button>
          <button
            type="button"
            onClick={claimAllMailRewards}
            className="rpg-btn-gold flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-xl px-2 text-[10.5px] leading-relaxed font-black active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" />
            รับทั้งหมด (Claim All)
          </button>
        </div>
      </div>
    </div>
  );
}
