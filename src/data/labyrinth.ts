export type LabyrinthBlessingId =
  | 'reaction_amp'
  | 'energy_surge'
  | 'crit_heal'
  | 'atk_overdrive'
  | 'crit_mastery'
  | 'aegis_start'
  | 'speed_wind'
  | 'break_shatter'
  | 'lifesteal_blade';

export interface LabyrinthBlessingDef {
  id: LabyrinthBlessingId;
  nameTh: string;
  descTh: string;
  rarity: 3 | 4 | 5;
  pathTagTh: string;
}

export const LABYRINTH_BLESSINGS: LabyrinthBlessingDef[] = [
  {
    id: 'reaction_amp',
    nameTh: 'พรปฏิกิริยาดาราจักร',
    descTh: 'ดาเมจปฏิกิริยาธาตุทั้งหมด +40%',
    rarity: 5,
    pathTagTh: 'ปฐมธาตุ',
  },
  {
    id: 'energy_surge',
    nameTh: 'กระแสพลังงานไร้สิ้นสุด',
    descTh: 'ฟื้นฟูพลังงานอัลติเมททุกเทิร์น +30%',
    rarity: 5,
    pathTagTh: 'ปัญญา',
  },
  {
    id: 'crit_heal',
    nameTh: 'แสงคริติคอลเยียวยา',
    descTh: 'เมื่อโจมตีติดคริติคอล ฟื้นฟู HP ทั้งทีม 5%',
    rarity: 5,
    pathTagTh: 'เฟื่องฟู',
  },
  {
    id: 'atk_overdrive',
    nameTh: 'คมดาบสุริยคราส',
    descTh: 'พลังโจมตี (ATK) ของทั้งทีม +25%',
    rarity: 4,
    pathTagTh: 'ทำลายล้าง',
  },
  {
    id: 'crit_mastery',
    nameTh: 'เนตรแม่นยำแห่งดารา',
    descTh: 'อัตราคริติคอล +18% และความแรงคริติคอล +30%',
    rarity: 5,
    pathTagTh: 'ล่าสังหาร',
  },
  {
    id: 'aegis_start',
    nameTh: 'ปราการแสงดารา',
    descTh: 'เริ่มการต่อสู้ทุกห้องได้รับโล่ 25% Max HP ทั้งทีม',
    rarity: 4,
    pathTagTh: 'อนุรักษ์',
  },
  {
    id: 'speed_wind',
    nameTh: 'สายลมเร่งเวลา',
    descTh: 'ความเร็ว (SPD) ของทั้งทีม +18 หน่วย',
    rarity: 4,
    pathTagTh: 'ประสาน',
  },
  {
    id: 'break_shatter',
    nameTh: 'ค้อนทลายเกราะขาว',
    descTh: 'ประสิทธิภาพทำลายเกราะ (Break Effect) +50%',
    rarity: 4,
    pathTagTh: 'ทำลายล้าง',
  },
  {
    id: 'lifesteal_blade',
    nameTh: 'พันธสัญญาโลหิตดารา',
    descTh: 'โจมตีศัตรูแล้วดูดเลือดฟื้นฟู HP ผู้โจมตี 8%',
    rarity: 4,
    pathTagTh: 'เฟื่องฟู',
  },
];

export const LABYRINTH_BLESSING_MAP: Record<LabyrinthBlessingId, LabyrinthBlessingDef> =
  Object.fromEntries(LABYRINTH_BLESSINGS.map((b) => [b.id, b])) as Record<
    LabyrinthBlessingId,
    LabyrinthBlessingDef
  >;

export type LabyrinthRoomKind = 'combat' | 'event' | 'shop' | 'elite' | 'boss';

export interface LabyrinthRoomSpec {
  room: number; // 1..7
  kind: LabyrinthRoomKind;
  titleTh: string;
  subtitleTh: string;
  coinReward: number;
}

export const LABYRINTH_ROOMS: LabyrinthRoomSpec[] = [
  {
    room: 1,
    kind: 'combat',
    titleTh: 'ห้อง 1: ด่านหน้าสุญญากาศ',
    subtitleTh: 'ต่อสู้ทั่วไป · รับการ์ดบัฟหลังชนะ',
    coinReward: 60,
  },
  {
    room: 2,
    kind: 'combat',
    titleTh: 'ห้อง 2: ทางเดินเศษดารา',
    subtitleTh: 'ต่อสู้ทั่วไป · รับการ์ดบัฟหลังชนะ',
    coinReward: 75,
  },
  {
    room: 3,
    kind: 'event',
    titleTh: 'ห้อง 3: เหตุการณ์ปริศนาดาราจักร',
    subtitleTh: 'เลือกสุ่มรับการ์ดบัฟฟรี หรือฟื้นฟู HP +50%',
    coinReward: 50,
  },
  {
    room: 4,
    kind: 'shop',
    titleTh: 'ห้อง 4: ร้านค้าลับในเขาวงกต',
    subtitleTh: 'ใช้เหรียญเขาวงกตซื้อบัฟลดราคาหรือฟื้นฟูทีม',
    coinReward: 0,
  },
  {
    room: 5,
    kind: 'elite',
    titleTh: 'ห้อง 5: ผู้พิทักษ์ระดับแกร่ง I',
    subtitleTh: 'ศัตรูระดับแกร่ง · บัฟระดับสูง',
    coinReward: 100,
  },
  {
    room: 6,
    kind: 'elite',
    titleTh: 'ห้อง 6: ผู้พิทักษ์ระดับแกร่ง II',
    subtitleTh: 'ศัตรูระดับแกร่ง · บัฟระดับสูง',
    coinReward: 120,
  },
  {
    room: 7,
    kind: 'boss',
    titleTh: 'ห้อง 7: จ้าวเขาวงกตดาราจักร (BOSS)',
    subtitleTh: 'บอสสูงสุดประจำรอบเขาวงกต',
    coinReward: 200,
  },
];

export interface LabyrinthWeeklyMilestone {
  roomsRequired: number;
  titleTh: string;
  astralGems: number;
  starlightDust: number;
  relicEssence: number;
}

export const LABYRINTH_WEEKLY_MILESTONES: LabyrinthWeeklyMilestone[] = [
  {
    roomsRequired: 2,
    titleTh: 'ผ่านห้อง 2',
    astralGems: 120,
    starlightDust: 10,
    relicEssence: 10,
  },
  {
    roomsRequired: 4,
    titleTh: 'ผ่านห้อง 4',
    astralGems: 180,
    starlightDust: 15,
    relicEssence: 15,
  },
  {
    roomsRequired: 6,
    titleTh: 'ผ่านห้อง 6',
    astralGems: 250,
    starlightDust: 20,
    relicEssence: 25,
  },
  {
    roomsRequired: 7,
    titleTh: 'พิชิตบอสห้อง 7',
    astralGems: 450,
    starlightDust: 35,
    relicEssence: 40,
  },
];

export function rollBlessingChoices(owned: LabyrinthBlessingId[]): LabyrinthBlessingId[] {
  const pool = LABYRINTH_BLESSINGS.filter((b) => !owned.includes(b.id));
  const source = pool.length >= 3 ? pool : LABYRINTH_BLESSINGS;
  const shuffled = [...source].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3).map((b) => b.id);
}
