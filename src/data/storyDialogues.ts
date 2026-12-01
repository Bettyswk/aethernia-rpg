import type { CutsceneId } from './cutscenes';

export type DialogueSpeakerRole = 'mc' | 'hero' | 'boss' | 'narrator';
export type DialogueSide = 'left' | 'right' | 'center';

export interface StoryDialogueLine {
  speakerRole: DialogueSpeakerRole;
  speakerName: string; // For 'mc', overridden live by player's mcName
  heroId?: string;
  bossImage?: string;
  side: DialogueSide;
  text: string;
}

export interface StoryDialogueScript {
  id: CutsceneId;
  stageCode?: string;
  titleTh: string;
  subtitleTh: string;
  background: string;
  bossPreviewImage?: string;
  lines: StoryDialogueLine[];
}

export const STORY_DIALOGUES: Record<CutsceneId, StoryDialogueScript> = {
  prologue: {
    id: 'prologue',
    titleTh: 'บทนำ: ตื่นรู้แห่งคัมภีร์ไร้หน้า',
    subtitleTh: 'จุดเริ่มต้นของการเดินทาง ณ ซากวิหารสุริยัน',
    background: '/assets/backgrounds/bg_chapter1.png',
    lines: [
      {
        speakerRole: 'narrator',
        speakerName: 'บันทึกดาราจักร',
        side: 'center',
        text: 'เมื่อสุริยคราสทมิฬฉีกกระชากมงกุฎปฐมธาตุออกเป็นเสี่ยงๆ รอยแยกสุญญากาศได้กลืนกินแผ่นดินเอเธอร์เนีย... ท่ามกลางซากวิหารร้าง ดวงตาของผู้จารึกพันธสัญญาคนใหม่ได้ลืมตื่นขึ้นพร้อมตะเกียงทองคำและคัมภีร์ไร้หน้า',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ที่นี่คือวิหารสุริยันอย่างนั้นหรือ... คัมภีร์เล่มนี้กำลังส่องแสงตอบรับพลังงานธาตุรอบตัวอยู่เลย',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ลูเซียนา',
        heroId: 'luciana',
        side: 'right',
        text: 'ระวังตัวด้วย! อสูรจากรอยแยกกำลังบุกเข้ามาแล้ว ถอยไปอยู่หลังโล่แห่งรุ่งอรุณของข้าก่อน!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ไม่ต้องห่วง ข้าจะใช้พลังแห่งคัมภีร์ไร้หน้าเชื่อมพันธสัญญาและนำทางแสงสว่างให้พวกเจ้าเอง!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เคเลบ',
        heroId: 'caleb',
        side: 'right',
        text: 'ฮ่าๆ! ใจเด็ดดีนี่คู่หู! ถ้างั้นมาทดสอบพลังของพวกเรากับเจ้าพวกอสูรเงาหมอกตรงหน้ากันเลย!',
      },
    ],
  },

  boss_1: {
    id: 'boss_1',
    stageCode: '1-5',
    titleTh: 'บทที่ 1-5: จอมทัพผู้หลงทางแห่งสุริยัน',
    subtitleTh: 'เผชิญหน้าจอมทัพวาเลเรียน ณ ประตูวิหารทองคำ',
    background: '/assets/backgrounds/bg_chapter1.png',
    bossPreviewImage: '/assets/enemies/boss_valerian.png',
    lines: [
      {
        speakerRole: 'boss',
        speakerName: 'จอมทัพวาเลเรียน',
        bossImage: '/assets/enemies/boss_valerian.png',
        side: 'right',
        text: 'หยุดอยู่ตรงนั้น! ไม่มีผู้ใดได้รับอนุญาตให้ก้าวผ่านประตูแห่งสุริยัน ตราบใดที่เกราะทองคำของข้ายังคงตั้งตระหง่าน!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ท่านวาเลเรียน! ดวงตาของท่านถูกหมอกสุญญากาศครอบงำอยู่ วิหารแห่งนี้ไม่ได้ถูกพวกเรารุกรานนะ!',
      },
      {
        speakerRole: 'boss',
        speakerName: 'จอมทัพวาเลเรียน',
        bossImage: '/assets/enemies/boss_valerian.png',
        side: 'right',
        text: 'คำลวงของผู้บุกรุก! หากเจ้าคิดจะผ่านไป จงพิสูจน์ด้วยคมดาบและทำลายเกราะแห่งปณิธานของข้าให้ได้เสียก่อน!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ถ้าคำพูดส่งไปไม่ถึง... พวกเราก็คงต้องปลดปล่อยท่านจากคำสาปสุญญากาศด้วยการต่อสู้ครั้งนี้แล้วล่ะ!',
      },
    ],
  },

  boss_2: {
    id: 'boss_2',
    stageCode: '2-5',
    titleTh: 'บทที่ 2-5: เสียงเพรียกจากราชันย์พงไพร',
    subtitleTh: 'เผชิญหน้าราชันย์พงไพรซิลวานัส ณ ใจกลางป่าบรรพกาล',
    background: '/assets/backgrounds/bg_chapter2.png',
    bossPreviewImage: '/assets/enemies/boss_sylvanus.png',
    lines: [
      {
        speakerRole: 'boss',
        speakerName: 'ราชันย์พงไพรซิลวานัส',
        bossImage: '/assets/enemies/boss_sylvanus.png',
        side: 'right',
        text: 'ผู้ถือตะเกียงจากแดนไกล... รากไม้บรรพกาลกำลังกรีดร้องเพราะพิษแห่งสุญญากาศ เหตุใดเจ้าจึงนำเปลวเพลิงเข้ามาในผืนป่าศักดิ์สิทธิ์?',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ท่านซิลวานัส แสงจากตะเกียงนี้ไม่ใช่ไฟทำลายล้าง แต่คือแสงบริสุทธิ์ที่จะช่วยชำระล้างพิษออกจากพฤกษาโลก!',
      },
      {
        speakerRole: 'boss',
        speakerName: 'ราชันย์พงไพรซิลวานัส',
        bossImage: '/assets/enemies/boss_sylvanus.png',
        side: 'right',
        text: 'งั้นจงรับบททดสอบแห่งผืนป่าเสีย! หากเจ้าทนต่อหนามพฤกษาและแรงพิโรธแห่งธรรมชาติได้ ข้าจะยอมรับพันธสัญญาของเจ้า!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'เตรียมรับมือให้ดีทุกคน! พวกเราจะผ่านบททดสอบของราชันย์พงไพรและฟื้นฟูป่านี้ให้กลับมาสงบสุขให้ได้!',
      },
    ],
  },

  boss_3: {
    id: 'boss_3',
    stageCode: '3-5',
    titleTh: 'บทที่ 3-5: ผู้พิทักษ์แกนจักรกลดารา',
    subtitleTh: 'เผชิญหน้าโอเมก้า-ไพรม์ ณ หอคอยจักรกลไอน้ำ',
    background: '/assets/backgrounds/bg_chapter3.png',
    bossPreviewImage: '/assets/enemies/boss_omega.png',
    lines: [
      {
        speakerRole: 'boss',
        speakerName: 'โอเมก้า-ไพรม์',
        bossImage: '/assets/enemies/boss_omega.png',
        side: 'right',
        text: '[ตรวจพบสิ่งมีชีวิตไม่ระบุสิทธิ์] โปรโตคอลป้องกันแกนพลังงานดาราทำงาน... เริ่มการกำจัดผู้บุกรุกใน 3... 2... 1...',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ระบบควบคุมของโอเมก้า-ไพรม์ถูกไวรัสสุญญากาศแทรกแซงจนเห็นพวกเราเป็นศัตรูไปแล้ว!',
      },
      {
        speakerRole: 'boss',
        speakerName: 'โอเมก้า-ไพรม์',
        bossImage: '/assets/enemies/boss_omega.png',
        side: 'right',
        text: '[คำเตือน] กำลังชาร์จลำแสงปืนใหญ่อาร์คดารา... เป้าหมายล็อกสมบูรณ์ ไม่มีทางหลบหนี',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'เล็งไปที่แกนกลางเพื่อทำลายเกราะป้องกันตอนมันกำลังชาร์จพลังงาน! ลุยเลย!',
      },
    ],
  },

  boss_4: {
    id: 'boss_4',
    stageCode: '4-5',
    titleTh: 'บทที่ 4-5: ศึกตัดสินใต้เงาสุริยคราส',
    subtitleTh: 'เผชิญหน้าจ้าวเงาจันทรามาลากอร์ ณ วิหารเงาต้องสาป',
    background: '/assets/backgrounds/bg_chapter4.png',
    bossPreviewImage: '/assets/enemies/boss_malakor.png',
    lines: [
      {
        speakerRole: 'boss',
        speakerName: 'จ้าวเงามาลากอร์',
        bossImage: '/assets/enemies/boss_malakor.png',
        side: 'right',
        text: 'ในที่สุดเจ้าก็เดินทางมาถึงสุดปลายเงาจนได้นะ ผู้จารึกพันธสัญญา... แสงตะเกียงริบหรี่แค่นั้นคิดจะต้านทานรัตติกาลนิรันดร์ของข้าอย่างนั้นหรือ?',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'มาลากอร์! เจ้าคือต้นเหตุที่ทำให้มงกุฎปฐมธาตุแตกร้าวและปลดปล่อยรอยแยกสุญญากาศไปทั่วเอเธอร์เนีย!',
      },
      {
        speakerRole: 'boss',
        speakerName: 'จ้าวเงามาลากอร์',
        bossImage: '/assets/enemies/boss_malakor.png',
        side: 'right',
        text: 'แสงสว่างล้วนนำมาซึ่งความวุ่นวาย มีเพียงความมืดอันเงียบสงัดเท่านั้นที่เป็นนิรันดร์ จงจมลงสู่อาณาเขตเงาจันทราไปพร้อมกับคัมภีร์ของเจ้าเสียเถิด!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ไม่ว่าความมืดจะลึกแค่ไหน ตราบใดที่พวกพ้องและแสงดารายังส่องสว่าง พวกเราจะไม่มีวันยอมแพ้! ปิดฉากศึกนี้กันเถอะ!',
      },
    ],
  },
};

export const STORY_DIALOGUE_ORDER: CutsceneId[] = [
  'prologue',
  'boss_1',
  'boss_2',
  'boss_3',
  'boss_4',
];
