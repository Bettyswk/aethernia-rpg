export type FactionId = 'solarion' | 'sylvan' | 'astral' | 'umbral';
export type ElementId =
  | 'fire'
  | 'water'
  | 'wind'
  | 'earth'
  | 'lightning'
  | 'ice'
  | 'light'
  | 'dark';
export type PathId =
  | 'vanguard'
  | 'striker'
  | 'marksman'
  | 'arcanist'
  | 'reaver'
  | 'sovereign'
  | 'warden';

export type WeaponType =
  | 'greatsword'
  | 'blade'
  | 'polearm'
  | 'ranged'
  | 'catalyst';

export interface HeroDefinition {
  id: string;
  name: string;
  titleTh: string;
  faction: FactionId;
  element: ElementId;
  path: PathId;
  colorHex: number;
  accentHex: number;
  cssColor: string;
  attackIntervalMs: number;
  atkMultiplier: number;
  stopDistance: number;
}

export const FACTIONS: Record<FactionId, { nameTh: string; color: string }> = {
  solarion: { nameTh: 'จักรวรรดิสุริยะ', color: 'text-amber-300' },
  sylvan: { nameTh: 'ภาคีพงไพร', color: 'text-emerald-300' },
  astral: { nameTh: 'หอคอยดารา', color: 'text-violet-300' },
  umbral: { nameTh: 'พันธสัญญาเงา', color: 'text-rose-300' },
};

export const ELEMENTS: Record<ElementId, { nameTh: string }> = {
  fire: { nameTh: 'ไฟ' },
  water: { nameTh: 'น้ำ' },
  wind: { nameTh: 'ลม' },
  earth: { nameTh: 'ดิน' },
  lightning: { nameTh: 'สายฟ้า' },
  ice: { nameTh: 'น้ำแข็ง' },
  light: { nameTh: 'แสง' },
  dark: { nameTh: 'มืด' },
};

export const PATHS: Record<PathId, { nameTh: string }> = {
  vanguard: { nameTh: 'ผู้พิทักษ์' },
  striker: { nameTh: 'ผู้ทำลาย' },
  marksman: { nameTh: 'ศรสังหาร' },
  arcanist: { nameTh: 'จอมเวท' },
  reaver: { nameTh: 'เงาสังหาร' },
  sovereign: { nameTh: 'ราชันย์' },
  warden: { nameTh: 'ผู้เยียวยา' },
};

export const WEAPON_TYPES: Record<
  WeaponType,
  { nameTh: string; shortTh: string; colorClass: string; badgeClass: string }
> = {
  greatsword: {
    nameTh: 'ดาบใหญ่ / อาวุธหนัก',
    shortTh: 'ดาบใหญ่',
    colorClass: 'text-amber-300',
    badgeClass: 'border-amber-400/45 bg-amber-950/60 text-amber-200',
  },
  blade: {
    nameTh: 'ดาบเล็ก / มีด',
    shortTh: 'ดาบเล็ก',
    colorClass: 'text-rose-300',
    badgeClass: 'border-rose-400/45 bg-rose-950/60 text-rose-200',
  },
  polearm: {
    nameTh: 'หอก / เคียว',
    shortTh: 'หอก/เคียว',
    colorClass: 'text-cyan-300',
    badgeClass: 'border-cyan-400/45 bg-cyan-950/60 text-cyan-200',
  },
  ranged: {
    nameTh: 'ธนู / ปืน',
    shortTh: 'ธนู/ปืน',
    colorClass: 'text-emerald-300',
    badgeClass: 'border-emerald-400/45 bg-emerald-950/60 text-emerald-200',
  },
  catalyst: {
    nameTh: 'สื่อเวท',
    shortTh: 'สื่อเวท',
    colorClass: 'text-violet-300',
    badgeClass: 'border-violet-400/45 bg-violet-950/60 text-violet-200',
  },
};

export const STARTER_HEROES: HeroDefinition[] = [
  {
    id: 'aurelius',
    name: 'Aurelius',
    titleTh: 'อัศวินแสง',
    faction: 'solarion',
    element: 'light',
    path: 'vanguard',
    colorHex: 0xf59e0b,
    accentHex: 0xfef3c7,
    cssColor: '#f59e0b',
    attackIntervalMs: 1100,
    atkMultiplier: 1.0,
    stopDistance: 26,
  },
  {
    id: 'lyra',
    name: 'Lyra',
    titleTh: 'พรานวายุ',
    faction: 'sylvan',
    element: 'wind',
    path: 'marksman',
    colorHex: 0x10b981,
    accentHex: 0xd1fae5,
    cssColor: '#10b981',
    attackIntervalMs: 920,
    atkMultiplier: 0.9,
    stopDistance: 46,
  },
  {
    id: 'vesper',
    name: 'Vesper',
    titleTh: 'จอมเวทดารา',
    faction: 'astral',
    element: 'fire',
    path: 'arcanist',
    colorHex: 0x8b5cf6,
    accentHex: 0xede9fe,
    cssColor: '#8b5cf6',
    attackIntervalMs: 1350,
    atkMultiplier: 1.35,
    stopDistance: 66,
  },
];

export interface MonsterTemplate {
  nameTh: string;
  element: ElementId;
  colorHex: number;
  eyeHex: number;
  size: number;
}

export const MONSTER_TEMPLATES: MonsterTemplate[] = [
  { nameTh: 'สไลม์มรกต', element: 'earth', colorHex: 0x22c55e, eyeHex: 0x052e16, size: 16 },
  { nameTh: 'ก็อบลินเพลิง', element: 'fire', colorHex: 0xef4444, eyeHex: 0xfef08a, size: 18 },
  { nameTh: 'ภูตน้ำแข็ง', element: 'ice', colorHex: 0x38bdf8, eyeHex: 0xf8fafc, size: 17 },
  { nameTh: 'วิญญาณเงา', element: 'dark', colorHex: 0xc026d3, eyeHex: 0xfde047, size: 19 },
];
