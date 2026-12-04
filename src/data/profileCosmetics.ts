export interface AvatarFrameDef {
  id: string;
  nameTh: string;
  unlockDescTh: string;
  ringClass: string;
  glowStyle?: string;
}

export interface ProfileTitleDef {
  id: string;
  nameTh: string;
  unlockDescTh: string;
  badgeClass: string;
}

export const AVATAR_FRAMES: AvatarFrameDef[] = [
  {
    id: 'frame_default',
    nameTh: 'กรอบผู้จารึกเริ่มต้น',
    unlockDescTh: 'ปลดล็อกตั้งแต่เริ่มเกม',
    ringClass: 'ring-2 ring-amber-300/75 border-amber-200/80',
  },
  {
    id: 'frame_codex_50',
    nameTh: 'กรอบหอสมุดสีเงินดารา',
    unlockDescTh: 'สะสมคัมภีร์ไร้หน้า (Codex) ครบ 50%',
    ringClass: 'ring-2 ring-cyan-300 border-sky-200',
    glowStyle: '0 0 14px rgba(56,189,248,0.55)',
  },
  {
    id: 'frame_ch6_conqueror',
    nameTh: 'กรอบผู้พิชิตมังกรนิรันดร์',
    unlockDescTh: 'เคลียร์เนื้อเรื่องบทที่ 6 ด่าน 6-10',
    ringClass: 'ring-2 ring-amber-400 border-yellow-200',
    glowStyle: '0 0 16px rgba(251,191,36,0.7)',
  },
  {
    id: 'frame_codex_100',
    nameTh: 'กรอบคัมภีร์ไร้หน้าทองคำ',
    unlockDescTh: 'สะสมคัมภีร์ไร้หน้า (Codex) ครบ 100%',
    ringClass: 'ring-2 ring-fuchsia-300 border-amber-200',
    glowStyle: '0 0 18px rgba(232,121,249,0.75)',
  },
  {
    id: 'frame_dragon_sss',
    nameTh: 'กรอบราชันย์สยบมังกร [SSS]',
    unlockDescTh: 'ทำระดับ Rank SSS ในบอสโลกมังกรดาราจักร',
    ringClass: 'ring-2 ring-yellow-300 border-rose-300',
    glowStyle: '0 0 20px rgba(250,204,21,0.85)',
  },
  {
    id: 'frame_genesis_witness',
    nameTh: 'กรอบพยานแห่งปฐมกาล [MYTHIC]',
    unlockDescTh: 'เคลียร์บทตำนานปฐมเทพี "ลำนำแห่งวงโคจรที่ศูนย์" ครบ 4 ด่าน',
    ringClass: 'ring-2 ring-amber-200 border-fuchsia-300',
    glowStyle: '0 0 22px rgba(244,114,182,0.85)',
  },
];

export const PROFILE_TITLES: ProfileTitleDef[] = [
  {
    id: 'title_chronicler',
    nameTh: 'ผู้จารึกแห่งเอเธอร์เนีย',
    unlockDescTh: 'ปลดล็อกตั้งแต่เริ่มเกม',
    badgeClass: 'border-amber-300/40 bg-amber-950/50 text-amber-200',
  },
  {
    id: 'title_codex_scholar',
    nameTh: 'มหาปราชญ์คัมภีร์ดารา',
    unlockDescTh: 'สะสมคัมภีร์ไร้หน้า (Codex) ครบ 50%',
    badgeClass: 'border-cyan-300/60 bg-cyan-950/60 text-cyan-200',
  },
  {
    id: 'title_ch6_hero',
    nameTh: 'ผู้พิชิตมังกรนิรันดร์',
    unlockDescTh: 'เคลียร์เนื้อเรื่องบทที่ 6 ด่าน 6-10',
    badgeClass: 'border-amber-300/80 bg-amber-500/20 text-amber-100',
  },
  {
    id: 'title_codex_master',
    nameTh: 'จ้าวแห่งสรรพความรู้',
    unlockDescTh: 'สะสมคัมภีร์ไร้หน้า (Codex) ครบ 100%',
    badgeClass: 'border-fuchsia-300/80 bg-fuchsia-950/70 text-fuchsia-200',
  },
  {
    id: 'title_dragon_slayer',
    nameTh: 'ผู้สยบดาราจักร [SSS]',
    unlockDescTh: 'ทำระดับ Rank SSS ในบอสโลกมังกรดาราจักร',
    badgeClass: 'border-yellow-300 bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950',
  },
  {
    id: 'title_genesis_witness',
    nameTh: 'พยานแห่งปฐมกาล',
    unlockDescTh: 'เคลียร์บทตำนานปฐมเทพี "ลำนำแห่งวงโคจรที่ศูนย์" ครบ 4 ด่าน',
    badgeClass: 'border-amber-200 bg-gradient-to-r from-amber-300 via-fuchsia-300 to-cyan-300 text-slate-950',
  },
];

export interface CosmeticUnlockContext {
  clearedChapter6: boolean;
  codexPercent: number;
  reachedDragonSSS: boolean;
  clearedAstreaQuest?: boolean;
}

export function isCosmeticUnlocked(id: string, ctx: CosmeticUnlockContext): boolean {
  if (id === 'frame_default' || id === 'title_chronicler') return true;
  if (id === 'frame_ch6_conqueror' || id === 'title_ch6_hero') return ctx.clearedChapter6;
  if (id === 'frame_codex_50' || id === 'title_codex_scholar') return ctx.codexPercent >= 50;
  if (id === 'frame_codex_100' || id === 'title_codex_master') return ctx.codexPercent >= 100;
  if (id === 'frame_dragon_sss' || id === 'title_dragon_slayer') return ctx.reachedDragonSSS;
  if (id === 'frame_genesis_witness' || id === 'title_genesis_witness') return Boolean(ctx.clearedAstreaQuest);
  return false;
}

export function getAvatarFrameById(id?: string): AvatarFrameDef {
  return AVATAR_FRAMES.find((f) => f.id === id) ?? AVATAR_FRAMES[0];
}

export function getProfileTitleById(id?: string): ProfileTitleDef {
  return PROFILE_TITLES.find((t) => t.id === id) ?? PROFILE_TITLES[0];
}
