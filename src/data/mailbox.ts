export interface MailReward {
  astralGems?: number;
  summonTickets?: number;
  gold?: number;
  starlightDust?: number;
  relicEssence?: number;
}

export interface MailItem {
  id: string;
  titleTh: string;
  senderTh: string;
  bodyTh: string;
  sentAt: number;
  read: boolean;
  claimed: boolean;
  rewards: MailReward;
}

export function createDefaultSystemMails(nowMs = Date.now()): MailItem[] {
  return [
    {
      id: 'mail_update_v13_rift',
      titleTh: 'ต้อนรับแพตช์ Ver 1.3 — เงาสะท้อนแห่งรอยแยกคู่ขนาน',
      senderTh: 'ทีมผู้พัฒนา Aethernia',
      bodyTh:
        'เปิดโหมด Endgame 2 ทีม "รอยแยกคู่ขนาน 8 ชั้น (24 ดาว)", ระบบกลุ่มดาวตัวซ้ำ C1–C6 ที่ส่งผลจริงในสนามรบ และหีบ AFK สะสมเวลาออฟไลน์จริงสูงสุด 12 ชั่วโมง! โปรดรับของขวัญต้อนรับแพตช์ 1,600 เพชรดารา + 10 ตั๋วดาราจักรได้เลยครับ',
      sentAt: nowMs + 2000,
      read: false,
      claimed: false,
      rewards: {
        astralGems: 1600,
        summonTickets: 10,
      },
    },
    {
      id: 'mail_update_v12_genesis',
      titleTh: 'ชดเชยอัปเดต Ver 1.2 — ยามดวงดาราหวนคืนสู่ปฐมกาล',
      senderTh: 'ทีมผู้พัฒนา Aethernia',
      bodyTh:
        'ต้อนรับการจุติของปฐมเทพี MYTHIC "แอสเทรีย", เนื้อเรื่องบทที่ 7 วิหารวงโคจรที่ศูนย์ พร้อมบอส 2 เฟส น็อกซ์ เอเทอร์นัม, เควสต์ตำนานปฐมเทพี และชุดทีมสำเร็จรูป 3 ช่อง! โปรดรับของขวัญฉลองอัปเดต 1,600 เพชรดารา + 10 ตั๋วดาราจักรได้เลยครับ',
      sentAt: nowMs + 1000,
      read: false,
      claimed: false,
      rewards: {
        astralGems: 1600,
        summonTickets: 10,
      },
    },
    {
      id: 'mail_welcome_v1',
      titleTh: 'จดหมายต้อนรับนักผจญภัยแห่งเอเธอร์เนีย',
      senderTh: 'สภาผู้จารึกดาราจักร',
      bodyTh:
        'ยินดีต้อนรับสู่โลกแห่ง Aethernia! ขอขอบคุณที่ร่วมออกเดินทางไปกับเหล่าวีรชนทั้ง 4 ฝ่าย โปรดรับของขวัญต้อนรับชุดนี้เพื่อใช้อัญเชิญตัวละคร 5★ ที่คุณชื่นชอบและเริ่มต้นการสำรวจ!',
      sentAt: nowMs - 3600_000,
      read: false,
      claimed: false,
      rewards: {
        astralGems: 1000,
        summonTickets: 5,
      },
    },
    {
      id: 'mail_update_labyrinth_v1',
      titleTh: 'อัปเดตใหญ่: เขาวงกตดาราจักร & สำรวจโลก 2.5D',
      senderTh: 'ทีมผู้พัฒนา Aethernia',
      bodyTh:
        'เปิดให้เล่นโหมด Endgame "เขาวงกตดาราจักร 7 ห้อง", ระบบแท่นเชื่อมพลัง, กาชาดาวตก HSR และหอสมุดจารึกแล้ววันนี้! ขอให้สนุกกับการจัดทีมและรับรางวัลชดเชยอัปเดตได้เลยครับ',
      sentAt: nowMs,
      read: false,
      claimed: false,
      rewards: {
        astralGems: 500,
        starlightDust: 30,
        relicEssence: 20,
      },
    },
  ];
}

export function mergeMissingSystemMails(
  existing: MailItem[],
  deletedIds: string[],
): MailItem[] {
  const existingIds = new Set(existing.map((m) => m.id));
  const deletedSet = new Set(deletedIds);
  const defaults = createDefaultSystemMails();
  const toAdd = defaults.filter((m) => !existingIds.has(m.id) && !deletedSet.has(m.id));
  return toAdd.length > 0 ? [...toAdd, ...existing] : existing;
}

export function hasMailRewards(r: MailReward): boolean {
  return Boolean(
    (r.astralGems && r.astralGems > 0) ||
      (r.summonTickets && r.summonTickets > 0) ||
      (r.gold && r.gold > 0) ||
      (r.starlightDust && r.starlightDust > 0) ||
      (r.relicEssence && r.relicEssence > 0),
  );
}
