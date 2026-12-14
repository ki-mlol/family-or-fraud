/* ==========================================================================
   เกม: คุณตา/คุณยายตรวจแชท
   ========================================================================== */

/* ---------- ค่าคงที่ของเกม ---------- */
const MAX_DAYS = 7;
const MIN_CHATS = 4;
const MAX_CHATS = 8;
const MIN_SCAMS = 2;
const START_CALLS = 3;
const START_MONEY = 3000;
const DAY_INCOME = 500;
const PENALTY = 1000;
const TIME_LIMIT = 30;
const FREE_BLOCKS = 4;

/* ---------- ตัวช่วยทั่วไป ---------- */
const $ = selector => document.querySelector(selector);
const randInt = n => Math.floor(Math.random() * n);
const app = $('#app');

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const pick = arr => arr[randInt(arr.length)];

/* ==========================================================================
   1) เสียง
   ========================================================================== */
let audioCtx;
let muted = false;
let bgTimer;

function beep(freq, duration = 0.12, type = 'square', volume = 0.05) {
  if (muted) return;

  try {
    audioCtx = audioCtx || new AudioContext();

    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      audioCtx.currentTime + duration
    );

    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function startBackgroundMusic() {
  if (bgTimer) return;

  const notes = [262, 330, 392, 330, 294, 349, 440, 349];
  let i = 0;

  bgTimer = setInterval(() => {
    if (!muted) {
      beep(notes[i++ % notes.length], 0.25, 'triangle', 0.025);
    }
  }, 420);
}

$('#mu').onclick = () => {
  muted = !muted;
  $('#mu').textContent = muted ? '🔇 เสียง' : '🔊 เสียง';
};

/* ==========================================================================
   2) ภาพตัวละคร
   ========================================================================== */

const AVATAR_SPRITE = [
  '..HHHH..',
  '.HHHHHH.',
  '.HssssH.',
  '.sEssEs.',
  '.ssssss.',
  '..sMMs..',
  '.cccccc.',
  'cccccccc',
];

function makeAvatar(hair, skin, shirt) {
  const PIXEL = 6;
  const canvas = document.createElement('canvas');

  canvas.width = canvas.height = 48;

  const ctx = canvas.getContext('2d');

  const palette = {
    H: hair,
    s: skin,
    E: '#222',
    M: '#c0504d',
    c: shirt,
  };

  AVATAR_SPRITE.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (palette[ch]) {
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x * PIXEL, y * PIXEL, PIXEL, PIXEL);
      }
    });
  });

  return canvas.toDataURL();
}

/* ==========================================================================
   3) ข้อมูลลูกหลานตัวจริง
   แต่ละคนมีบทพูด 10 ประโยค
   ========================================================================== */

const KIDS = [

  {
    name: 'มิ้นท์',
    id: 'mint22',
    me: 'หนู',
    hobby: 'ชอบถ่ายรูปดอกไม้',
    talk: [
      'วันนี้หนูไปถ่ายรูปดอกไม้มา สวยมาก',
      'เมื่อวานหนูไปเดินเล่นสวนสาธารณะมาด้วย',
      'หนูเพิ่งซื้อสมุดจดรูปภาพเล่มใหม่มา',
      'วันนี้อากาศดีมาก หนูเลยออกไปถ่ายรูป',
      'หนูเจอดอกไม้สีชมพูสวยมากเลย',
      'ช่วงนี้หนูกำลังฝึกถ่ายภาพให้เก่งขึ้น',
      'หนูเพิ่งจัดอัลบั้มรูปในโทรศัพท์เสร็จ',
      'วันนี้หนูไปคาเฟ่มา มีดอกไม้เต็มเลย',
      'หนูอยากเอารูปที่ถ่ายมาให้ดูจัง',
      'วันหยุดนี้หนูว่าจะไปถ่ายรูปอีกแล้ว'
    ],
    need: 'เลนส์กล้องมือสอง 2,500 บาท',
    hair: '#5a3a22',
    shirt: '#e86f9a'
  },

  {
    name: 'ต้น',
    id: 'ton9',
    me: 'ผม',
    hobby: 'ชอบแต่งรถ',
    talk: [
      'ผมไปงานรถมา เจอรถซิ่งสวยๆ เพียบ',
      'วันนี้ผมล้างรถจนสะอาดเลย',
      'ผมกำลังดูรีวิวรถรุ่นใหม่อยู่',
      'เมื่อวานผมไปเจอร้านแต่งรถมา',
      'ผมเพิ่งเปลี่ยนของแต่งรถนิดหน่อย',
      'ช่วงนี้ผมกำลังศึกษาการดูแลเครื่องยนต์',
      'ผมเจอรถคลาสสิกสวยมากเลย',
      'วันนี้ผมไปเดินดูอะไหล่รถมา',
      'ผมอยากเอารูปรถที่เจอมาให้ดู',
      'วันหยุดนี้ผมว่าจะไปดูงานรถอีก'
    ],
    need: 'ท่อ Yoshimura 14,500 บาท',
    hair: '#222',
    shirt: '#4a90d9'
  },

  {
    name: 'ปลายฟ้า',
    id: 'plai45',
    me: 'หนู',
    hobby: 'ชอบต้นไม้',
    talk: [
      'ต้นมอนสเตอร่าของหนูแตกใบใหม่แล้ว',
      'วันนี้หนูเพิ่งรดน้ำต้นไม้เสร็จ',
      'หนูลองย้ายกระถางต้นไม้ดูด้วย',
      'ช่วงนี้ต้นไม้ที่บ้านโตเร็วมากเลย',
      'หนูเจอต้นไม้ชนิดใหม่ที่อยากปลูก',
      'วันนี้หนูไปซื้อดินปลูกต้นไม้มา',
      'หนูกำลังหาวิธีดูแลต้นไม้ให้ดีขึ้น',
      'ใบไม้ที่หนูปลูกเริ่มออกสีสวยแล้ว',
      'หนูจัดมุมสวนเล็กๆ ที่บ้านเสร็จแล้ว',
      'วันหยุดนี้หนูอยากไปเดินตลาดต้นไม้'
    ],
    need: 'ต้นไม้ต้นใหม่ 1,200 บาท',
    hair: '#7a4a1a',
    shirt: '#8bc34a'
  },

  {
    name: 'พีท',
    id: 'peat07',
    me: 'ผม',
    hobby: 'ชอบเล่นกีตาร์',
    talk: [
      'ผมซ้อมเพลงใหม่ได้แล้ว',
      'วันนี้ผมฝึกกีตาร์ไปตั้งหลายชั่วโมง',
      'ผมกำลังหัดเล่นเพลงที่ชอบอยู่',
      'เมื่อวานผมลองแต่งเพลงเล่นดูด้วย',
      'ผมเพิ่งเปลี่ยนสายกีตาร์ไป',
      'ช่วงนี้ผมกำลังฝึกจับคอร์ดยากๆ',
      'ผมเจอเพลงใหม่ที่อยากลองเล่น',
      'วันนี้ผมอัดคลิปตอนเล่นกีตาร์ไว้ด้วย',
      'ผมอยากเล่นเพลงให้ฟังตอนกลับบ้าน',
      'วันหยุดนี้ผมว่าจะซ้อมเพลงต่อ'
    ],
    need: 'สายกีตาร์ไฟฟ้า 1,800 บาท',
    hair: '#333',
    shirt: '#f0a030'
  },

  {
    name: 'นุ่น',
    id: 'noon31',
    me: 'หนู',
    hobby: 'ชอบทำขนม',
    talk: [
      'หนูลองอบคุกกี้สูตรใหม่ หอมทั้งห้อง',
      'วันนี้หนูทำบราวนี่กินเองด้วย',
      'หนูลองทำเค้กสูตรใหม่แล้วนะ',
      'เมื่อวานหนูไปซื้ออุปกรณ์ทำขนมมา',
      'หนูเพิ่งหัดทำคุกกี้ช็อกโกแลตชิป',
      'ช่วงนี้หนูกำลังฝึกแต่งหน้าเค้ก',
      'หนูทำขนมไปฝากเพื่อนที่โรงเรียนด้วย',
      'วันนี้หนูลองทำแพนเค้กเป็นอาหารเช้า',
      'หนูเจอสูตรขนมใหม่ที่อยากลองทำ',
      'วันหยุดนี้หนูว่าจะลองทำชีสเค้ก'
    ],
    need: 'เตาอบมือสอง 2,800 บาท',
    hair: '#4a2a1a',
    shirt: '#9a6ad8'
  },

  {
    name: 'ไนซ์',
    id: 'nice777',
    me: 'ผม',
    hobby: 'ชอบเตะบอล',
    talk: [
      'เดี๋ยวผมซ้อมบอลเสร็จ ผมจะเข้าไปหานะ',
      'วันนี้ผมเตะบอลกับเพื่อนสนุกมาก',
      'ผมเพิ่งซ้อมยิงประตูเสร็จ',
      'เมื่อวานทีมผมแข่งบอลด้วยนะ',
      'ช่วงนี้ผมกำลังฝึกเลี้ยงบอล',
      'ผมดูการแข่งขันฟุตบอลเมื่อคืนด้วย',
      'วันนี้ผมไปเล่นบอลที่สนามมา',
      'ผมอยากพัฒนาฝีเท้าให้เก่งขึ้น',
      'ผมเพิ่งซื้อถุงเท้าฟุตบอลคู่ใหม่',
      'วันหยุดนี้ผมว่าจะไปเตะบอลกับเพื่อน'
    ],
    need: 'สตั๊ดคู่ใหม่ 3,500 บาท',
    hair: '#1f1f1f',
    shirt: '#2e9e5b'
  },

  {
    name: 'จิ๊ว',
    id: 'jiwjiw',
    me: 'ผม',
    hobby: 'ชอบเล่นบาส',
    talk: [
      'เดี๋ยวผมไปเอาเสื้อบาส แล้วผมกลับบ้านนะครับ',
      'วันนี้ผมไปเล่นบาสกับเพื่อนมา',
      'ผมกำลังฝึกชู้ตสามแต้มอยู่',
      'เมื่อวานผมดูการแข่งขันบาสด้วย',
      'ผมเพิ่งฝึกเลี้ยงบอลแบบใหม่มา',
      'ช่วงนี้ผมไปสนามบาสบ่อยมาก',
      'วันนี้ผมเล่นบาสจนเหนื่อยเลยครับ',
      'ผมอยากฝึกกระโดดให้สูงขึ้น',
      'ผมเจอรองเท้าบาสรุ่นที่ชอบแล้ว',
      'วันหยุดนี้ผมว่าจะไปเล่นบาสอีก'
    ],
    need: 'รองเท้าบาส 4,000 บาท',
    hair: '#3a2416',
    shirt: '#e8742a'
  },

  {
    name: 'โอเป๊ก',
    id: 'opex',
    me: 'ผม',
    hobby: 'ชอบเวทเทรนนิ่ง',
    talk: [
      'ผมแข่งเสร็จแล้วนะครับ',
      'วันนี้ผมไปออกกำลังกายมา',
      'ผมกำลังฝึกท่าใหม่อยู่ครับ',
      'ช่วงนี้ผมพยายามจัดตารางออกกำลังกาย',
      'วันนี้ผมไปฟิตเนสกับเพื่อนมา',
      'ผมเพิ่งอ่านบทความเกี่ยวกับการออกกำลังกาย',
      'ผมกำลังฝึกความแข็งแรงอยู่ครับ',
      'เมื่อวานผมพักจากการออกกำลังกาย',
      'ผมอยากลองเล่นกีฬาอย่างอื่นดูบ้าง',
      'วันหยุดนี้ผมว่าจะไปออกกำลังกายอีก'
    ],
    need: 'เวย์โปรตีน 1,200 บาท',
    hair: '#2a2a2a',
    shirt: '#c0392b'
  },

  {
    name: 'อิงแลนด์',
    id: 'thailand',
    me: 'ผม',
    hobby: 'ชอบอ่านการ์ตูน',
    talk: [
      'ผมว่าลองแต่งคอสเพลย์ดูครับ',
      'วันนี้ผมอ่านการ์ตูนเรื่องใหม่มา',
      'ผมเพิ่งอ่านตอนล่าสุดของเรื่องที่ชอบ',
      'ช่วงนี้ผมกำลังสะสมหนังสือการ์ตูน',
      'ผมเจอการ์ตูนเรื่องใหม่ที่สนุกมาก',
      'เมื่อวานผมไปเดินร้านหนังสือมา',
      'ผมกำลังวาดตัวละครจากการ์ตูนอยู่',
      'ผมอยากลองทำคอสเพลย์สักครั้ง',
      'วันนี้ผมจัดชั้นหนังสือการ์ตูนใหม่',
      'วันหยุดนี้ผมว่าจะอ่านการ์ตูนต่อ'
    ],
    need: 'โมเดล 5,000 บาท',
    hair: '#6b4a8a',
    shirt: '#3fb6c9'
  }

];

const kidAvatar = kid => makeAvatar(kid.hair, '#f2c9a0', kid.shirt);
const unknownAvatar = makeAvatar('#444', '#888', '#555');

/* ---------- สุ่มบทพูดของหลาน ---------- */

// ใช้ฟังก์ชันนี้ทุกครั้งที่ต้องการประโยคสุ่ม
function getRandomTalk(kid) {
  if (!kid || !Array.isArray(kid.talk) || kid.talk.length === 0) {
    return 'วันนี้เป็นยังไงบ้างครับ';
  }

  return pick(kid.talk);
}

/* ---------- ตัวสร้างไอดี ---------- */
const COMPANY_ID = 'songwai_official';

function randomId() {
  return pick(['khun', 'aom', 'boss', 'new', 'mai', 'pop'])
    + (1000 + randInt(9000));
}

function fakeSimilarId(id) {
  const base = id.replace(/\d+$/, '');
  const num = id.slice(base.length);

  const options = [
    `${base}_${num}`,
    `${base}${num}${num}`,
    `${base}.${num}new`,
    `${base}th${num}`,
    `${base.replace(/[io]/, m => (m === 'i' ? '1' : '0'))}${num}x`,
  ].filter(x => x !== id);

  return pick(options);
}

function fakeOneDigitOff(id) {
  const num = (id.match(/\d+$/) || [''])[0];

  if (!num) return id + '1';

  const base = id.slice(0, id.length - num.length);
  const last = +num[num.length - 1];
  const changed = (last + 1 + randInt(9)) % 10;

  return base + num.slice(0, -1) + changed;
}

const fakeCompanyId = () => pick([
  'songwai_off1cial',
  'songwai.th88',
  'songwai_official2',
  'sonqwai_official'
]);

/* ==========================================================================
   4) ลิสต์ข้อความสุ่ม
   ========================================================================== */

const FOODS = [
  'ส้มตำ', 'ผัดไทย', 'ต้มยำกุ้ง', 'ข้าวมันไก่', 'ผัดกะเพรา',
  'แกงเขียวหวาน', 'แกงมัสมั่น', 'ต้มข่าไก่', 'ข้าวขาหมู',
  'ข้าวหมูแดง', 'ข้าวคลุกกะปิ', 'ผัดซีอิ๊ว', 'ราดหน้า',
  'คอหมูย่าง', 'ลาบหมู', 'น้ำตกหมู', 'ไก่ย่าง', 'หมูปิ้ง',
  'ข้าวเหนียวมะม่วง', 'ขนมครก', 'ข้าวเหนียวไก่ทอด',
  'แกงส้ม', 'แกงพะแนง', 'ห่อหมก', 'ยำวุ้นเส้น',
  'ยำทะเล', 'ขนมจีนน้ำยา', 'ก๋วยเตี๋ยวเรือ',
  'ผัดคะน้าหมูกรอบ', 'ไข่เจียวหมูสับ',
  'ซูชิ', 'ซาชิมิ', 'ราเมง', 'อุด้ง', 'โซบะ', 'ทงคัตสึ',
  'เทมปุระ', 'ยากิโซบะ', 'โอโคโนมิยากิ', 'ทาโกะยากิ',
  'ข้าวแกงกะหรี่ญี่ปุ่น', 'ข้าวหน้าหมู', 'ข้าวหน้าเนื้อ',
  'โอนิกิริ', 'ดงบุริ', 'ไก่คาราอาเกะ', 'ยากิโทริ',
  'ชาบูชาบู', 'สุกี้ยากี้', 'เกี๊ยวซ่า', 'มิโซะซุป',
  'โมจิ', 'ดังโงะ', 'ไทยากิ', 'คัตสึด้ง',
  'ฟิชแอนด์ชิปส์', 'ซันเดย์โรสต์', 'บีฟเวลลิงตัน',
  'สโคน', 'พายไก่', 'พายเนื้อ', 'โรสต์บีฟ',
  'แฮมเบอร์เกอร์', 'ชีสเบอร์เกอร์', 'ฮอตดอก',
  'ไก่ทอด', 'พิซซ่า', 'แพนเค้ก', 'วาฟเฟิล',
  'โดนัท', 'แอปเปิลพาย', 'ทาโก้', 'เบอร์ริโต้',
  'สเต๊ก', 'คุกกี้ช็อกโกแลตชิป', 'บราวนี่',
  'ครัวซองต์', 'บาแกตต์', 'ราตาตุย', 'เครป',
  'มาการอง', 'ครีมบรูเล', 'เอแคลร์', 'ทาร์ตเลมอน'
];

const GIFTS = [
  'กระเป๋าสตางค์', 'กระเป๋าสะพาย', 'กระเป๋าผ้า',
  'พวงกุญแจ', 'ตุ๊กตา', 'หมอนอิง', 'ผ้าห่ม',
  'ผ้าขนหนู', 'ผ้าเช็ดหน้า', 'แก้วน้ำ',
  'แก้วเก็บความเย็น', 'กระบอกน้ำ', 'จานเซรามิก',
  'ชามเซรามิก', 'ชุดช้อนส้อม', 'ตะเกียบไม้',
  'กล่องข้าว', 'กล่องเก็บอาหาร', 'ร่ม',
  'หมวกแก๊ป', 'ผ้าพันคอ', 'ถุงเท้า',
  'รองเท้าแตะ', 'รองเท้าผ้าใบ', 'เสื้อยืด',
  'เสื้อกันหนาว', 'น้ำหอม', 'เทียนหอม',
  'สบู่หอม', 'ครีมทามือ', 'โลชั่นบำรุงผิว',
  'ชุดเครื่องเขียน', 'สมุดโน้ต', 'ปากกา',
  'ดินสอ', 'กรอบรูป', 'อัลบั้มรูป',
  'นาฬิกาข้อมือ', 'โคมไฟตั้งโต๊ะ',
  'ที่วางโทรศัพท์', 'เคสโทรศัพท์',
  'หูฟัง', 'พาวเวอร์แบงก์', 'สายชาร์จ'
];

const HOMEMADE = [
  'ส้มตำ', 'ผัดไทย', 'ต้มยำกุ้ง', 'ข้าวมันไก่',
  'ผัดกะเพราหมู', 'แกงเขียวหวานไก่', 'แกงมัสมั่น',
  'ต้มข่าไก่', 'ข้าวขาหมู', 'ข้าวหมูแดง',
  'ข้าวคลุกกะปิ', 'ผัดซีอิ๊ว', 'ราดหน้า',
  'คอหมูย่าง', 'ลาบหมู', 'น้ำตกหมู',
  'ไก่ย่าง', 'หมูปิ้ง', 'ข้าวเหนียวมะม่วง',
  'ขนมครก', 'ข้าวเหนียวไก่ทอด', 'แกงส้มชะอมกุ้ง',
  'แกงพะแนง', 'ห่อหมกปลา', 'ยำวุ้นเส้น',
  'ยำทะเล', 'ขนมจีนน้ำยา', 'ก๋วยเตี๋ยวเรือ',
  'ผัดคะน้าหมูกรอบ', 'ไข่เจียวหมูสับ',
  'ข้าวผัดปู', 'ข้าวผัดกุ้ง', 'ผัดพริกแกงหมู',
  'แกงจืดเต้าหู้หมูสับ', 'ต้มแซ่บกระดูกอ่อน',
  'ไส้อั่ว', 'น้ำพริกกะปิ', 'ปลาทอดน้ำปลา',
  'ปูผัดผงกะหรี่', 'หมูกรอบ', 'ข้าวซอยไก่',
  'แกงไตปลา', 'ซุปหน่อไม้', 'หมี่กรอบ'
];

/* ==========================================================================
   5) แม่แบบแชท
   ========================================================================== */

const CHAT_TEMPLATES = [

  /* ---------- ลูกหลานตัวจริง ---------- */

  (kid, role) => {
    const food = pick(FOODS);

    return {
      isScam: false,
      level: 0,
      type: 'ลูกหลานตัวจริง',
      kid,
      profile: [kid.name, kid.id],
      messages: [
        `${role} วันอาทิตย์นี้${kid.me}แวะไปกินข้าวที่บ้านนะ`,
        `จะซื้อ${food}ไปฝากด้วย`,
      ],
      why: 'ไอดีตรงกับสมุด ใช้ภาษาและนิสัยเดิม',
      tip: 'ไอดีตรงสมุดและนิสัยไม่แตกต่างจากที่รู้จัก',
    };
  },

  (kid, role) => ({
    isScam: false,
    level: 0,
    type: 'ลูกหลานตัวจริง',
    kid,
    profile: [kid.name, kid.id],
    messages: [
      `${role} ${getRandomTalk(kid)}`,
      'ส่งรูปให้ดูด้วย กินข้าวหรือยัง',
    ],
    why: 'ไอดีและนิสัยตรงกับสมุด ถามสารทุกข์สุขดิบตามปกติ',
    tip: 'ข้อความธรรมดาจากไอดีที่รู้จักและนิสัยเหมือนเดิม',
  }),

  (kid, role) => ({
    isScam: false,
    level: 1,
    type: 'ลูกหลานตัวจริง',
    kid,
    profile: [kid.name, kid.id],
    messages: [
      `${role} พรุ่งนี้${kid.me}ไปหาที่บ้านนะ`,
      'อยากเล่าเรื่องสอบให้ฟัง',
    ],
    why: 'ไอดีตรงสมุด และอยากเจอตัวจริง',
    tip: 'ควรตรวจสอบไอดีและยืนยันตัวตนก่อนตัดสินใจ',
  }),

  (kid, role) => ({
    isScam: false,
    level: 2,
    type: 'ลูกหลานตัวจริง (ขอเงินจริง)',
    kid,
    profile: [kid.name, kid.id],
    messages: [
      `${role} ค่าหอเทอมนี้ขาดอยู่ 3,000 บาท ${kid.me}ขอรบกวนหน่อยนะ`,
      `เดี๋ยว${kid.me}แวะไปเอาที่บ้านนะ${kid.me === 'ผม' ? 'ครับ' : 'คะ'}`,
    ],
    why: 'ไอดีตรงสมุด ไม่มีการเร่ง ไม่มีการให้เก็บเป็นความลับ',
    tip: 'แม้จะเป็นคนรู้จักก็ควรตรวจสอบก่อนโอนเงิน',
  }),

  /* ---------- มิจฉาชีพ ---------- */

  (kid, role) => ({
    isScam: true,
    level: 0,
    type: 'ลูกหลานปลอม (เปลี่ยนไอดี)',
    kid,
    profile: [kid.name, fakeSimilarId(kid.id)],
    messages: [
      'นี่หลานเอง พอดีเปลี่ยนไอดีใหม่แล้วนะ',
      'ต้องใช้เงินด่วนมากๆ ช่วยโอนเงิน 15,000 ให้หน่อย เดี๋ยวจะโอนคืนให้',
    ],
    attachment: 'บัญชี 888-0-12345-6 ชื่อ นายสมหมาย ใจดี',
    followUp: {
      reply: 'ใครจ๊ะ ทำไมเปลี่ยนไอดี',
      messages: [
        `หลานเอง${role} ด่วนจริงๆ ไม่ต้องถามมาก`,
        'โอนตอนนี้เลยนะ แล้วอย่าบอกพี่ๆ',
      ],
      attachment: 'บัญชี 888-0-12345-6 ชื่อ นายสมหมาย ใจดี',
    },
    why: 'ไอดีไม่อยู่ในสมุด แถมเร่งขอเงินเข้าบัญชีคนอื่น',
    tip: 'หากมีคนอ้างว่าเปลี่ยนไอดี ให้โทรกลับไอดีเดิมก่อนโอน',
  }),

  (kid, role) => ({
    isScam: true,
    level: 0,
    type: 'แก๊งคอลเซ็นเตอร์ปลอมเป็นตำรวจ',
    kid: null,
    profile: ['สถานีตำรวจนครบาล', randomId()],
    messages: [
      'ท่านมีส่วนเกี่ยวข้องกับคดีฟอกเงิน',
      'ท่านต้องโอนเงินเข้าบัญชีให้ทางเราตรวจสอบภายใน 1 ชั่วโมง',
    ],
    attachment: 'บัญชีตรวจสอบ 555-1-23456-7',
    why: 'อ้างเป็นเจ้าหน้าที่และสั่งให้โอนเงิน',
    tip: 'วางสายและตรวจสอบกับหน่วยงานทางการโดยตรง',
  }),

  (kid, role) => ({
    isScam: true,
    level: 0,
    type: 'ลิงก์พัสดุปลอม',
    kid: null,
    profile: ['ส่งไว Express', fakeCompanyId()],
    messages: [
      'พัสดุของท่านถูกตีกลับเนื่องจากท่านไม่ได้รับพัสดุ',
      'หากต้องการจัดส่งใหม่โปรดกดลิงก์ยืนยันภายใน 24 ชม.',
    ],
    attachment: 'ลิงก์: https://shorturl.asia/soxlmr',
    why: 'ไอดีแปลกและเร่งให้รีบกดลิงก์',
    tip: 'ตรวจสอบเลขพัสดุผ่านแอปหรือเว็บไซต์ทางการ',
  }),

  (kid, role) => ({
    isScam: true,
    level: 1,
    type: 'คนดังปลอม',
    kid: null,
    profile: ['เตวรากร ยอดนักบอลอัจฉริยะ', randomId()],
    messages: [
      `${role} ผมเตวรากรเองนะครับ`,
      'ผมขาดตังค์ 300 บาทในการสร้างเดอะโค้ช รถขนฝันภาค 2 โปรดโอนให้ผม 300 ทรูได้ไหม',
    ],
    attachment: 'บัญชี 099-000-0002 ชื่อ นายประกัน มั่นคง',
    followUp: {
      reply: 'ช่วยผมด้วยนะครับ',
      messages: [
        'ช่วยผมด้วยนะครับมันสำคัญกับผมจริงๆ',
        'โอนมาเลย แล้วจะส่งเสื้อให้แน่นอนครับ',
      ],
      attachment: 'บัญชี 099-000-0002 ชื่อ นายประกัน มั่นคง',
    },
    why: 'แอบอ้างว่าเป็นคนดังแล้วขอเงินออนไลน์',
    tip: 'ตรวจสอบตัวตนผ่านช่องทางทางการก่อนส่งเงิน',
  }),

  (kid, role) => ({
    isScam: true,
    level: 1,
    type: 'มูลนิธิปลอม (ขอบริจาค)',
    kid: null,
    profile: ['องศา ประธานมูลนิธิช่วยเหลือยีราฟแห่งประเทศไทย', randomId()],
    messages: [
      'สวัสดีครับ ผมองศา ประธานมูลนิธิช่วยเหลือยีราฟแห่งประเทศไทยครับ',
      'ทางมูลนิธิกำลังขาดแคลนงบประมาณอย่างหนัก',
      'โอนเพียง 999 บาท เพื่อช่วยต่อลมหายใจและต่อคอยีราฟครับ',
      'อย่าปล่อยให้ยีราฟคอยาว แต่ความหวังสั้นนะครับ',
    ],
    attachment: 'บัญชี 012-3-45678-9 ชื่อ นายองศา ใจบุญ',
    followUp: {
      reply: 'มูลนิธินี้มีจริงหรือเปล่า ขอดูใบอนุญาตหน่อย',
      messages: [
        'มีจริงครับ ยีราฟกำลังรอท่านอยู่',
        'ไม่สะดวกโอน ส่งรหัสบัตรทรูมันนี่มาก็ได้ครับ',
      ],
      attachment: 'บัญชี 012-3-45678-9 ชื่อ นายองศา ใจบุญ',
    },
    why: 'ขอเงินผ่านแชทและเข้าบัญชีส่วนบุคคล',
    tip: 'ตรวจสอบมูลนิธิกับหน่วยงานทางการก่อนบริจาค',
  }),

  (kid, role) => ({
    isScam: true,
    level: 1,
    type: 'ลิงก์คืนภาษีปลอม',
    kid: null,
    profile: ['กรมสรรพากรแห่งประเทศไทย', randomId()],
    messages: [
      'ท่านมีสิทธิ์รับเงินคืนภาษี 8,420 บาทถ้วน',
      'โปรดกรอกเลขบัตรประชาชนและรหัส OTP ที่ลิงก์เพื่อรับเงิน',
    ],
    attachment: 'ลิงก์: https://shorturl.asia/soxlmr',
    why: 'ขอข้อมูลส่วนตัวและ OTP ผ่านลิงก์',
    tip: 'ห้ามบอก OTP หรือรหัสผ่านให้ผู้อื่น',
  }),

  (kid, role) => ({
    isScam: true,
    level: 1,
    type: 'ลูกหลานปลอม (ใช้ชื่อและรูปหลานจริง)',
    kid,
    profile: [kid.name, fakeSimilarId(kid.id)],
    messages: [
      `${role} ${kid.me}เองนะ โทรศัพท์เครื่องเก่าพัง ใช้ไอดีใหม่ก่อน`,
      'ขอยืมค่าซ่อม 8,500 โอนให้ร้านซ่อมเลยได้ไหม',
    ],
    attachment: 'บัญชี 987-6-54321-0 ชื่อ นางสาวแพรวา ร้านซ่อมไว',
    why: 'ชื่อและรูปเหมือนหลาน แต่ไอดีไม่ตรงสมุด',
    tip: 'อย่าเชื่อเพียงชื่อและรูป ให้ตรวจสอบไอดีและติดต่อช่องทางเดิม',
  }),

  (kid, role) => ({
    isScam: true,
    level: 2,
    type: 'ลูกหลานปลอมแนบเนียน',
    kid,
    profile: [kid.name, fakeOneDigitOff(kid.id)],
    messages: [
      `${role} ${kid.me}มีเรื่องลับอยากขอ`,
      'ทำเพื่อนบาดเจ็บต้องจ่ายค่าทำขวัญ 6,000 อย่าบอกพ่อแม่นะ',
      'โอนพร้อมเพย์เบอร์นี้ได้เลย',
    ],
    attachment: 'พร้อมเพย์ 08' + randInt(10) + '-' +
      randInt(10) + randInt(10) + randInt(10) + '-' +
      randInt(10) + randInt(10) + randInt(10) + randInt(10),
    why: 'ไอดีคล้ายของจริง แต่ขอเงินด่วนและห้ามบอกใคร',
    tip: 'ตรวจสอบไอดีทุกตัวอักษร และติดต่อหลานด้วยช่องทางเดิม',
  }),

  (kid, role) => ({
    isScam: true,
    level: 2,
    type: 'แอปธนาคารปลอม',
    kid: null,
    profile: ['ธนาคารสยามมั่นคง ฝ่ายบริการ', randomId()],
    messages: [
      'ท่านมีชื่อบัญชีเข้าข่ายฟอกเงิน ต้องติดตั้งแอปธนาคารใหม่',
      'ติดตั้งแอปจากลิงก์ แล้วแจ้งรหัส OTP ให้เจ้าหน้าที่',
    ],
    attachment: 'ลิงก์: https://shorturl.asia/soxlmr',
    why: 'ธนาคารไม่ขอ OTP ผ่านแชท',
    tip: 'ติดตั้งแอปจากร้านแอปทางการเท่านั้น',
  }),

  (kid, role) => ({
    isScam: true,
    level: 1,
    type: 'หลอกรัก (โรแมนซ์สแกม)',
    kid: null,
    profile: ['ดร.เจมส์', randomId()],
    messages: [
      'สวัสดีครับ ผมเห็นโปรไฟล์คุณแล้วประทับใจมาก',
      'ผมอยากส่งของขวัญให้ แต่ต้องจ่ายค่าศุลกากรก่อน',
    ],
    attachment: 'บัญชี 321-0-98765-4 ชื่อ MR. KONG',
    followUp: {
      reply: 'ขอบคุณจ้ะ แต่เรายังไม่รู้จักกันเลยนะ',
      messages: [
        'ผมรักคุณจริงๆ ผมจะเอาของขวัญให้คุณ',
        'โอนค่าศุลกากร 20,000 บาทนะ',
      ],
      attachment: 'บัญชี 321-0-98765-4 ชื่อ MR. KONG',
    },
    why: 'คนแปลกหน้าขอเงินโดยอ้างเรื่องความสัมพันธ์',
    tip: 'อย่าโอนเงินให้คนที่ไม่เคยรู้จักหรือไม่เคยพบตัวจริง',
  }),

  (kid, role) => ({
    isScam: true,
    level: 1,
    type: 'ชวนลงทุนปลอม',
    kid: null,
    profile: ['ทีมลงทุนทองคำ VIP', randomId()],
    messages: [
      'ลงทุน 5,000 ได้กำไร 30% ใน 1 วัน ไม่มีความเสี่ยง',
      'สมาชิกเพิ่งถอนได้แล้ว ดูสลิปเลย',
    ],
    hasSlip: true,
    attachment: 'ลิงก์: http://gold-vip.cc/join',
    followUp: {
      reply: 'ขอคิดดูก่อนนะ',
      messages: [
        'เหลืออีก 3 นาที รีบโอนก่อนหมดเวลา',
        'เติมอีก 10,000 เพื่อถึงยอดแล้วจะถอนเงินได้',
      ],
      attachment: 'พร้อมเพย์ 081-555-0199',
    },
    why: 'อ้างกำไรสูงและเร่งให้รีบลงทุน',
    tip: 'อย่าเชื่อคำรับประกันกำไรสูงโดยไม่มีความเสี่ยง',
  }),

  (kid, role) => ({
    isScam: true,
    level: 0,
    type: 'งานออนไลน์ปลอม',
    kid: null,
    profile: ['หางานออนไลน์ทำที่บ้านรายได้สูง', randomId()],
    messages: [
      'รับสมัครกดไลก์ รายได้ 1,500 บาทต่อวัน ไม่ต้องมีประสบการณ์',
      'ต้องโอนค่ามัดจำ 500 บาทก่อนเริ่มงาน',
    ],
    attachment: 'บัญชี 456-7-89012-3 ชื่อ นายโชคดี มีงาน',
    followUp: {
      reply: 'ทำจริงไหม ขอรายละเอียดหน่อย',
      messages: [
        'ทำจริง! โอนมัดจำ แล้วจะให้ทำงานชิ้นแรก',
        'ยอดงานต่อไปต้องเติมเงินเพิ่ม',
      ],
      attachment: 'บัญชี 456-7-89012-3 ชื่อ นายโชคดี มีงาน',
    },
    why: 'งานรายได้สูงแต่เรียกเก็บเงินก่อนเริ่มงาน',
    tip: 'ตรวจสอบบริษัทและอย่าจ่ายเงินเพื่อแลกกับการได้งาน',
  }),

  /* ---------- ลูกหลานตัวจริงเพิ่มเติม ---------- */

  (kid, role) => {
    const gift = pick(GIFTS);

    return {
      isScam: false,
      level: 0,
      type: 'ลูกหลานตัวจริง',
      kid,
      profile: [kid.name, kid.id],
      messages: [
        `${role} ${kid.me}ซื้อ${gift}มาฝากนะ`,
        'เสาร์นี้ไปส่งที่บ้านนะ',
      ],
      why: 'ไอดีตรงสมุด นิสัยเดิม ไม่ขอเงิน ไม่มีลิงก์',
      tip: 'ดูไอดีและนิสัยให้ตรงกับสมุด',
    };
  },

  (kid, role) => {
    const dish = pick(HOMEMADE);

    return {
      isScam: false,
      level: 1,
      type: 'ลูกหลานตัวจริง',
      kid,
      profile: [kid.name, kid.id],
      messages: [
        `${role} สอบเสร็จแล้ว`,
        `คืนนี้อยากกิน${dish}ฝีมือ${role}จัง`,
      ],
      why: 'ไอดีตรงสมุดและนิสัยเหมือนเดิม',
      tip: 'ข้อความธรรมดาจากคนที่รู้จัก ไม่ใช่สัญญาณอันตราย',
    };
  },

  /* ---------- บริษัทส่งของและสายโทรเข้า ---------- */

  (kid, role) => ({
    isScam: false,
    level: 1,
    type: 'พนักงานส่งของตัวจริง',
    kid: null,
    profile: ['ส่งไว Express', COMPANY_ID],
    messages: [
      `พัสดุที่${kid.name}ส่งมาถึงคุณ${role} จะถึงบ้านพรุ่งนี้`,
      'ไม่ต้องกดลิงก์ ใช้เลขพัสดุเช็กในแอปได้',
    ],
    why: 'ไอดีบริษัทตรงกับข้อมูลในสมุด',
    tip: 'ตรวจสอบไอดีบริษัทและเลขพัสดุผ่านแอปทางการ',
  }),

  (kid, role) => ({
    isScam: false,
    level: 1,
    type: 'หลานโทรมาขอเงินจริง',
    kid,
    isCall: true,
    profile: [kid.name, kid.id],
    messages: [
      `ฮัลโหล ${role} ${kid.name}เองนะ`,
      `${kid.me}เจอ${kid.need} กำลังลดราคา`,
      'ขอรบกวน ไม่รีบนะ ค่อยโอนตอนสะดวกก็ได้',
      `เดี๋ยว${kid.me}แวะไปคุยที่บ้านอีกที`,
    ],
    attachment: 'พร้อมเพย์ของหลาน (ชื่อ ' + kid.name + ')',
    askReal: `${kid.name} ตอบได้ทันทีว่า "${kid.hobby}"`,
    why: 'ไอดีตรงสมุด ไม่เร่ง และตอบคำถามเรื่องส่วนตัวได้',
    tip: 'ถามเรื่องที่มีแต่ตัวจริงรู้ก่อนตัดสินใจโอนเงิน',
  }),

  (kid, role) => ({
    isScam: true,
    level: 1,
    type: 'หลานปลอมโทรมาขอเงิน',
    kid,
    isCall: true,
    profile: [kid.name, fakeSimilarId(kid.id)],
    messages: [
      `ฮัลโหล ${role} นี่${kid.name}เอง`,
      'เกิดเรื่องฉุกเฉิน อย่าถามเยอะนะ',
      `${kid.me}ต้องจ่ายค่ารักษา 12,000 ตอนนี้เลย`,
      'ห้ามบอกคนอื่นนะ',
    ],
    attachment: 'บัญชี 777-2-34567-8 ชื่อ นายสุรชัย ใจกล้า',
    askFake: `ถามว่า "${kid.hobby}" ปลายสายตอบไม่ได้`,
    why: 'ไอดีไม่ตรงสมุด เร่งให้โอน และตอบคำถามส่วนตัวไม่ได้',
    tip: 'วางสายแล้วโทรกลับหาหลานด้วยช่องทางเดิม',
  }),

];

/* ---------- คำใบ้ประจำวัน ---------- */
const DAILY_HINTS = [
  'วันนี้ตรวจไอดีในสมุด และดูว่ามีใครขอเงินไหม',
  'วันนี้ดูลิงก์ที่ไม่ได้ขอ และคนที่อ้างเป็นหน่วยงาน',
  'วันนี้ระวังคนที่ใช้ชื่อและรูปหลาน แต่ไอดีใหม่',
  'วันนี้อย่าให้ OTP หรือเลขบัตรใครผ่านแชท',
  'วันนี้ดูว่าเร่งรีบ หรือห้ามบอกใครหรือเปล่า',
  'วันนี้ตรวจให้ครบทั้งไอดี นิสัย บัญชี และลิงก์',
  'วันสุดท้าย! มิจฉาชีพเลียนแบบแนบเนียนที่สุด เช็คไอดีทีละตัว',
];

/* ==========================================================================
   6) คะแนนสูงสุด
   ========================================================================== */

function getHighScore() {
  try {
    return +localStorage.getItem('gp-hs') || 0;
  } catch (e) {
    return 0;
  }
}

function saveHighScore(score) {
  try {
    if (score > getHighScore()) {
      localStorage.setItem('gp-hs', score);
    }
  } catch (e) {}
}

/* ==========================================================================
   7) ตัวช่วยวาดหน้าจอ
   ========================================================================== */

function timeFor(index, total) {
  const START = 8 * 60;
  const END = 21 * 60;

  const minutes = START + Math.round(
    (END - START) * index / Math.max(total - 1, 1)
  );

  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');

  return `${hh}:${mm}`;
}

function makeFakeSlip() {
  const canvas = document.createElement('canvas');

  canvas.width = 160;
  canvas.height = 110;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 160, 110);

  ctx.fillStyle = '#1a9b5a';
  ctx.fillRect(0, 0, 160, 26);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('โอนเงินสำเร็จ ✓', 8, 18);

  ctx.fillStyle = '#222';
  ctx.font = '13px sans-serif';
  ctx.fillText('จำนวน 50,000.00 บาท', 8, 52);
  ctx.fillText('ถึง บจก.ทองคำ วีไอพี', 8, 74);
  ctx.fillText('วันที่ 8/12/2569', 8, 96);

  return canvas.toDataURL();
}

/* ---------- พิมพ์ข้อความทีละตัวอักษร ---------- */

function typeMessages(messages, onDone) {
  const bubbles = [...document.querySelectorAll('.bb:not(.me)')];
  let index = 0;

  (function typeNext() {
    const bubble = bubbles[index];
    const text = messages[index++];

    if (!bubble) {
      return onDone && onDone();
    }

    let chars = 0;

    const timer = setInterval(() => {
      if (!document.body.contains(bubble)) {
        return clearInterval(timer);
      }

      bubble.textContent = text.slice(0, ++chars);

      if (chars % 3 === 0) {
        beep(900, 0.02, 'square', 0.01);
      }

      if (chars >= text.length) {
        clearInterval(timer);
        typeNext();
      }
    }, 22);
  })();
}

/* ==========================================================================
   8) ระบบข้อความเสริม
   ========================================================================== */

const REAL_FILL_GROUPS = kid => [

  {
    skip: /กิน/,
    lines: [
      'กินข้าวหรือยัง',
      'วันนี้กินอะไรมาบ้าง',
      'อย่าลืมกินข้าวให้ตรงเวลานะ'
    ]
  },

  {
    skip: /ยา|สุขภาพ/,
    lines: [
      'ดูแลสุขภาพด้วยนะ',
      `อย่าลืมทานยานะ ${kid.me}ห่วงสุขภาพจริงๆ`,
      'เมื่อคืนนอนหลับดีไหม'
    ]
  },

  {
    skip: /คิดถึง/,
    lines: [
      'คิดถึงนะ',
      `${kid.me}อยากคุยด้วยจังเลย`,
      'ไม่ได้เจอกันนานเลยนะ'
    ]
  },

  {
    skip: /แวะ|ไปหา/,
    lines: [
      `เดี๋ยว${kid.me}แวะไปหาที่บ้านนะ`,
      `เสาร์นี้ว่างไหม ${kid.me}จะไปหา`,
      'จะเอาขนมไปฝากด้วยนะ'
    ]
  },

  {
    skip: null,
    lines: [
      getRandomTalk(kid),
      `ช่วงนี้${kid.me}${kid.hobby}อยู่เลย`,
      'เป็นไงบ้าง สบายดีไหม'
    ]
  },

];

const SCAM_FILL_GROUPS = [

  {
    skip: null,
    lines: [
      'ตอบด่วนเลยนะ',
      'อ่านแล้วอย่าเงียบ',
      'เห็นข้อความนี้ไหม มันสำคัญมาก',
      'สะดวกคุยตอนนี้ไหมเรื่องสำคัญมาก',
      'ช่วยตอบกลับด่วนเลยนะ',
      'เห็นข้อความหรือยัง',
      'ขอคำตอบตอนนี้เลย',
      'ติดต่อกลับมาด่วนๆเลยเรื่องสำคัญ',
    ],
  },

  {
    skip: null,
    lines: [
      'มีเวลาไม่มาก',
      'เหลือเวลาอีกนิดเดียว',
      'ช้าไม่ได้แล้วนะ',
      'ต้องรีบจัดการแล้ว',
      'เรื่องนี้รอไม่ได้',
      'ขอให้รีบหน่อยนะ',
      'ตอนนี้ค่อนข้างเร่งด่วน',
      'ใกล้จะหมดเวลาแล้ว รีบหน่อย',
    ],
  },

  {
    skip: null,
    lines: [
      'ทำตามที่บอกเลยนะเรื่องนี้สำคัญมากๆ',
      'ไม่ต้องถามมาก ทำตามก่อนเลย',
      'ฟังที่บอกก่อนนะเรื่องนี้สำคัญมาก',
      'โปรดทำตามขั้นตอน',
      'ห้ามบอกใครนะเรื่องนี้สำคัญมาก',
      'ทำตามคำแนะนำก่อนจำเป็นจริงๆ',
      'ขอความร่วมมือหน่อยนะเรื่องนี้สำคัญมาก',
      'อย่าเพิ่งคิดมากเลย ทำตามที่บอกก่อน',
    ],
  },

];

const SHIP_FILL_GROUPS = [
  {
    skip: null,
    lines: [
      'ไม่มีค่าใช้จ่ายเพิ่มเติม',
      'ไม่ต้องจ่ายอะไรเพิ่มนะครับ'
    ]
  },
  {
    skip: null,
    lines: [
      'ขนส่งจะมาช่วงบ่าย',
      'พนักงานจะโทรแจ้งก่อนถึง'
    ]
  },
  {
    skip: null,
    lines: [
      'ขอบคุณที่ใช้บริการ',
      'ขอบคุณที่ไว้ใจเรานะครับ'
    ]
  },
];

/* ---------- สุ่มข้อความเสริม ---------- */

function pickFill(groups, chat, count) {
  game.usedFill = game.usedFill || new Set();

  const text = chat.messages.join(' ');
  const out = [];

  for (const g of shuffle(groups)) {
    if (out.length >= count) break;

    if (g.skip && g.skip.test(text)) continue;

    let fresh = g.lines.filter(
      line => !game.usedFill.has(line) && !text.includes(line)
    );

    if (!fresh.length) {
      g.lines.forEach(line => game.usedFill.delete(line));

      fresh = g.lines.filter(
        line => !text.includes(line)
      );
    }

    if (!fresh.length) continue;

    const line = pick(fresh);

    game.usedFill.add(line);
    out.push(line);
  }

  return out;
}

function expandMessages(chat) {
  if (chat.isCall) return;

  const groups = chat.isScam
    ? SCAM_FILL_GROUPS
    : chat.kid
      ? REAL_FILL_GROUPS(chat.kid)
      : SHIP_FILL_GROUPS;

  const want = 2 + randInt(4);
  const need = want - chat.messages.length;

  if (need <= 0) return;

  pickFill(groups, chat, need).forEach(line => {
    chat.messages.splice(1, 0, line);
  });
}

/* ==========================================================================
   9) จับเวลา 30 วินาที
   ========================================================================== */

let chatTimer;

const stopTimer = () => clearInterval(chatTimer);

function startTimer() {
  stopTimer();

  const end = Date.now() + TIME_LIMIT * 1000;

  const tick = () => {
    const bar = $('#tf');

    if (!bar) {
      return stopTimer();
    }

    const left = end - Date.now();

    if (left <= 0) {
      stopTimer();
      return timeUp();
    }

    bar.style.width = left / (TIME_LIMIT * 10) + '%';
    bar.classList.toggle('low', left < 8000);

    $('#tt').textContent = `⏳ ${Math.ceil(left / 1000)} วิ`;
  };

  tick();
  chatTimer = setInterval(tick, 100);
}

function timeUp() {
  const chat = game.current;

  beep(150, 0.4, 'sawtooth', 0.08);

  game.endReason = `ไม่ตอบภายใน ${TIME_LIMIT} วินาที`;

  if (chat.isScam) {
    game.seenScams[chat.type] = chat.tip;
  }

  showResult(
    chat,
    'timeout',
    false,
    `<h2 class="no">⏰ หมดเวลา!</h2>
     <p>ไม่ตอบภายใน ${TIME_LIMIT} วินาที เกมจบ</p>`,
    true
  );
}

/* ==========================================================================
   10) ปฏิกิริยาตัวละคร
   ========================================================================== */

function reactionHtml(chat, action, isCorrect) {
  const kid = chat.kid;

  if (kid && !chat.isScam && action !== 'timeout') {
    return action === 'reply'
      ? `<p>😊 <b>${kid.name}</b>: ดีใจจังเลย ขอบคุณนะ</p>`
      : `<p>😢 <b>${kid.name}</b>: ทำไมถึงบล็อก${kid.me}ล่ะ น้อยใจนะ...</p>`;
  }

  if (isCorrect) {
    const first = game.kids[0];

    return `<p>👏 <b>${first.name}</b>: ${game.role}เก่งมาก!</p>`;
  }

  return '';
}

/* ==========================================================================
   11) แถบสถานะ
   ========================================================================== */

function hudHtml() {
  return `
    <div class="px bar">
      <span>📅 วันที่ ${game.day}/${MAX_DAYS}</span>
      <span>💬 แชท ${Math.min(game.chatIndex + 1, game.queue.length)}/${game.queue.length}</span>
      <span>💰 ${Math.max(game.money, 0)} บาท</span>
      <span>📞 ${game.callsLeft}</span>
      <span>💔 พลาดได้ ${game.blocksLeft}</span>
    </div>
  `;
}

function sceneHtml() {
  return `
    <div class="px scene">
      <div class="win"></div>
      <div class="rug"></div>
      <div class="sofa"></div>

      <div class="clk">${game.clock || '08:00'}</div>

      <div class="tre">
        <img src="tree.png" alt=""
          onerror="this.replaceWith('🌳')">
      </div>

      <div class="pet">
        <img
          src="${game.day % 2 ? 'catsleep.png' : 'dogsleep.png'}"
          alt=""
          onerror="this.replaceWith('${game.day % 2 ? '🐱' : '🐶'}')">
      </div>

      <img class="el" src="${game.elderImg}" alt="">
    </div>
  `;
}

/* ==========================================================================
   12) ตัวเกม
   ========================================================================== */

let game;

/* ---------- หน้าแรก ---------- */

function showTitle() {
  stopTimer();

  app.innerHTML = `
    <div class="px">
      <h1>เช็กก่อนเชื่อ หลานหรือมิจ</h1>

      <p>
        คุณต้องเล่นเป็นคุณตาหรือคุณยาย
        ตรวจสอบว่าใครเป็นหลานตัวจริงหรือมิจฉาชีพ
        เป็นเวลา ${MAX_DAYS} วัน
      </p>

      <p>
        <b>กติกา:</b>
        เริ่มด้วยเงินเก็บ ${START_MONEY} บาท
        · ได้เพิ่มวันละ ${DAY_INCOME} บาท
        · โดนมิจฉาชีพหลอกได้ครั้งละ -${PENALTY} บาท
      </p>

      <p>
        💀🥀 บล็อกหรือวางสายใส่หลานตัวจริงพลาดได้
        ${FREE_BLOCKS} ครั้ง
      </p>

      <p>
        ⏳ ต้องตอบภายใน ${TIME_LIMIT} วินาที
        และโทรถามได้ ${START_CALLS} ครั้ง
      </p>

      <p>
        💸 เงินเก็บสูงสุด:
        <b>${getHighScore()}</b>
      </p>

      <h2>เลือกตัวละคร</h2>

      <div class="row">
        <button class="b3" id="g1">👴 คุณตา</button>
        <button class="b3" id="g2">👵 คุณยาย</button>
      </div>
    </div>
  `;

  $('#g1').onclick = () => startGame('ตา');
  $('#g2').onclick = () => startGame('ยาย');
}

/* ---------- เริ่มเกมใหม่ ---------- */

function startGame(role) {
  startBackgroundMusic();
  beep(523);

  game = {
    role,
    day: 1,
    chatIndex: 0,
    money: START_MONEY,
    callsLeft: START_CALLS,
    blocksLeft: FREE_BLOCKS,
    endReason: '',
    correct: 0,
    seenScams: {},
    kids: shuffle(KIDS).slice(0, 3),
    elderImg: makeAvatar(
      '#e5e5e5',
      '#e8bf96',
      role === 'ตา' ? '#4a7bd0' : '#d05a9a'
    ),
    queue: [],
    current: null,
    clock: '08:00',
    calledThisChat: false,
    inspected: false,
    usedFill: new Set(),
  };

  startDay();
}

/* ---------- เริ่มวันใหม่ ---------- */

function startDay() {
  const level = game.day <= 2
    ? 0
    : game.day <= 5
      ? 1
      : 2;

  const total = MIN_CHATS + randInt(MAX_CHATS - MIN_CHATS + 1);

  const scamCount = MIN_SCAMS +
    randInt(Math.min(3, total - MIN_SCAMS - 1));

  const realCount = total - scamCount;

  const samples = CHAT_TEMPLATES.map((make, index) => ({
    index,
    info: make(game.kids[0], game.role),
  }));

  const pickN = (filterFn, count) => {
    const pool = shuffle(
      samples.filter(filterFn).map(s => s.index)
    );

    return Array.from(
      { length: count },
      (_, i) => pool[i % pool.length]
    );
  };

  const scamIdx = pickN(
    s => s.info.isScam &&
      s.info.level <= level &&
      s.info.level >= level - 1,
    scamCount
  );

  const realIdx = pickN(
    s => !s.info.isScam && s.info.level <= level,
    realCount
  );

  game.queue = shuffle([...scamIdx, ...realIdx]);
  game.chatIndex = 0;
  game.usedFill = new Set();

  showChat();
}

/* ---------- แสดงแชทถัดไป ---------- */

function showChat() {
  const kid = game.kids[randInt(game.kids.length)];

  const chat = CHAT_TEMPLATES[
    game.queue[game.chatIndex]
  ](kid, game.role);

  expandMessages(chat);

  chat.time = timeFor(
    game.chatIndex,
    game.queue.length
  );

  game.clock = chat.time;
  game.calledThisChat = false;
  game.inspected = false;

  renderChat(chat);
}

/* ==========================================================================
   13) วาดหน้าแชท
   ========================================================================== */

function renderChat(chat) {
  stopTimer();

  game.current = chat;

  const kidsHtml = game.kids.map(k => `
    <div class="kid">
      <img src="${kidAvatar(k)}" alt="">
      <span>
        <b>${k.name}</b>
        🆔 ${k.id} · ${k.hobby}
      </span>
    </div>
  `).join('');

  const avatarSrc = chat.kid
    ? kidAvatar(chat.kid)
    : unknownAvatar;

  const bubbles = chat.messages
    .map(() => '<div class="bb"></div>')
    .join('');

  const userReply = chat.userReply
    ? `<div class="bb me">${chat.userReply}</div>`
    : '';

  const slip = chat.hasSlip
    ? `<img class="slip" alt="สลิป" src="${makeFakeSlip()}">`
    : '';

  const attachment = chat.attachment
    ? `
      <div class="lens" id="ln">
        🔒 มีลิงก์/บัญชีแนบมา
        <button id="lz" class="b3">🔍 ส่องดู</button>
      </div>
    `
    : '';

  const canCall = game.callsLeft > 0 && !game.calledThisChat;

  const labels = chat.isCall
    ? [
        '💸 โอนให้',
        '📵 วางสาย',
        '🧠 ถามเรื่องส่วนตัว'
      ]
    : [
        chat.isFollowUp ? 'ทำตามที่ขอ' : 'ตอบกลับ',
        'บล็อก',
        '📞 โทรถาม'
      ];

  app.innerHTML = `
    ${hudHtml()}
    ${sceneHtml()}

    <details class="px"
      ${game.day === 1 && game.chatIndex === 0 ? 'open' : ''}>

      <summary>📒 สมุดของ${game.role}</summary>

      <b>หลานตัวจริง:</b>
      ${kidsHtml}

      <b>🚚 ส่งไว Express</b>
      ไอดีจริง: <b>${COMPANY_ID}</b>
      (เหมือนเดิมทุกครั้ง)

      <br>

      <b>ตรวจทุกแชท:</b>

      <ul>
        <li>ไอดีตรงกับสมุดทุกตัวอักษรไหม</li>
        <li>เรื่องที่คุยตรงกับนิสัยของหลานไหม</li>
        <li>ขอเงิน เร่งด่วน หรือให้เก็บความลับไหม</li>
        <li>ลิงก์หรือบัญชีแปลกไหม</li>
      </ul>

      <b>🔎 ${DAILY_HINTS[game.day - 1]}</b>
    </details>

    <div class="px">

      <div class="chat">
        <img class="av" src="${avatarSrc}" alt="">

        <div class="pf">
          <b>${chat.profile[0]}</b>
          <span>🆔 ${chat.profile[1]}</span>
        </div>
      </div>

      <div class="msgs">
        ${userReply}
        ${bubbles}
        ${slip}
        ${attachment}

        <div class="rd">
          ${chat.isCall ? '📞 สายเรียกเข้า' : 'อ่านแล้ว'}
          ${chat.time}
        </div>
      </div>

    </div>

    <div class="px timer">
      <span id="tt">⏳ กำลังพิมพ์...</span>
      <div class="tbar">
        <div id="tf"></div>
      </div>
    </div>

    <div class="hint" id="hint"></div>

    <div class="row">
      <button class="b1" id="r">${labels[0]}</button>
      <button class="b2" id="b">${labels[1]}</button>
      <button class="b3" id="c"
        ${canCall ? '' : 'disabled'}>
        ${labels[2]} (${game.callsLeft})
      </button>
    </div>
  `;

  typeMessages(chat.messages, startTimer);

  if ($('#lz')) {
    $('#lz').onclick = () => {
      game.inspected = true;
      beep(700, 0.1);

      $('#ln').innerHTML =
        '🔍 ' +
        chat.attachment.replace(
          /(https?:\/\/[^\s/]+)/,
          '<b class="no">$1</b>'
        );
    };
  }

  $('#r').onclick = () => decide('reply');
  $('#b').onclick = () => decide('block');
  $('#c').onclick = () => callFamily(chat);
}

/* ==========================================================================
   14) โทรถาม
   ========================================================================== */

function callFamily(chat) {
  if (!game.callsLeft || game.calledThisChat) return;

  game.callsLeft--;
  game.calledThisChat = true;

  beep(440, 0.2);

  const hint = $('#hint');

  hint.style.display = 'block';

  if (chat.isCall) {
    hint.innerHTML = '🧠 ' +
      (chat.isScam ? chat.askFake : chat.askReal);
  } else {
    hint.innerHTML = chat.isScam
      ? '📞 โทรถามแล้ว: "ไม่ใช่ของจริง ไม่ได้ส่งมาเลย ระวังโดนหลอกนะ!"'
      : '📞 โทรถามแล้ว: "ใช่ ส่งไปเองจริง ไม่ต้องห่วง"';
  }

  $('#c').disabled = true;

  $('#c').textContent =
    `${chat.isCall ? '🧠 ถามเรื่องส่วนตัว' : '📞 โทรถาม'} (${game.callsLeft})`;
}

/* ==========================================================================
   15) ตัดสินใจ
   ========================================================================== */

function decide(action) {
  stopTimer();

  const chat = game.current;

  if (
    action === 'reply' &&
    chat.isScam &&
    chat.followUp &&
    !chat.isFollowUp
  ) {
    renderChat({
      ...chat,
      messages: chat.followUp.messages,
      attachment: chat.followUp.attachment,
      userReply: chat.followUp.reply,
      isFollowUp: true,
      hasSlip: false,
    });

    return;
  }

  const isCorrect = (action === 'reply') === !chat.isScam;

  let isGameOver = false;
  let resultHtml;

  if (chat.isScam) {
    game.seenScams[chat.type] = chat.tip;
  }

  if (isCorrect) {
    game.correct++;

    beep(660, 0.1);
    setTimeout(() => beep(880, 0.15), 110);

    resultHtml =
      '<h2 class="ok">✅ ถูกต้อง! เงินเก็บปลอดภัย</h2>';

  } else if (action === 'block') {

    const what = chat.isCall
      ? 'วางสายใส่หลานตัวจริง'
      : 'บล็อกคนจริงไปซะแล้ว';

    beep(200, 0.3, 'sawtooth', 0.06);

    if (game.blocksLeft > 0) {
      game.blocksLeft--;

      resultHtml = `
        <h2 class="no">🚫 ${what} (ไม่เสียเงิน)</h2>

        <p>
          หลานน้อยใจนิดหน่อย แต่ยังให้อภัย
          · ${game.blocksLeft > 0
            ? `พลาดแบบนี้ได้อีก ${game.blocksLeft} ครั้ง`
            : '<b>ครั้งหน้าพลาดอีก เกมจบ!</b>'}
        </p>
      `;

    } else {
      isGameOver = true;

      game.endReason =
        `${what}เป็นครั้งที่ ${FREE_BLOCKS + 1} หลานน้อยใจจนไม่คุยด้วยแล้ว`;

      resultHtml = `
        <h2 class="no">💔 หลานน้อยใจจนไม่คุยด้วยแล้ว</h2>
        <p>${what}เป็นครั้งที่ ${FREE_BLOCKS + 1} เกมจบ</p>
      `;
    }

  } else {

    game.money -= PENALTY;

    isGameOver = game.money <= 0;

    if (isGameOver) {
      game.endReason = 'เงินเก็บหมดเพราะโดนมิจฉาชีพหลอก';
    }

    beep(150, 0.4, 'sawtooth', 0.08);

    const what = chat.isCall
      ? 'โอนเงินให้มิจฉาชีพ'
      : 'โดนหลอกแล้ว';

    resultHtml = `
      <h2 class="no">❌ ${what} -${PENALTY} บาท</h2>

      <p>
        เหลือเงินเก็บ ${Math.max(game.money, 0)} บาท
        ${isGameOver ? '(เงินหมด!)' : ''}
      </p>
    `;
  }

  showResult(
    chat,
    action,
    isCorrect,
    resultHtml,
    isGameOver
  );
}

/* ==========================================================================
   16) หน้าสรุปผลต่อแชท
   ========================================================================== */

function showResult(chat, action, isCorrect, resultHtml, isGameOver) {
  stopTimer();

  app.innerHTML = `
    ${hudHtml()}

    <div class="px">
      ${resultHtml}

      ${reactionHtml(chat, action, isCorrect)}

      <p>
        <b>ประเภท:</b>
        ${chat.type}
      </p>

      <p>
        <b>จุดสังเกต:</b>
        ${chat.why}
      </p>

      <p>
        <b>วิธีป้องกัน:</b>
        ${chat.tip}
      </p>

      <button id="n">
        ${isGameOver ? 'ดูผลสรุป' : 'ไปต่อ'}
      </button>
    </div>
  `;

  $('#n').onclick = () => {

    if (isGameOver) {
      return showEnding(false);
    }

    game.chatIndex++;

    if (game.chatIndex < game.queue.length) {
      return showChat();
    }

    if (game.day < MAX_DAYS) {
      return showDayEnd();
    }

    showEnding(true);
  };
}

/* ==========================================================================
   17) จบวัน
   ========================================================================== */

function showDayEnd() {
  game.money += DAY_INCOME;

  beep(784, 0.3);

  app.innerHTML = `
    ${hudHtml()}

    <div class="px">
      <h2>🌙 จบวันที่ ${game.day}</h2>

      <p>
        ผ่านวันนี้ได้
        ได้เงินเพิ่ม +${DAY_INCOME} บาท
        (เงินเก็บ ${game.money} บาท)
        พรุ่งนี้ยากขึ้นอีกนิด
      </p>

      <button id="nd">
        เริ่มวันที่ ${game.day + 1}
      </button>
    </div>
  `;

  $('#nd').onclick = () => {
    game.day++;
    startDay();
  };
}

/* ==========================================================================
   18) จบเกม
   ========================================================================== */

function showEnding(isWin) {
  const finalMoney = Math.max(game.money, 0);

  const oldHighScore = getHighScore();

  saveHighScore(finalMoney);

  const lessons =
    Object.values(game.seenScams)
      .map(tip => `<li>${tip}</li>`)
      .join('') ||
    '<li>ยังไม่เจอมิจฉาชีพเลย</li>';

  app.innerHTML = `
    <div class="px">

      <h1>
        ${isWin
          ? `🏆 ผ่านครบ ${MAX_DAYS} วัน!`
          : '💔 จบเกม'}
      </h1>

      ${game.endReason
        ? `<p class="no"><b>สาเหตุ:</b> ${game.endReason}</p>`
        : ''}

      <p>
        ${finalMoney > oldHighScore
          ? '🎉 สถิติใหม่!'
          : '🏅 เงินเก็บสูงสุด ' + oldHighScore}
      </p>

      <p>
        เงินเก็บ <b>${finalMoney}</b> บาท
        · ตัดสินถูก ${game.correct} แชท
        · ไปถึงวันที่ ${game.day}
      </p>

      <h2>สิ่งที่ได้เรียนรู้</h2>

      <ul>
        ${lessons}
      </ul>

      <h2>เคล็ดลับการป้องกันและสังเกตมิจฉาชีพ</h2>

      <ul>
        <li>ตรวจสอบความน่าเชื่อถือของแหล่งข้อมูลก่อนทำธุรกรรม</li>
        <li>ห้ามบอก OTP หรือรหัสผ่านกับใคร</li>
        <li>ระวังคนที่เร่งให้โอนเงินหรือกรอกข้อมูล</li>
        <li>ระมัดระวังการคลิกลิงก์จากแหล่งที่ไม่น่าเชื่อถือ</li>
        <li>ติดตามข่าวสารและเรียนรู้วิธีการหลอกลวงที่เป็นปัจจุบัน</li>
      </ul>

      <button id="a">🔁 เล่นใหม่</button>

    </div>
  `;

  $('#a').onclick = showTitle;

  beep(isWin ? 880 : 120, 0.5);
}

/* ==========================================================================
   19) เริ่มโปรแกรม
   ========================================================================== */

showTitle();