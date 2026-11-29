import type { ElementId } from './lore';

export type CodexCategoryId = 'elements' | 'paths' | 'combat' | 'stats' | 'world' | 'gacha';

export interface CodexCategoryMeta {
  id: CodexCategoryId;
  shortLabelTh: string;
  titleTh: string;
}

export const CODEX_CATEGORIES: CodexCategoryMeta[] = [
  { id: 'elements', shortLabelTh: '8 ธาตุ', titleTh: '8 ธาตุและปฏิกิริยา' },
  { id: 'paths', shortLabelTh: '7 วิถี', titleTh: '7 วิถีแห่งชะตา' },
  { id: 'combat', shortLabelTh: 'การต่อสู้', titleTh: 'กลไกการต่อสู้และพลังงาน' },
  { id: 'stats', shortLabelTh: 'สเตตัส/เกียร์', titleTh: 'ค่าสถานะและอุปกรณ์' },
  { id: 'world', shortLabelTh: '4 ฝ่าย/อสูร', titleTh: '4 ขั้วอำนาจและสารานุกรมอสูร' },
  { id: 'gacha', shortLabelTh: 'กาชา/ฟาร์ม', titleTh: 'กฎกาชาและรางวัลฟาร์ม' },
];

export type CodexElementKey =
  | 'fire'
  | 'wind'
  | 'earth'
  | 'water'
  | 'lightning'
  | 'nature'
  | 'light'
  | 'dark';

export interface CodexElementInfo {
  id: CodexElementKey;
  nameTh: string;
  group: 'primary' | 'transcendent';
  badgeClass: string;
}

export const CODEX_ELEMENTS: CodexElementInfo[] = [
  { id: 'fire', nameTh: 'อัคคี', group: 'primary', badgeClass: 'bg-orange-500/25 text-orange-300 border-orange-400/50' },
  { id: 'wind', nameTh: 'วายุ', group: 'primary', badgeClass: 'bg-emerald-500/25 text-emerald-300 border-emerald-400/50' },
  { id: 'earth', nameTh: 'ปฐพี', group: 'primary', badgeClass: 'bg-amber-600/25 text-amber-300 border-amber-500/50' },
  { id: 'water', nameTh: 'วารี', group: 'primary', badgeClass: 'bg-blue-500/25 text-blue-300 border-blue-400/50' },
  { id: 'lightning', nameTh: 'สายฟ้า', group: 'transcendent', badgeClass: 'bg-violet-500/25 text-violet-300 border-violet-400/50' },
  { id: 'nature', nameTh: 'พฤกษา', group: 'transcendent', badgeClass: 'bg-lime-500/25 text-lime-300 border-lime-400/50' },
  { id: 'light', nameTh: 'แสงศักดิ์สิทธิ์', group: 'transcendent', badgeClass: 'bg-yellow-400/25 text-yellow-200 border-yellow-300/50' },
  { id: 'dark', nameTh: 'สุญญากาศ', group: 'transcendent', badgeClass: 'bg-rose-500/25 text-rose-300 border-rose-400/50' },
];

export function simulateCodexReaction(
  el1: CodexElementKey,
  el2: CodexElementKey,
): { nameTh: string; effectTh: string } {
  if (el1 === el2) {
    return {
      nameTh: 'ไม่มีปฏิกิริยา (ธาตุเดียวกัน)',
      effectTh: 'คงสถานะออร่าธาตุเดิมบนเป้าหมาย เลือกธาตุที่ต่างกัน 2 ธาตุเพื่อผสมปฏิกิริยา',
    };
  }
  const pair = new Set<CodexElementKey>([el1, el2]);

  if (pair.has('fire') && pair.has('water')) {
    return { nameTh: 'ระเหย (Vaporize)', effectTh: 'คูณดาเมจของการโจมตีนั้นทันที 1.5x (เหมาะกับสายเบิร์สต์เดี่ยว)' };
  }
  if (pair.has('fire') && pair.has('lightning')) {
    return { nameTh: 'โอเวอร์โหลด (Overload)', effectTh: 'ระเบิดคลื่นอัคคี AoE ใส่ศัตรูทุกตัว + ลดเกราะขาวเพิ่มเติม' };
  }
  if (pair.has('water') && pair.has('lightning')) {
    return { nameTh: 'ช็อตไฟฟ้า (Electro-Charged)', effectTh: 'สร้างดาเมจสายฟ้าต่อเนื่อง (DoT) และเพิ่มดาเมจปฏิกิริยา 1.15x' };
  }
  if (pair.has('light') && pair.has('dark')) {
    return { nameTh: 'สุริยคราส (Eclipse)', effectTh: 'สร้าง True Damage ทะลุเกราะ DEF 100% แรงตามค่า Break Effect!' };
  }
  if (pair.has('wind')) {
    const other = el1 === 'wind' ? el2 : el1;
    const otherName = CODEX_ELEMENTS.find((e) => e.id === other)?.nameTh ?? other;
    return {
      nameTh: `กระจายธาตุ${otherName} (Swirl)`,
      effectTh: `กระจายดาเมจและออร่าธาตุ${otherName} เป็นวงกว้าง AoE ใส่ศัตรูทุกตัวในสนาม`,
    };
  }
  if (pair.has('fire') && pair.has('nature')) {
    return { nameTh: 'เผาผลาญพฤกษา (Burning Bloom)', effectTh: 'คูณดาเมจ 1.35x และระเบิดไฟ AoE พร้อมแปะ Burn DoT' };
  }
  if (pair.has('water') && pair.has('nature')) {
    return { nameTh: 'งอกงาม (Bloom)', effectTh: 'สร้างเมล็ดพฤกษาระเบิด AoE ใส่ศัตรูทุกตัว แรงตามค่า Break Effect' };
  }
  if (pair.has('lightning') && pair.has('nature')) {
    return { nameTh: 'เร่งปฏิกิริยา (Quicken)', effectTh: 'เพิ่มดาเมจธาตุสายฟ้าและพฤกษาทันที 1.35x' };
  }
  if (pair.has('earth')) {
    return { nameTh: 'ตกผลึก (Crystallize)', effectTh: 'สร้างเศษผลึกเสริมโล่ป้องกันให้ทีมและลดเกราะขาวเป้าหมาย' };
  }
  if (pair.has('dark')) {
    return { nameTh: 'สุริยคราสเงา (Void Decay)', effectTh: 'สร้าง True Damage เสริมทะลุเกราะป้องกันศัตรู' };
  }
  return {
    nameTh: 'สะท้อนธาตุ (Elemental Resonance)',
    effectTh: 'สร้างความเสียหายเสริมตามค่า Break Effect และลดเกราะขาวศัตรู',
  };
}

export interface CodexPathEntry {
  nameTh: string;
  enName: string;
  aggro: number;
  roleTh: string;
  aiLogicTh: string;
}

export const CODEX_PATHS: CodexPathEntry[] = [
  {
    nameTh: 'วิถีปราการพิทักษ์',
    enName: 'Vanguard / Preservation',
    aggro: 150,
    roleTh: 'แทงก์แนวหน้า กางโล่ดูดซับดาเมจ ลบดีบัฟ และดึงดูดการโจมตีศัตรู',
    aiLogicTh: 'AI จะใช้ Skill กางโล่เมื่อเพื่อนไม่มีโล่และมี SP >= 2 หากโล่ยังอยู่จะตีปกติปั่น +1 SP',
  },
  {
    nameTh: 'วิถีการทำลายล้าง',
    enName: 'Striker / Destruction',
    aggro: 125,
    roleTh: 'ดาเมจหลักแนวหน้า ทนทานสูง ตีเดี่ยว/กระจายแรง แลกเลือดเพิ่มพลัง',
    aiLogicTh: 'AI ใช้ Skill ต่อเนื่องเมื่อมี SP (ยกเว้นเคเลบในโหมดเพลิงคลั่งจะตีปกติเสริมฟรีไม่เสีย SP)',
  },
  {
    nameTh: 'วิถีการล่าสังหาร',
    enName: 'Reaver / The Hunt',
    aggro: 75,
    roleTh: 'ความเร็วสูงสุด เจาะเกราะเดี่ยวแรงจัด เด่นเรื่องปิดฉากบอสและ Extra Turn',
    aiLogicTh: 'AI เน้นใช้ Skill ใส่เป้าหมายหลักเพื่อรีบทำลายเกราะขาวและปิดฉากรับเทิร์นเสริม',
  },
  {
    nameTh: 'วิถีปัญญาเวท',
    enName: 'Arcanist / Erudition',
    aggro: 75,
    roleTh: 'จอมเวทหมู่ AoE เคลียร์เวฟไว แปะสถานะธาตุและจุดชนวนปฏิกิริยาหมู่',
    aiLogicTh: 'AI ใช้ Skill หมู่เมื่อมี SP >= 1 (จะเก็บ 1 SP สุดท้ายให้ฮีลเลอร์หากมีเพื่อน HP < 50%)',
  },
  {
    nameTh: 'วิถีความกลมกลืน',
    enName: 'Sovereign / Harmony',
    aggro: 100,
    roleTh: 'ซัพพอร์ตบัฟ ATK/Crit/SPD เร่งแอ็กชันเพื่อน และช่วยฟื้น SP ให้ทีม',
    aiLogicTh: 'AI ใช้ Skill บัฟ/เร่งแอ็กชันให้สายดาเมจที่มี ATK สูงสุดเมื่อมี SP >= 2',
  },
  {
    nameTh: 'วิถีความเสื่อมสลาย',
    enName: 'Marksman / Nihility',
    aggro: 100,
    roleTh: 'ดีบัฟลด DEF ศัตรู แช่แข็ง และขยายความแรงของปฏิกิริยาธาตุ/DoT',
    aiLogicTh: 'AI ใช้ Skill แปะลดเกราะและดีบัฟหมู่ จากนั้นปล่อยอัลติเมทขยายดาเมจปฏิกิริยา',
  },
  {
    nameTh: 'วิถีการกำเนิด',
    enName: 'Warden / Abundance',
    aggro: 100,
    roleTh: 'ผู้เยียวยา ฟื้นฟู HP ทั้งทีม แปลงฮีลส่วนเกินเป็นโล่ และฮีลฉุกเฉิน',
    aiLogicTh: 'AI เก็บ SP ไว้ใช้ Skill ฮีลทันทีเมื่อมีเพื่อน HP < 78% นอกนั้นตีปกติเพื่อปั่น +1 SP',
  },
];

export const CODEX_ENERGY_TABLE = [
  { action: 'โจมตีปกติ (Basic ATK)', gain: '+20 Energy', note: 'และฟื้น +1 SP ให้ทีม' },
  { action: 'สกิลต่อสู้ (Combat Skill)', gain: '+30 Energy', note: 'ใช้ 1 SP (มอร์เดร็ดได้ +40)' },
  { action: 'ถูกศัตรูโจมตี (Hit Taken)', gain: '+10 Energy', note: 'ยิ่งโดนตีบ่อย ยิ่งออกอัลติเมทไว' },
  { action: 'สังหารศัตรู (Kill Bonus)', gain: '+15 Energy', note: 'โบนัสปิดฉากเป้าหมาย' },
  { action: 'โจมตีเสริม (Follow-up)', gain: '+10 Energy', note: 'เมื่อ Stack พรสวรรค์เต็ม' },
];

export const CODEX_12_STATS = [
  { name: 'HP (พลังชีวิต)', desc: 'ค่าเลือดสูงสุด และเป็นฐานคำนวณการฮีลของสายกำเนิด' },
  { name: 'ATK (พลังโจมตี)', desc: 'ฐานหลักสำหรับคำนวณดาเมจสกิล อัลติเมท และ DoT' },
  { name: 'DEF (พลังป้องกัน)', desc: 'ลดดาเมจที่ได้รับ และเป็นฐานคำนวณโล่ของสายปราการพิทักษ์' },
  { name: 'SPD (ความเร็ว)', desc: 'กำหนดความไวในการเติมเกจ Action (10,000 / SPD) ยิ่งสูงยิ่งออกเทิร์นถี่' },
  { name: 'Crit Rate (อัตราคริติคอล)', desc: 'โอกาสที่การโจมตีจะติดคริติคอล (สูงสุด 100%)' },
  { name: 'Crit DMG (ความแรงคริติคอล)', desc: 'ตัวคูณความเสียหายเพิ่มเติมเมื่อโจมตีติดคริติคอล' },
  { name: 'Break Effect (เอฟเฟกต์ทำลายเกราะ)', desc: 'คูณความแรงของ Weakness Break, Break DoT และปฏิกิริยาธาตุ' },
  { name: 'Energy Regen (อัตราฟื้นพลังงาน)', desc: 'ตัวคูณพลังงานที่ได้รับจากทุกแหล่ง (ฐาน 100%)' },
  { name: 'Elemental DMG%', desc: 'โบนัสความเสียหายเฉพาะธาตุประจำตัวละคร' },
  { name: 'Outgoing Healing%', desc: 'เพิ่มปริมาณการฟื้นฟู HP จากสกิลและอัลติเมทสายฮีล' },
  { name: 'Effect Hit Rate', desc: 'เพิ่มโอกาสติดดีบัฟ แช่แข็ง เผาไหม้ และลดเกราะ' },
  { name: 'Effect RES', desc: 'ต้านทานดีบัฟและการพันธนาการจากบอส' },
];

export const CODEX_FACTIONS_LORE = [
  {
    nameTh: 'จักรวรรดิสุริยันทองคำ (Aurelian Empire)',
    color: 'text-amber-300',
    desc: 'มหาอำนาจแห่งแสงและอัคคี ปกครองด้วยระเบียบและศรัทธา โดดเด่นด้านโล่ปราการและพลังทำลายล้างแนวหน้า',
    synergy: 'ลงทีมฝ่ายเดียวกัน 2 ตัว: ATK/HP +8% · 4 ตัว: ATK/HP +25% & Crit DMG +15%',
  },
  {
    nameTh: 'สมาพันธ์พงไพรบรรพกาล (Verdant Covenant)',
    color: 'text-emerald-300',
    desc: 'ผู้พิทักษ์ต้นไม้โลกและจิตวิญญาณแห่งวายุ-พฤกษา เชี่ยวชาญการเยียวยาและการล่าสังหารความเร็วสูง',
    synergy: 'ลงทีมฝ่ายเดียวกัน 2 ตัว: SPD +6 & Healing +10% · 4 ตัว: Break Effect +30%',
  },
  {
    nameTh: 'นครจักรกลไอน้ำ คาซ-โมดัน (Cogwork Syndicate)',
    color: 'text-sky-300',
    desc: 'มหานครแห่งเฟืองไอน้ำและพลังงานอัสนี-ปฐพี โดดเด่นด้านการสนับสนุน SP ปืนใหญ่หมู่ และหุ่นยนต์เสริม',
    synergy: 'ลงทีมฝ่ายเดียวกัน 2 ตัว: Energy Regen +10% · 4 ตัว: เริ่มฉาก +1 SP',
  },
  {
    nameTh: 'ภาคีเงาจันทรา (Nocturne Conclave)',
    color: 'text-fuchsia-300',
    desc: 'ภาคีลึกลับแห่งวารีและสุญญากาศ เชี่ยวชาญการลดเกราะ แช่แข็ง และพลัง True Damage จากหลุมดำ',
    synergy: 'ลงทีมฝ่ายเดียวกัน 2 ตัว: ปฏิกิริยาธาตุแรงขึ้น +15% · 4 ตัว: เจาะเกราะ +15%',
  },
];

export const ELEMENT_TH_NAME: Record<ElementId, string> = {
  fire: 'อัคคี',
  water: 'วารี',
  wind: 'วายุ',
  earth: 'ปฐพี/พฤกษา',
  lightning: 'สายฟ้า',
  ice: 'น้ำแข็ง',
  light: 'แสงศักดิ์สิทธิ์',
  dark: 'สุญญากาศ',
};
