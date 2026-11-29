import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Crown, Film, FlaskConical, Gem, Play, Search, Shield, Sparkles, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  CODEX_12_STATS,
  CODEX_CATEGORIES,
  CODEX_ELEMENTS,
  CODEX_ENERGY_TABLE,
  CODEX_FACTIONS_LORE,
  CODEX_PATHS,
  ELEMENT_TH_NAME,
  simulateCodexReaction,
  type CodexCategoryId,
  type CodexElementKey,
} from '../data/codex';
import { CUTSCENE_ARCHIVE_ORDER, CUTSCENES } from '../data/cutscenes';
import { CHAPTER_BOSSES, CHAPTER_ENEMIES, type EnemyDefinition } from '../data/enemies';
import { EQUIPMENT_SETS } from '../data/equipment';
import { EIDOLON_TRACK } from '../data/gacha';
import { FantasyIcon } from './FantasyIcon';

export function CodexModal() {
  const {
    state,
    codexOpen,
    codexCategory,
    unclaimedCodexCount,
    openCodex,
    closeCodex,
    claimCodexEntryReward,
    playCutscene,
  } = useGame();

  const [query, setQuery] = useState('');
  const [showStoryArchive, setShowStoryArchive] = useState(false);
  const [simEl1, setSimEl1] = useState<CodexElementKey>('fire');
  const [simEl2, setSimEl2] = useState<CodexElementKey>('lightning');

  const allBestiaryEnemies: EnemyDefinition[] = useMemo(() => {
    const list: EnemyDefinition[] = [];
    ([1, 2, 3, 4] as const).forEach((ch) => {
      list.push(CHAPTER_BOSSES[ch], ...CHAPTER_ENEMIES[ch]);
    });
    return list;
  }, []);

  if (!codexOpen) return null;

  const q = query.trim().toLowerCase();
  const reactionPreview = simulateCodexReaction(simEl1, simEl2);

  // Live Cross-Category Search Results
  const searchResults = q
    ? [
        ...CODEX_PATHS.filter(
          (p) => p.nameTh.toLowerCase().includes(q) || p.enName.toLowerCase().includes(q) || p.roleTh.toLowerCase().includes(q),
        ).map((p) => ({
          id: `path_${p.enName}`,
          badge: '7 วิถี',
          title: `${p.nameTh} (Aggro ${p.aggro})`,
          body: `${p.roleTh} · ${p.aiLogicTh}`,
          targetCat: 'paths' as CodexCategoryId,
        })),
        ...CODEX_12_STATS.filter(
          (s) => s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q),
        ).map((s) => ({
          id: `stat_${s.name}`,
          badge: 'ค่าสถานะ',
          title: s.name,
          body: s.desc,
          targetCat: 'stats' as CodexCategoryId,
        })),
        ...CODEX_ENERGY_TABLE.filter(
          (e) => e.action.toLowerCase().includes(q) || e.gain.toLowerCase().includes(q) || e.note.toLowerCase().includes(q),
        ).map((e) => ({
          id: `en_${e.action}`,
          badge: 'พลังงาน',
          title: `${e.action}: ${e.gain}`,
          body: e.note,
          targetCat: 'combat' as CodexCategoryId,
        })),
        ...allBestiaryEnemies
          .filter(
            (m) =>
              m.nameTh.toLowerCase().includes(q) ||
              (m.bossSummaryTh ?? '').toLowerCase().includes(q) ||
              m.weaknesses.some((w) => ELEMENT_TH_NAME[w].toLowerCase().includes(q)),
          )
          .map((m) => ({
            id: `mob_${m.id}`,
            badge: m.isBoss ? `บอสบท ${m.chapter}` : `อสูรบท ${m.chapter}`,
            title: `${m.nameTh} (เกราะขาว ${m.toughness})`,
            body: `จุดอ่อน: ${m.weaknesses.map((w) => ELEMENT_TH_NAME[w]).join(', ')}${m.bossSummaryTh ? ` · ${m.bossSummaryTh}` : ''}`,
            targetCat: 'world' as CodexCategoryId,
          })),
        ...EIDOLON_TRACK.filter(
          (e) => e.nameTh.toLowerCase().includes(q) || e.description.toLowerCase().includes(q),
        ).map((e) => ({
          id: `eid_${e.rank}`,
          badge: 'Eidolon',
          title: e.nameTh,
          body: e.description,
          targetCat: 'gacha' as CodexCategoryId,
        })),
      ]
    : [];

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#070a12]/96 p-2.5 text-slate-100 backdrop-blur-md">
      {/* Ancient Grimoire Outer Book Frame with Parchment Texture */}
      <div className="rpg-bg-grimoire rpg-panel-ornate flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl p-3.5 shadow-[0_0_32px_rgba(251,191,36,0.2)]">
        {/* Ornate Grimoire Header */}
        <div className="mb-2 flex items-center justify-between border-b border-amber-400/30 pb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-500/20 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.3)]">
              <FantasyIcon
                src="/assets/ui/icon_grimoire_codex.png"
                alt="Codex"
                className="h-5 w-5"
                fallback={<BookOpen className="h-4 w-4" />}
              />
            </div>
            <div>
              <h2 className="font-display text-sm font-black tracking-wider text-amber-200">
                คัมภีร์ไร้หน้า · THE CODEX
              </h2>
              <p className="text-[9px] text-amber-100/70">บันทึกโบราณแห่งเอเธอร์เนีย (+10 Gems ต่อบันทึกใหม่)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCodex}
            className="cursor-pointer rounded-lg border border-amber-400/30 bg-slate-900/90 p-1.5 text-amber-200 hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

      {/* Search Input */}
      <div className="relative mb-2 shrink-0">
        <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาคำศัพท์, กลไก, วิถี, มอนสเตอร์, บอส..."
          className="w-full rounded-xl border border-slate-700 bg-slate-900 py-1.5 pr-8 pl-8 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute top-1.5 right-2 cursor-pointer text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* 6 Category Tabs + Story Archive Button */}
      {!q && (
        <div className="mb-2 shrink-0 space-y-1.5">
          <div className="grid grid-cols-3 gap-1">
            {CODEX_CATEGORIES.map((cat) => {
              const active = !showStoryArchive && codexCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setShowStoryArchive(false);
                    openCodex(cat.id);
                  }}
                  className={`relative cursor-pointer rounded-lg border py-1.5 text-[10px] font-bold transition-colors ${
                    active
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat.shortLabelTh}
                  {cat.id === 'world' && unclaimedCodexCount > 0 && (
                    <span className="ml-1 rounded-full bg-rose-500 px-1 font-mono text-[8px] text-white">
                      {unclaimedCodexCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowStoryArchive((v) => !v)}
            className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-1.5 text-[10px] font-black transition-all ${
              showStoryArchive
                ? 'border-amber-300 bg-amber-500/25 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.25)]'
                : 'border-amber-400/35 bg-slate-950/75 text-amber-200 hover:border-amber-300/70'
            }`}
          >
            <Film className="h-3.5 w-3.5 text-amber-300" />
            บันทึกความทรงจำ (Story Archive) · คัตซีนเนื้อเรื่อง ({CUTSCENE_ARCHIVE_ORDER.length} ฉาก)
          </button>
        </div>
      )}

      {/* Scrollable Content Body */}
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-0.5 text-xs">
        {!q && showStoryArchive ? (
          /* Story Archive Replay Panel */
          <div className="space-y-2">
            <div className="rounded-xl border border-amber-400/35 bg-slate-950/75 p-2.5">
              <h3
                className="text-xs font-black text-amber-200"
                style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
              >
                หอจดหมายเหตุบันทึกความทรงจำ (Story Archive)
              </h3>
              <p className="mt-0.5 text-[10px] text-slate-300">
                ย้อนรับชมคัตซีนบทนำและฉากเผชิญหน้าบอสประจำบทที่ 1–4 ได้ตลอดเวลา
              </p>
            </div>

            {CUTSCENE_ARCHIVE_ORDER.map((cid) => {
              const scene = CUTSCENES[cid];
              const seen = state.seenCutscenes.includes(cid);
              return (
                <div
                  key={cid}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-slate-950/80 p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p
                        className="truncate text-xs font-bold text-amber-100"
                        style={{ fontFamily: "'Noto Serif Thai', Georgia, serif" }}
                      >
                        {scene.titleTh}
                      </p>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.2 text-[8px] font-bold ${
                          seen
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {seen ? 'รับชมแล้ว' : 'ยังไม่เคยชม'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-slate-400">{scene.subtitleTh}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      closeCodex();
                      playCutscene(cid);
                    }}
                    className="rpg-btn-gold flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-black"
                  >
                    <Play className="h-3 w-3" />
                    รับชม
                  </button>
                </div>
              );
            })}
          </div>
        ) : q ? (
          /* Search Results */
          searchResults.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center text-slate-400">
              ไม่พบข้อมูลที่ตรงกับ "{query}"
            </p>
          ) : (
            searchResults.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => {
                  setQuery('');
                  openCodex(res.targetCat);
                }}
                className="w-full cursor-pointer rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-left hover:border-amber-400/50"
              >
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                    {res.badge}
                  </span>
                  <span className="font-bold text-white">{res.title}</span>
                </div>
                <p className="mt-1 text-[10px] text-slate-300">{res.body}</p>
              </button>
            ))
          )
        ) : codexCategory === 'elements' ? (
          /* CATEGORY 1: 8 Elements, Cycle Diagram, Reaction Simulator & Weakness Break */
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="text-xs font-black text-amber-300">วงแหวนชนะทาง 4 ธาตุปฐมภูมิ & คู่เหนือธรรมชาติ</h3>
              <div className="mt-2 rounded-lg bg-slate-950 p-2.5 text-center font-bold">
                <p className="text-[11px] text-amber-200">
                  🔥 อัคคี &gt; 🌪️ วายุ &gt; 🪨 ปฐพี &gt; 💧 วารี &gt; 🔥 อัคคี
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px]">
                  <div className="rounded border border-violet-500/30 bg-violet-950/30 py-1 text-violet-200">
                    ⚡ สายฟ้า ↔ 🌿 พฤกษา
                  </div>
                  <div className="rounded border border-yellow-400/30 bg-yellow-950/30 py-1 text-yellow-200">
                    ✨ แสงศักดิ์สิทธิ์ ↔ 🌑 สุญญากาศ
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Reaction Simulator */}
            <div className="rounded-xl border border-fuchsia-500/40 bg-slate-900 p-3">
              <h3 className="flex items-center gap-1.5 text-xs font-black text-fuchsia-300">
                <FlaskConical className="h-3.5 w-3.5" />
                เครื่องมือจำลองการผสมปฏิกิริยาธาตุ
              </h3>

              <div className="mt-2 space-y-2">
                <div>
                  <p className="mb-1 text-[10px] text-slate-400">1. เลือกธาตุออร่า (ธาตุที่ 1):</p>
                  <div className="flex flex-wrap gap-1">
                    {CODEX_ELEMENTS.map((el) => (
                      <button
                        key={`el1_${el.id}`}
                        type="button"
                        onClick={() => setSimEl1(el.id)}
                        className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                          simEl1 === el.id ? el.badgeClass + ' ring-1 ring-white' : 'border-slate-700 bg-slate-950 text-slate-400'
                        }`}
                      >
                        {el.nameTh}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1 text-[10px] text-slate-400">2. เลือกธาตุกระตุ้น (ธาตุที่ 2):</p>
                  <div className="flex flex-wrap gap-1">
                    {CODEX_ELEMENTS.map((el) => (
                      <button
                        key={`el2_${el.id}`}
                        type="button"
                        onClick={() => setSimEl2(el.id)}
                        className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                          simEl2 === el.id ? el.badgeClass + ' ring-1 ring-white' : 'border-slate-700 bg-slate-950 text-slate-400'
                        }`}
                      >
                        {el.nameTh}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-fuchsia-400/40 bg-fuchsia-950/35 p-2.5">
                  <p className="text-xs font-black text-amber-300">✨ {reactionPreview.nameTh}</p>
                  <p className="mt-0.5 text-[11px] text-slate-200">{reactionPreview.effectTh}</p>
                </div>
              </div>
            </div>

            {/* Weakness Break Guide */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="text-xs font-black text-white">💥 ระบบเกราะจุดอ่อน (Weakness Break)</h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-slate-300">
                <li>โจมตีด้วยธาตุที่ตรงจุดอ่อนจะลดหลอดเกราะขาว: ปกติ -20 / สกิล -30 / อัลติเมท -40 / Follow-up -15</li>
                <li>เมื่อเกราะขาวเหลือ 0 จะติด <strong>Weakness Break</strong>: มึนงงข้าม 1 เทิร์น, โดนดาเมจแรงขึ้น +25%, และติดดีบัฟตามธาตุ</li>
                <li>สามารถใช้ทำลายเกราะขาวเพื่อ <strong>ขัดจังหวะท่าไม้ตายบอส</strong> ที่กำลังชาร์จได้ทันที!</li>
              </ul>
            </div>
          </>
        ) : codexCategory === 'paths' ? (
          /* CATEGORY 2: 7 Paths, AI Logic & Aggro */
          CODEX_PATHS.map((p) => (
            <div key={p.enName} className="rounded-xl border border-slate-800 bg-slate-900 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-amber-300">{p.nameTh}</span>
                <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-300">
                  Aggro: {p.aggro}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">{p.enName}</p>
              <p className="mt-1 text-[11px] text-slate-200">{p.roleTh}</p>
              <p className="mt-1 rounded bg-slate-950/80 px-2 py-1 text-[10px] text-cyan-300">
                AI Auto-Battle: {p.aiLogicTh}
              </p>
            </div>
          ))
        ) : codexCategory === 'combat' ? (
          /* CATEGORY 3: Combat Mechanics, SPD, SP, Energy Table, 6-Part Kit */
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="text-xs font-black text-amber-300">เทิร์นความเร็ว (SPD) & แต้มสกิลทีม (SP)</h3>
              <p className="mt-1 text-[11px] text-slate-300">
                ทุกตัวละครสะสมเกจ Action สูงสุด 10,000 ตามค่า SPD ใครถึงก่อนออกเทิร์นก่อน (อัลติเมทและ Follow-up แทรกคิวได้ทันที) · ทีมใช้แต้ม SP ร่วมกันสูงสุด 5 แต้ม (เริ่มที่ 3, ตีปกติ +1 SP, สกิล -1 SP)
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="mb-1.5 text-xs font-black text-sky-300">ตารางค่าฟื้นพลังงานอัลติเมท (Energy)</h3>
              <div className="space-y-1">
                {CODEX_ENERGY_TABLE.map((row) => (
                  <div key={row.action} className="flex items-center justify-between rounded bg-slate-950 px-2 py-1.5 text-[10px]">
                    <span className="font-bold text-white">{row.action}</span>
                    <span className="font-mono font-bold text-sky-300">{row.gain}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="text-xs font-black text-emerald-300">โครงสร้างสกิล 6 ส่วน & พาสซีฟ Lv.20 / 40 / 60</h3>
              <p className="mt-1 text-[11px] text-slate-300">
                ตัวละคร 1 ตัวประกอบด้วย โจมตีปกติ (สูงสุด Lv.6), สกิลต่อสู้, อัลติเมท, พรสวรรค์ติดตัว/Follow-up (สูงสุด Lv.10) และพรสวรรค์ความสามารถ 1–3 ที่ปลดล็อกกลไกพิเศษจริงเมื่อเลเวลถึง Lv.20, Lv.40 และ Lv.60
              </p>
            </div>
          </>
        ) : codexCategory === 'stats' ? (
          /* CATEGORY 4: 12 Stats, Formula & 6-Slot Gear */
          <>
            <div className="rounded-xl border border-amber-400/40 bg-amber-950/20 p-3 text-center">
              <p className="text-[10px] font-bold text-amber-300">สูตรคำนวณค่าสถานะรวม (Stat Formula)</p>
              <p className="mt-1 font-mono text-xs font-black text-white">
                Total = Base × (1 + %Bonus) + Flat Bonus
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="mb-1.5 text-xs font-black text-cyan-300">ค่าสถานะทั้งหมด 12 ค่า</h3>
              <div className="space-y-1">
                {CODEX_12_STATS.map((st) => (
                  <div key={st.name} className="rounded bg-slate-950/80 px-2 py-1 text-[10px]">
                    <span className="font-bold text-amber-200">{st.name}:</span>{' '}
                    <span className="text-slate-300">{st.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="mb-1.5 flex items-center gap-1 text-xs font-black text-emerald-300">
                <Shield className="h-3.5 w-3.5" />
                อุปกรณ์ 6 ช่อง & โบนัสเซ็ต 2 / 4 ชิ้น
              </h3>
              <p className="mb-1.5 text-[10px] text-slate-300">
                6 ช่อง: อาวุธ, หมวก, ถุงมือ, เสื้อ, รองเท้า, เครื่องรางดารา
              </p>
              <div className="space-y-1">
                {Object.values(EQUIPMENT_SETS).map((set) => (
                  <div key={set.id} className="rounded bg-slate-950/80 p-2 text-[10px]">
                    <p className="font-bold text-cyan-300">{set.nameTh}</p>
                    <p className="text-slate-300">2 ชิ้น: {set.twoPieceDesc} · 4 ชิ้น: {set.fourPieceDesc}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : codexCategory === 'world' ? (
          /* CATEGORY 5: 4 Factions & Live Bestiary (+10 Gems per discovery!) */
          <>
            <div className="space-y-1.5">
              <h3 className="text-xs font-black text-amber-300">4 ขั้วอำนาจ & โบนัสจัดทีมฝ่ายเดียวกัน</h3>
              {CODEX_FACTIONS_LORE.map((f) => (
                <div key={f.nameTh} className="rounded-xl border border-slate-800 bg-slate-900 p-2.5 text-[10px]">
                  <p className={`font-black ${f.color}`}>{f.nameTh}</p>
                  <p className="mt-0.5 text-slate-300">{f.desc}</p>
                  <p className="mt-1 text-emerald-300">{f.synergy}</p>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1 text-xs font-black text-rose-300">
                  <Crown className="h-3.5 w-3.5" />
                  สารานุกรมอสูร (Bestiary)
                </h3>
                <span className="font-mono text-[10px] text-slate-400">
                  พบแล้ว {state.codexDiscoveredEnemyIds.length}/{allBestiaryEnemies.length}
                </span>
              </div>

              {allBestiaryEnemies.map((mob) => {
                const discovered = state.codexDiscoveredEnemyIds.includes(mob.id);
                const claimed = state.codexClaimedEnemyIds.includes(mob.id);
                const claimable = discovered && !claimed;

                return (
                  <div
                    key={mob.id}
                    className={`rounded-xl border p-2.5 text-[10px] ${
                      claimable
                        ? 'border-amber-400 bg-amber-950/25'
                        : discovered
                          ? 'border-slate-800 bg-slate-900'
                          : 'border-slate-800/60 bg-slate-950/60 opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                            mob.isBoss ? 'bg-rose-500/25 text-rose-300' : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {mob.isBoss ? `BOSS บท ${mob.chapter}` : `บท ${mob.chapter}`}
                        </span>
                        <span className="font-bold text-white">{discovered ? mob.nameTh : '??? (ยังไม่เคยพบ)'}</span>
                      </div>

                      {claimable ? (
                        <button
                          type="button"
                          onClick={() => claimCodexEntryReward(mob.id)}
                          className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-amber-400 px-2 py-1 font-mono text-[9px] font-black text-slate-950 animate-pulse"
                        >
                          <Gem className="h-3 w-3" />
                          NEW! +10
                        </button>
                      ) : claimed ? (
                        <span className="flex items-center gap-0.5 text-[9px] text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" /> รับแล้ว
                        </span>
                      ) : null}
                    </div>

                    {discovered && (
                      <>
                        <p className="mt-1 text-slate-300">
                          เกราะขาว: <span className="font-mono text-white">{mob.toughness}</span> · จุดอ่อน:{' '}
                          <span className="font-bold text-sky-300">
                            {mob.weaknesses.map((w) => ELEMENT_TH_NAME[w]).join(' · ')}
                          </span>
                        </p>
                        {mob.bossSummaryTh && (
                          <p className="mt-0.5 text-rose-300/90">กลไกบอส: {mob.bossSummaryTh}</p>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* CATEGORY 6: Gacha Rules, Eidolon, Refinement & Idle Formula */
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="flex items-center gap-1 text-xs font-black text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                กฎกาชา & Pity (160 Astral Gems / โรล)
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-slate-300">
                <li><strong>ตู้ตัวละครหน้าตู้:</strong> 5★ 0.6%, Soft Pity โรล 74, Hard Pity โรล 90, ระบบ 50/50 (หลุดเรทครั้งหน้าการันตี 100%)</li>
                <li><strong>ตู้อาวุธประจำวิถี:</strong> 5★ 0.8%, Soft Pity โรล 66, Hard Pity โรล 80, ระบบ 75/25</li>
                <li><strong>ตู้ถาวร:</strong> สะสมครบ 300 โรล เลือกรับตัวละคร 5★ ฟรี 1 ตัว</li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="text-xs font-black text-fuchsia-300">Eidolon (E1–E6) & ขัดเกลาอาวุธ (R1–R5)</h3>
              <p className="mt-1 text-[11px] text-slate-300">
                ตัวละครซ้ำปลดล็อก E1–E6 (E3 เพิ่มเลเวล Skill +2 / Basic +1, E5 เพิ่ม Ult +2 / Talent +2, เกิน E6 แปลงเป็น 40 Stardust) · อาวุธซ้ำขัดเกลา R1–R5 เพิ่มพลังอาวุธขั้นละ +25%
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <h3 className="text-xs font-black text-emerald-300">สูตรรางวัลฟาร์ม Idle & ออฟไลน์</h3>
              <div className="mt-1 space-y-1 font-mono text-[10px] text-slate-300">
                <p>Gold/น. = (60 + StageIndex × 20) × (1 + Lvผู้จารึก × 0.02)</p>
                <p>Shards/น. = (35 + StageIndex × 14) × (1 + Lvผู้จารึก × 0.02)</p>
                <p>Skill Tomes ทุก 30 นาที · กล่องอุปกรณ์ทุก 60 นาที</p>
                <p>Max Cap: 12 ชม. + เพิ่ม 1 ชม. ทุกๆ 10 เลเวลผู้จารึก</p>
              </div>
            </div>
          </>
        )}
      </div>
      </div>
    </div>
  );
}
