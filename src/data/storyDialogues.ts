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

  boss_5_mid: {
    id: 'boss_5_mid',
    stageCode: '5-5',
    titleTh: 'บทที่ 5-5: เหมันต์และบทเพลงกลางหอคอยดารา',
    subtitleTh: 'คัสซานดราและเซราฟินปรากฏตัวช่วยผู้จารึก ณ หอสังเกตการณ์ชั้นกลาง',
    background: '/assets/ui/bg_chapter5.png',
    bossPreviewImage: '/assets/enemies/boss_tower_warden.png',
    lines: [
      {
        speakerRole: 'narrator',
        speakerName: 'บันทึกดาราจักร',
        side: 'center',
        text: 'หลังพิชิตจ้าวเงามาลากอร์ แรงสั่นสะเทือนจาก "หอคอยพิทักษ์ดาราจักร (Astral Bastion)" ได้เปิดเส้นทางสู่ชั้นบรรยากาศเบื้องบน ทว่าทันทีที่ก้าวเข้าสู่หอสังเกตการณ์ชั้นกลาง ฝูงจักรกลผลึกดาวตกกลับล้อมกรอบผู้จารึกไว้ทุกทิศทาง!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ม่านพลังปริซึมของหอคอยกำลังปิดทางหนีทั้งหมด! ถ้าปล่อยให้พวกมันชาร์จลำแสงพร้อมกัน ทีมของเราจะแย่แน่!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'คัสซานดรา',
        heroId: 'cassandra',
        side: 'right',
        text: 'หยุดอยู่ตรงนั้นแหละ พวกเศษจักรกลไร้ระเบียบ... "พายุเหมันต์นิรันดร์" จงแช่แข็งวงโคจรของพวกมันให้สิ้นซาก!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เซราฟิน',
        heroId: 'seraphine',
        side: 'right',
        text: 'ไม่เป็นไรแล้วค่ะ ผู้จารึก! บทเพลงประสานแสงของเซราฟินจะเติมพลังให้ทีมของท่านเอง พวกเราจับตามองหอคอยนี้มานานแล้วค่ะ',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'คัสซานดรา กับ เซราฟิน... ขอบคุณมากที่มาช่วยได้ทันเวลา! ถ้างั้นพวกเราร่วมมือกันฝ่าหอสังเกตการณ์ชั้นกลางนี้ไปให้ได้เถอะ!',
      },
    ],
  },

  boss_5: {
    id: 'boss_5',
    stageCode: '5-10',
    titleTh: 'บทที่ 5-10: คำพิพากษาแห่งผู้พิทักษ์หอคอยดารา',
    subtitleTh: 'เผชิญหน้าผู้พิทักษ์หอคอยดาราจักร ณ ยอดบัลลังก์ดารา',
    background: '/assets/ui/bg_chapter5.png',
    bossPreviewImage: '/assets/enemies/boss_tower_warden.png',
    lines: [
      {
        speakerRole: 'boss',
        speakerName: 'ผู้พิทักษ์หอคอยดาราจักร',
        bossImage: '/assets/enemies/boss_tower_warden.png',
        side: 'right',
        text: 'ตรวจพบผู้ถือคัมภีร์ไร้หน้า... ตามบัญชาบรรพกาล ผู้ใดมิอาจผ่านบททดสอบแห่งปริซึมดาราจักร ย่อมไม่มีสิทธิ์ก้าวเข้าสู่รังมังกรนิรันดร์!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'คัสซานดรา',
        heroId: 'cassandra',
        side: 'left',
        text: 'ระวังโล่ปริซึมของมันด้วย ผู้จารึก พลังเวทของหอคอยทั้งหมดกำลังไหลรวมไปที่แกนกลาง ถ้าทำลายเกราะขาวมันได้ ข้าจะแช่แข็งจังหวะสวนกลับให้เอง',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เซราฟิน',
        heroId: 'seraphine',
        side: 'left',
        text: 'ทุกคนพร้อมนะคะ! ให้ซิมโฟนีแห่งแสงสวรรค์นำทางพวกเราทะลวงยอดหอคอยแห่งนี้ไปกันเถอะ!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'เพื่อฟื้นฟูมงกุฎปฐมธาตุและเปิดประตูสู่บทสุดท้าย... พวกเราจะผ่านบททดสอบของท่านให้ดู ผู้พิทักษ์หอคอย!',
      },
    ],
  },

  boss_6_mid: {
    id: 'boss_6_mid',
    stageCode: '6-5',
    titleTh: 'บทที่ 6-5: คมมีดเงา ณ ประตูมังกรสุญญากาศ',
    subtitleTh: 'เรเวนปรากฏตัวแหวกวงล้อมเนบิวลาช่วยผู้จารึกในยามวิกฤต',
    background: '/assets/ui/bg_chapter6.png',
    bossPreviewImage: '/assets/enemies/boss_astral_dragon.png',
    lines: [
      {
        speakerRole: 'narrator',
        speakerName: 'บันทึกดาราจักร',
        side: 'center',
        text: 'เหนือยอดหอคอยพิทักษ์ดาราจักรคือ "รังมังกรดาราจักรนิรันดร์ (Eternal Dragon Sanctum)" ดินแดนแห่งเนบิวลาสีทองและเปลวเพลิงอวกาศ ทันใดนั้น ไวเวิร์นเนบิวลาขนาดมหึมาก็โฉบลงมาจากฟ้าพร้อมแรงกดดันระดับหายนะ!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'แรงกดดันพลังมังกรตรงประตูนี้หนักหน่วงเกินไป... เกราะของพวกเรากำลังจะรับไม่ไหวแล้ว!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เรเวน',
        heroId: 'raven',
        side: 'right',
        text: 'ช้าเกินไปนะ... ก้มหัวลงซะ! — คมมีดสุญญากาศปลิดวิญญาณ!',
      },
      {
        speakerRole: 'narrator',
        speakerName: 'บันทึกดาราจักร',
        side: 'center',
        text: 'ประกายดาบเงาสีม่วงครามพุ่งตัดผ่านคลื่นเปลวเพลิงในเสี้ยววินาที แหวกทางรอดให้ผู้จารึกก่อนที่ร่างในผ้าคลุมรัตติกาลจะลงมายืนเคียงข้าง',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เรเวน',
        heroId: 'raven',
        side: 'right',
        text: 'ข้าชื่อเรเวน... คัสซานดรากับเซราฟินบอกไว้แล้วว่าเจ้ากำลังมุ่งหน้าไปหามังกรดาราจักร อย่าเพิ่งมาตายตรงประตูทางเข้าก็แล้วกัน ผู้จารึก',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ขอบคุณมาก เรเวน! ตอนนี้พวกเรามีทั้งแสง เหมันต์ และเงาอยู่พร้อมหน้าแล้ว — ลุยฝ่าประตูมังกรกันเลย!',
      },
    ],
  },

  boss_6: {
    id: 'boss_6',
    stageCode: '6-10',
    titleTh: 'บทที่ 6-10: มังกรดาราจักรนิรันดร์และชะตากรรมเอเธอร์เนีย',
    subtitleTh: 'ศึกตัดสินสูงสุด ณ ใจกลางรังมังกรดาราจักรนิรันดร์',
    background: '/assets/ui/bg_chapter6.png',
    bossPreviewImage: '/assets/enemies/boss_astral_dragon.png',
    lines: [
      {
        speakerRole: 'boss',
        speakerName: 'มังกรดาราจักรนิรันดร์',
        bossImage: '/assets/enemies/boss_astral_dragon.png',
        side: 'right',
        text: 'โฮกกกก!! มนุษย์ตัวจ้อยผู้ถือคัมภีร์ไร้หน้า... เจ้ากล้าก้าวเข้ามารบกวนการหลับใหลของข้าผู้พิทักษ์เศษเสี้ยวสุดท้ายแห่งมงกุฎปฐมธาตุเชียวหรือ!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เซราฟิน',
        heroId: 'seraphine',
        side: 'left',
        text: 'เศษเสี้ยวมงกุฎชิ้นสุดท้ายกำลังส่องแสงอยู่ในอกของมังกรตนนั้นค่ะ! แต่พลังสุญญากาศกำลังทำให้มันคลุ้มคลั่ง!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เรเวน',
        heroId: 'raven',
        side: 'left',
        text: 'ถ้าอย่างนั้นก็ไม่มีทางเลือกอื่น นอกจากฟันโซ่ตรวนสุญญากาศบนตัวมันให้ขาดสะบั้น... ลุยให้สุดแรงไปเลย!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'คัสซานดรา',
        heroId: 'cassandra',
        side: 'left',
        text: 'นี่คือศึกตัดสินชะตากรรมของเอเธอร์เนียทั้งหมด... แสดงพลังของพวกเราให้ทั้งดาราจักรได้เห็นกันเถอะ ผู้จารึก!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ในนามแห่งคัมภีร์ไร้หน้าและสหายทุกคนที่ร่วมเดินทางมา... จงสยบลงเถิด มังกรดาราจักรนิรันดร์!',
      },
    ],
  },
  astrea_q1: {
    id: 'astrea_q1',
    titleTh: 'บทตำนานปฐมเทพี ๑: เสียงเรียกจากวงโคจรที่ศูนย์',
    subtitleTh: 'เควสต์แอสเทรีย · ด่านที่ 1/4',
    background: '/assets/backgrounds/bg_chapter4.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'เซราฟิน',
        heroId: 'seraphine',
        side: 'left',
        text: 'ผู้จารึกคะ! แสงดาราบนยอดหอคอยกำลังสั่นสะเทือนอย่างรุนแรง... นี่คือสัญญาณการตื่นขึ้นของ "ปฐมเทพีแอสเทรีย" ค่ะ!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เรเวน',
        heroId: 'raven',
        side: 'right',
        text: 'เงาจากรอยแยกสุริยคราสกำลังแห่กันเข้าไปในวิหารวงโคจรที่ศูนย์... ถ้าไม่รีบไป ผนึกเอกภพโบราณอาจแตกสลายได้นะ',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'พวกเราต้องไปพบเธอให้ได้! เซราฟิน เรเวน เตรียมตัวเข้าสู่ประตูวงโคจรที่ศูนย์!',
      },
    ],
  },
  astrea_q2: {
    id: 'astrea_q2',
    titleTh: 'บทตำนานปฐมเทพี ๒: ความทรงจำแห่งผนึกเอกภพ',
    subtitleTh: 'เควสต์แอสเทรีย · ด่านที่ 2/4',
    background: '/assets/backgrounds/bg_chapter4.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'แอสเทรีย',
        heroId: 'astrea',
        side: 'right',
        text: 'หมื่นปีก่อน ข้าใช้หอก "อัสตรัม เอเทอร์นัม" แยกแสงแรกออกจากความว่างเปล่า เพื่อสร้างวงโคจรให้โลกเอเธอร์เนียถือกำเนิด...',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เซราฟิน',
        heroId: 'seraphine',
        side: 'left',
        text: 'แต่การผนึกความมืดปฐมกาลไว้ในวิหารแห่งนี้ ทำให้ท่านต้องเฝ้ารักษาสมดุลอยู่เพียงลำพังมานับหมื่นปีเลยหรือคะ...',
      },
      {
        speakerRole: 'hero',
        speakerName: 'แอสเทรีย',
        heroId: 'astrea',
        side: 'right',
        text: 'จงยืนเคียงข้างข้า ผู้จารึก... พิสูจน์ให้ข้าเห็นว่าสายสัมพันธ์ของพวกเจ้าแข็งแกร่งพอจะทลายเงาสุริยคราส!',
      },
    ],
  },
  astrea_q3: {
    id: 'astrea_q3',
    titleTh: 'บทตำนานปฐมเทพี ๓: คมหอกแหวกม่านสุญญากาศ',
    subtitleTh: 'เควสต์แอสเทรีย · ด่านที่ 3/4',
    background: '/assets/backgrounds/bg_chapter4.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'เรเวน',
        heroId: 'raven',
        side: 'left',
        text: 'ศัตรูพวกนี้ดูดกลืนแสงรอบตัวไปหมดแล้ว! ลำพังคมมีดธรรมดาฟันเกราะมันแทบไม่เข้าเลย!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'แอสเทรีย',
        heroId: 'astrea',
        side: 'right',
        text: 'ปล่อยให้เป็นหน้าที่ของข้าเอง... เมื่อปฏิกิริยาธาตุประสานกัน หอกปฐมกาลจะฉีกม่านดาราและทลายเกราะของพวกมันให้สิ้นซาก!',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'ทุกคนประสานธาตุเปิดทางให้แอสเทรีย! ลุยเลย!',
      },
    ],
  },
  astrea_q4: {
    id: 'astrea_q4',
    titleTh: 'บทตำนานปฐมเทพี ๔: ลำนำแห่งวงโคจรที่ศูนย์',
    subtitleTh: 'เควสต์แอสเทรีย · ด่านสุดท้าย 4/4',
    background: '/assets/backgrounds/bg_chapter4.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'แอสเทรีย',
        heroId: 'astrea',
        side: 'right',
        text: 'ในที่สุด... ร่างเงาสุริยคราสที่กักขังวงโคจรที่ศูนย์ก็ถูกชำระล้างแล้ว ขอบคุณเจ้ามาก ผู้จารึก',
      },
      {
        speakerRole: 'hero',
        speakerName: 'เซราฟิน',
        heroId: 'seraphine',
        side: 'left',
        text: 'ดวงดาวบนท้องฟ้ากลับมาส่องประกายงดงามยิ่งกว่าเดิมอีกค่ะ! ท่านแอสเทรีย... จากนี้ไปท่านไม่ต้องอยู่คนเดียวอีกแล้วนะคะ',
      },
      {
        speakerRole: 'hero',
        speakerName: 'แอสเทรีย',
        heroId: 'astrea',
        side: 'right',
        text: 'ขอมอบนาม "พยานแห่งปฐมกาล" ให้แก่เจ้า... ไม่ว่าวงโคจรจะหมุนไปอีกกี่พันปี ข้าจะร่วมเดินทางเคียงข้างเจ้าตลอดไป!',
      },
    ],
  },

  // =========================================================================
  // CHAPTER 8: กระจกเงาแห่งกาลเวลาที่พังทลาย (8-1 .. 8-10 & Post-Credit)
  // =========================================================================
  ch8_part1: {
    id: 'ch8_part1',
    stageCode: '8-1',
    titleTh: 'บทที่ 8-1 ถึง 8-3: ร่องลึกอะบิสซัล & ผู้พิพากษาดาวดับ',
    subtitleTh: 'คำเตือน 72 ชั่วโมง และการเผชิญหน้ากับซิริอุส',
    background: '/assets/backgrounds/bg_abyssal_trench.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'ออโรรา',
        heroId: 'aurora',
        side: 'left',
        text: 'ผู้จารึก! ผลึกความทรงจำจากวิหารวงโคจรกำลังสั่นรุนแรง... นาฬิกาแห่งหอคอยโครนอสแจ้งเตือนแล้วว่าเส้นเวลาของเรามีเวลาเหลืออีกเพียง 72 ชั่วโมง ก่อนที่รอยแยกคู่ขนานจะกลืนโลกทั้งใบ!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ไค',
        heroId: 'kai',
        side: 'right',
        text: 'แฮ่กๆ! ขอโทษที่มาช้าครับ! ผมเพิ่งหนีตายขึ้นมาจากร่องลึกอะบิสซัล — มีนักธนูปริศนาสวมผ้าคลุมสีเงิน-ม่วงบุกไล่ล่าพวกอสูรสุญญากาศ แถมยังเล็งมาที่แอสเทรียด้วย!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ซิริอุส',
        heroId: 'sirius',
        side: 'right',
        text: 'หยุดอยู่ตรงนั้น... แอสเทรีย ในเส้นเวลาของข้า "เจ้า" คือผู้ที่แช่แข็งดวงดาวทั้งจักรวาลและกลายเป็นจักรพรรดินีน้ำแข็งไร้กาล! ทำไมข้าต้องเชื่อว่าเส้นเวลานี้จะไม่ซ้ำรอยเดิม?',
      },
      {
        speakerRole: 'hero',
        speakerName: 'แอสเทรีย',
        heroId: 'astrea',
        side: 'left',
        text: 'เงาสะท้อนของข้าในเส้นเวลาที่ล่มสลายงั้นหรือ... ซิริอุส จงมองคัมภีร์ไร้หน้าในมือผู้จารึกคนนี้ให้ดี ข้าจะไม่ยอมให้เงาของตนเองทำลายโลกนี้เด็ดขาด!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ลอเรไล',
        heroId: 'lorelei',
        side: 'left',
        text: 'วางธนูลงก่อนเถอะค่ะท่านซิริอุส เสียงเพลงของข้าสัมผัสได้ว่าความโกรธของท่านเกิดจากความสูญเสีย... หากเราไม่ร่วมมือกันตอนนี้ นครจมสมุทรอะบิสซัลจะพังทลายเป็นแห่งแรก',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ซิริอุส',
        heroId: 'sirius',
        side: 'right',
        text: '...ก็ได้ ข้าจะยอมร่วมมือชั่วคราวจนกว่าจะถึงบัลลังก์กระจกเงา แต่หากแอสเทรียสูญเสียการควบคุมแม้แต่วินาทีเดียว ศรออบลิเวียนของข้าจะไม่ลังเล!',
      },
    ],
  },

  ch8_part2: {
    id: 'ch8_part2',
    stageCode: '8-5',
    titleTh: 'บทที่ 8-4 ถึง 8-8: เส้นเวลาคู่ขนาน & แผนแยกทีม A / B',
    subtitleTh: 'การบุกโจมตีของจักรพรรดินีแอสเทรียและมอร์เดร็ด',
    background: '/assets/backgrounds/bg_shattered_mirror_p1.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'ไอริส',
        heroId: 'iris',
        side: 'left',
        text: 'ดูภาพวาดที่กรอบของฉันสะท้อนออกมาสิ! เส้นเวลาคู่ขนานกำลังซ้อนทับกันเป็นสองห้องมิติ — จักรพรรดินีแอสเทรียกำลังใช้หอคอยโครนอสเป็นสมอตรึงเวลา!',
      },
      {
        speakerRole: 'boss',
        speakerName: 'จักรพรรดินีแอสเทรีย (Hollow Empress)',
        bossImage: '/assets/characters/astrea_cutin.png',
        side: 'right',
        text: 'ช่างน่าสมเพช... แอสเทรียในเส้นเวลานี้ยังคงเชื่อใจมนุษย์อยู่อีกหรือ มอร์เดร็ด จงกางม่านสุญญากาศปิดทางหนีของพวกมันเสีย!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'มอร์เดร็ด',
        heroId: 'mordred',
        side: 'right',
        text: 'หึ... เศษแกนกลางเวลาใกล้จะสมบูรณ์แล้ว จักรพรรดินี ข้าจะถ่วงเวลาพวกมันให้เอง',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'left',
        text: 'เราต้องแยกกำลังออกเป็น 2 ทีม! ทีม B (ออโรรา, ลอเรไล, ไอริส, ไค) ไปตรึงสมอเวลาที่หอคอยโครนอส ส่วนทีม A (ข้า, แอสเทรีย, ซิริอุส) จะบุกทะลวงสู่บัลลังก์กระจกเงา!',
      },
    ],
  },

  ch8_finale: {
    id: 'ch8_finale',
    stageCode: '8-10',
    titleTh: 'บทที่ 8-9 ถึง 8-10: 26 กลุ่มดาวผสานสุริยคราสทลายมิติ',
    subtitleTh: 'ศึกตัดสินกับจักรพรรดินีแอสเทรีย (2 เฟส)',
    background: '/assets/backgrounds/bg_shattered_mirror_p2.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'ออโรรา',
        heroId: 'aurora',
        side: 'left',
        text: 'ทีม B ตรึงสมอเวลาสำเร็จแล้วค่ะ! พลังแห่งกลุ่มดาวทั้ง 26 ดวงกำลังส่งตรงไปยังคัมภีร์ของผู้จารึกแล้ว — ฝากจัดการทางนั้นด้วยนะ!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ซิริอุส',
        heroId: 'sirius',
        side: 'right',
        text: 'แอสเทรีย! เตรียมหอกปฐมกาลของเจ้าไว้ให้พร้อม ข้าจะเปิดรอยร้าวสุริยคราสให้เอง!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'แอสเทรีย',
        heroId: 'astrea',
        side: 'left',
        text: 'รับทราบ! ผู้จารึก จงชูคัมภีร์ขึ้น — พลังแสงและมืดแห่งสุริยคราส จงทลายกระจกเงาแห่งกาลเวลานี้ให้สิ้นซาก!',
      },
    ],
  },

  ch8_post_credit: {
    id: 'ch8_post_credit',
    stageCode: '8-10',
    titleTh: 'Post-Credit: เงาปริศนา ณ ขอบฟ้าสีขาว',
    subtitleTh: 'บทส่งท้ายบทที่ 8 — ปฐมบทแห่งบทที่ 9',
    background: '/assets/backgrounds/bg_blank_horizon.png',
    lines: [
      {
        speakerRole: 'narrator',
        speakerName: 'บันทึกดาราจักร',
        side: 'center',
        text: 'หลังกระจกเงาแห่งกาลเวลาพังทลายลงและท้องฟ้าของเอเธอร์เนียกลับคืนสู่ความสงบ... ณ ขอบฟ้าสีขาวอันไร้กาลเวลา เงาร่างหนึ่งได้ทรุดเข่าลงหน้าบัลลังก์ว่างเปล่า',
      },
      {
        speakerRole: 'hero',
        speakerName: 'มอร์เดร็ด',
        heroId: 'mordred',
        side: 'left',
        text: 'จักรพรรดินีพ่ายแพ้แล้ว... แต่ข้าชิง "เศษแกนกลางเวลา" ชิ้นสุดท้ายกลับมาได้ตามบัญชาของท่านครับ',
      },
      {
        speakerRole: 'narrator',
        speakerName: 'เงาปริศนาข้างดาบหักครึ่งเล่ม',
        side: 'right',
        text: '...ดีมาก มอร์เดร็ด... เมื่อเศษแกนกลางครบถ้วน หน้ากระดาษที่หายไปของคัมภีร์ไร้หน้าจะหวนคืนสู่เจ้าของที่แท้จริง',
      },
      {
        speakerRole: 'narrator',
        speakerName: 'บันทึกดาราจักร',
        side: 'center',
        text: 'สายลมสีเงินพัดผ่านผ้าคลุมเผยให้เห็นใบหน้าของเงาปริศนาข้างดาบหักครึ่งเล่ม... ใบหน้าที่เหมือนกับ "ผู้จารึกแห่งเอเธอร์เนีย" ราวกับแกะ — โปรดติดตามต่อในบทที่ 9!',
      },
    ],
  },

  // =========================================================================
  // AURORA STORY QUEST: เข็มนาฬิกาที่ห้ามเดิน (3 Stages — Elinor)
  // =========================================================================
  aurora_q1: {
    id: 'aurora_q1',
    titleTh: 'เควสต์ออโรรา 1: หนึ่งวินาทีสุดท้ายของเอลินอร์',
    subtitleTh: 'หอคอยนาฬิกาโครนอส — ความลับใต้แท่นแก้ว',
    background: '/assets/backgrounds/bg_chronos_tower.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'ออโรรา',
        heroId: 'aurora',
        side: 'left',
        text: 'ผู้จารึก... ที่นี่คือห้องชั้นบนสุดของหอคอยนาฬิกาโครนอส คนที่หลับใหลอยู่ในแท่นแก้วตรงนั้นคือ "เอลินอร์" น้องสาวฝาแฝดของฉันเองค่ะ',
      },
      {
        speakerRole: 'mc',
        speakerName: 'ผู้จารึกแห่งเอเธอร์เนีย',
        side: 'right',
        text: 'เข็มนาฬิการอบแท่นแก้วหยุดนิ่งสนิทเลย... เจ้าเป็นคนหยุดเวลาเอาไว้เพื่อช่วยชีวิตเธอใช่ไหม?',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ออโรรา',
        heroId: 'aurora',
        side: 'left',
        text: 'ใช่ค่ะ... ฉันหยุดวินาทีสุดท้ายของเธอไว้มาตลอดสามปี แต่ตอนนี้รอยแยกคู่ขนานกำลังส่งปีศาจความทรงจำเข้ามาทำลายแท่นแก้ว ช่วยฉันปกป้องหอคอยด้วยนะคะ!',
      },
    ],
  },

  aurora_q2: {
    id: 'aurora_q2',
    titleTh: 'เควสต์ออโรรา 2: ปีศาจแห่งความทรงจำที่ถูกลืม',
    subtitleTh: 'ต่อสู้เคียงข้าง Trial ออโรรา ณ หอคอยโครนอส',
    background: '/assets/backgrounds/bg_chronos_tower.png',
    lines: [
      {
        speakerRole: 'boss',
        speakerName: 'เงาปีศาจความทรงจำ',
        bossImage: '/assets/enemies/mob_moon_wraith.png',
        side: 'right',
        text: 'เวลาที่ถูกฝืนหยุดเอาไว้... ย่อมต้องจ่ายคืนด้วยความเจ็บปวด! จงปล่อยเข็มนาฬิกาให้เดินเสียเถอะ ออโรรา!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ออโรรา',
        heroId: 'aurora',
        side: 'left',
        text: 'ไม่! ตราบใดที่ยังไม่ได้บอกลาเธออย่างถูกต้อง ฉันจะไม่ยอมให้แกแตะต้องความทรงจำของเอลินอร์เด็ดขาด! ไปกันเถอะค่ะผู้จารึก!',
      },
    ],
  },

  aurora_q3: {
    id: 'aurora_q3',
    titleTh: 'เควสต์ออโรรา 3: เข็มนาฬิกาที่ก้าวเดินอีกครั้ง',
    subtitleTh: 'บทอำลาอันอบอุ่น & ของขวัญจากเอลินอร์',
    background: '/assets/backgrounds/bg_chronos_tower.png',
    lines: [
      {
        speakerRole: 'narrator',
        speakerName: 'เสียงสะท้อนของเอลินอร์',
        side: 'right',
        text: 'พี่ออโรรา... ขอบคุณที่คอยจับมือหนูไว้ตลอดสามปีนะคะ แต่ตอนนี้ถึงเวลาที่พี่ต้องก้าวเดินไปสู่อนาคตพร้อมเพื่อนๆ แล้วล่ะ ปล่อยเข็มนาฬิกาให้เดินต่อเถอะนะ...',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ออโรรา',
        heroId: 'aurora',
        side: 'left',
        text: 'ฮึก... ลาก่อนนะ เอลินอร์... ขอบคุณนะผู้จารึก ที่อยู่เคียงข้างฉันในวันที่ฉันกล้าปล่อยวาง ฉันจะนำแสงเหนือของเรานำทางทีมต่อไปให้ดีที่สุดค่ะ!',
      },
    ],
  },

  // =========================================================================
  // EVENT STORY: คดีลักภาพวาดและอัญมณีแห่งความทรงจำ (ตลาดกลางคืนอัญมณี)
  // =========================================================================
  gem_market_1: {
    id: 'gem_market_1',
    titleTh: 'คดีตลาดกลางคืน 1: ภาพวาดที่หายไปกลางงานเทศกาล',
    subtitleTh: 'ไอริส + ลอเรไล + ไค รวมทีมสืบสวนเฉพาะกิจ',
    background: '/assets/backgrounds/bg_gem_market.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'ไอริส',
        heroId: 'iris',
        side: 'left',
        text: 'แย่แล้วทุกคน! ภาพวาด "อัญมณีแห่งความทรงจำ" ที่ฉันตั้งใจวาดมาจัดแสดงในตลาดกลางคืนหายไปจากแท่นโชว์แล้ว แถมยังมีเศษผงอัญมณีตกเป็นทางยาวเลย!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ไค',
        heroId: 'kai',
        side: 'right',
        text: 'ฮะฮ่า! งานสืบสวนแบบนี้ปล่อยให้ยอดนักสืบสายฟ้าอย่างผมจัดการเอง! ดูจากรอยเท้าเรืองแสงนี่... หัวขโมยน่าจะวิ่งไปทางซุ้มเรียงเพชร Match-3 แน่ๆ!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ลอเรไล',
        heroId: 'lorelei',
        side: 'left',
        text: 'เดี๋ยวก่อนค่ะไค... ฉันได้ยินเสียงอัญมณีร้องเพลงแผ่วๆ มาจากหลังร้านขนมเทศกาล เราลองตามเสียงนี้ไปดูกันดีกว่านะคะ',
      },
    ],
  },

  gem_market_2: {
    id: 'gem_market_2',
    titleTh: 'คดีตลาดกลางคืน 2: ร่องรอยของภูตอัญมณีจอมซน',
    subtitleTh: 'เบาะแสหลังซุ้มเทศกาลอัญมณีดาราจักร',
    background: '/assets/backgrounds/bg_gem_market.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'ลอเรไล',
        heroId: 'lorelei',
        side: 'left',
        text: 'เจอตัวแล้วค่ะ! ที่แท้ไม่ใช่หัวขโมยที่ไหน แต่เป็น "ภูตอัญมณี" ที่หลงใหลในแสงสีของภาพวาดจนแอบคาบมาซ่อนไว้ในกองอัญมณีหลากสีนี่เอง!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ไอริส',
        heroId: 'iris',
        side: 'right',
        text: 'โถ่ เจ้าตัวเล็กน่ารักจังเลย! งั้นผู้จารึกช่วยเรียงอัญมณีในมินิเกมเทศกาลเพื่อแลกภาพวาดคืนจากเจ้าภูตตัวนี้กันเถอะนะ!',
      },
    ],
  },

  gem_market_3: {
    id: 'gem_market_3',
    titleTh: 'คดีตลาดกลางคืน 3: ค่ำคืนอันเจิดจรัสแห่งมิตรภาพ',
    subtitleTh: 'ปิดคดีสำเร็จ & เฉลิมฉลองกลางตลาดกลางคืน',
    background: '/assets/backgrounds/bg_gem_market.png',
    lines: [
      {
        speakerRole: 'hero',
        speakerName: 'ไค',
        heroId: 'kai',
        side: 'left',
        text: 'ปิดคดีอย่างสวยงาม! แถมเจ้าภูตอัญมณียังเสกเหรียญเทศกาลกับเพชรดาราให้พวกเราเป็นของขวัญขอโทษด้วย!',
      },
      {
        speakerRole: 'hero',
        speakerName: 'ไอริส',
        heroId: 'iris',
        side: 'right',
        text: 'ขอบคุณทุกคนมากเลยนะ! คืนนี้ฉันจะวาดภาพพวกเราทุกคนท่ามกลางแสงโคมตลาดกลางคืนเก็บไว้เป็นที่ระลึกตลอดไปเลย!',
      },
    ],
  },
};

export interface AuroraStoryStageSpec {
  id: 'aurora_q1' | 'aurora_q2' | 'aurora_q3';
  stageNum: 1 | 2 | 3;
  titleTh: string;
  subtitleTh: string;
  rewardGems: number;
}

export const AURORA_STORY_STAGES: AuroraStoryStageSpec[] = [
  {
    id: 'aurora_q1',
    stageNum: 1,
    titleTh: 'ด่าน 1: หนึ่งวินาทีสุดท้ายของเอลินอร์',
    subtitleTh: 'หอคอยโครนอส · Trial ออโรราช่วยสู้ + 150 เพชรดารา',
    rewardGems: 150,
  },
  {
    id: 'aurora_q2',
    stageNum: 2,
    titleTh: 'ด่าน 2: ปีศาจแห่งความทรงจำที่ถูกลืม',
    subtitleTh: 'ปกป้องแท่นแก้วกาลเวลา · Trial ออโรราช่วยสู้ + 150 เพชรดารา',
    rewardGems: 150,
  },
  {
    id: 'aurora_q3',
    stageNum: 3,
    titleTh: 'ด่าน 3: เข็มนาฬิกาที่ก้าวเดินอีกครั้ง (บทสรุป)',
    subtitleTh: 'รับ 200 เพชรดารา (รวม 500 เพชร) + กรอบโปรไฟล์พิเศษ!',
    rewardGems: 200,
  },
];

export const GEM_MARKET_EPISODES: { id: 'gem_market_1' | 'gem_market_2' | 'gem_market_3'; label: string }[] = [
  { id: 'gem_market_1', label: 'ตอนที่ 1: ภาพวาดที่หายไป' },
  { id: 'gem_market_2', label: 'ตอนที่ 2: ภูตอัญมณีจอมซน' },
  { id: 'gem_market_3', label: 'ตอนที่ 3: ค่ำคืนแห่งมิตรภาพ' },
];

export interface AstreaStoryStageSpec {
  id: 'astrea_q1' | 'astrea_q2' | 'astrea_q3' | 'astrea_q4';
  stageNum: 1 | 2 | 3 | 4;
  titleTh: string;
  subtitleTh: string;
  rewardGems: number;
}

export const ASTREA_STORY_STAGES: AstreaStoryStageSpec[] = [
  {
    id: 'astrea_q1',
    stageNum: 1,
    titleTh: 'ด่าน 1: เสียงเรียกจากวงโคจรที่ศูนย์',
    subtitleTh: 'เข้าสู่ประตูวิหารร่วมกับเซราฟินและเรเวน + Trial แอสเทรียช่วยสู้',
    rewardGems: 100,
  },
  {
    id: 'astrea_q2',
    stageNum: 2,
    titleTh: 'ด่าน 2: ความทรงจำแห่งผนึกเอกภพ',
    subtitleTh: 'ย้อนรอยอดีตหมื่นปีของปฐมเทพี + Trial แอสเทรียช่วยสู้',
    rewardGems: 100,
  },
  {
    id: 'astrea_q3',
    stageNum: 3,
    titleTh: 'ด่าน 3: คมหอกแหวกม่านสุญญากาศ',
    subtitleTh: 'ประสานปฏิกิริยาธาตุปลดปล่อยห้วงมิติปฐมกาล + Trial แอสเทรียช่วยสู้',
    rewardGems: 100,
  },
  {
    id: 'astrea_q4',
    stageNum: 4,
    titleTh: 'ด่าน 4: ลำนำแห่งวงโคจรที่ศูนย์ (บทสรุป)',
    subtitleTh: 'พิชิตเงาสุริยคราสรับ 200 เพชร + กรอบ & ฉายา "พยานแห่งปฐมกาล"!',
    rewardGems: 200,
  },
];

export const STORY_DIALOGUE_ORDER: CutsceneId[] = [
  'prologue',
  'boss_1',
  'boss_2',
  'boss_3',
  'boss_4',
  'boss_5_mid',
  'boss_5',
  'boss_6_mid',
  'boss_6',
  'astrea_q1',
  'astrea_q2',
  'astrea_q3',
  'astrea_q4',
  'ch8_part1',
  'ch8_part2',
  'ch8_finale',
  'ch8_post_credit',
  'aurora_q1',
  'aurora_q2',
  'aurora_q3',
  'gem_market_1',
  'gem_market_2',
  'gem_market_3',
];
