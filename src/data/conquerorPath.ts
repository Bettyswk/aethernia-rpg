export interface ConquerorMilestone {
  stageCode: string;
  titleTh: string;
  subtitleTh: string;
  rewardSummaryTh: string;
  gems: number;
  soulShards?: number;
  skillTomes?: number;
  summonTickets?: number;
  heroId?: string;
  free5StarSelectors?: number;
  weapon4StarBox?: boolean;
}

export const CONQUEROR_PATH_MILESTONES: ConquerorMilestone[] = [
  {
    stageCode: '1-2',
    titleTh: 'ผ่านด่าน 1-2: ก้าวแรกแห่งวิหารสุริยะ',
    subtitleTh: 'เปิดเส้นทางผู้พิชิตในบทที่ 1',
    rewardSummaryTh: '600 เพชรดารา + กล่องอาวุธ 4★ ประจำวิถี 1 ชิ้น',
    gems: 600,
    weapon4StarBox: true,
  },
  {
    stageCode: '1-5',
    titleTh: 'ผ่านด่าน 1-5: สยบอัศวินวาเลเรียน',
    subtitleTh: 'พิชิตบอสประจำบทที่ 1',
    rewardSummaryTh: 'ตัวละคร 5★ "ซิลเฟีย" ฟรี + 1,200 เพชรดารา',
    gems: 1200,
    heroId: 'sylphia',
  },
  {
    stageCode: '2-3',
    titleTh: 'ผ่านด่าน 2-3: ลึกเข้าสู่พงไพรมรกต',
    subtitleTh: 'เสริมแกร่งทีมนักผจญภัย',
    rewardSummaryTh: '800 เพชรดารา + 15 Skill Tomes + 20,000 Soul Shards',
    gems: 800,
    skillTomes: 15,
    soulShards: 20000,
  },
  {
    stageCode: '2-5',
    titleTh: 'ผ่านด่าน 2-5: ปลดปล่อยพฤกษาโบราณซิลวานัส',
    subtitleTh: 'พิชิตบอสประจำบทที่ 2',
    rewardSummaryTh: 'ตัวละคร 5★ "วัลแคน" ฟรี + 1,600 เพชรดารา',
    gems: 1600,
    heroId: 'vulcan',
  },
  {
    stageCode: '3-5',
    titleTh: 'ผ่านด่าน 3-5: ปิดผนึกจักรกลโอเมก้า-ไพรม์',
    subtitleTh: 'พิชิตบอสประจำบทที่ 3',
    rewardSummaryTh: 'ตัวละคร 5★ "อิเล็กตรา" ฟรี + 1,800 เพชรดารา',
    gems: 1800,
    heroId: 'electra',
  },
  {
    stageCode: '4-5',
    titleTh: 'ผ่านด่าน 4-5: พิชิตเคานต์มาลากอร์แห่งจันทราสีเลือด',
    subtitleTh: 'บทสรุปเส้นทางผู้พิชิตเอเธอร์เนีย',
    rewardSummaryTh: 'กล่องเลือก 5★ ฟรีอีก 1 ตัว + 2,000 เพชรดารา + 5 ตั๋วสุริยคราส',
    gems: 2000,
    free5StarSelectors: 1,
    summonTickets: 5,
  },
];
