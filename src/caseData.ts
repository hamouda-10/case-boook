import type { CSSProperties } from 'react';

export const ASSETS = {
  room: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034003_29e8ed68-a208-4a3c-8915-9aaf912a08c1.png&w=1344&q=85',
  roomloop:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261214_034208_f6f4ee52-2ecb-451d-a587-61097b6994c8.mp4',
  portrait:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034005_ac46948f-615e-4d89-b55f-28328895fd24.png&w=660&q=85',
  base07:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034007_b4b15e7e-e1ed-48a2-85a0-dc5e5155e508.png&w=1024&q=85',
  base08:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034013_beb9b956-06b3-4e2a-8ede-ee2f07f7683f.png&w=1024&q=85',
  base09:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034016_39e9e409-1173-4e6e-bfa3-85a47ad936d7.png&w=1024&q=85',
  ink07:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034156_cea30f73-b579-446b-a409-0f2b56f21287.png&w=1024&q=85',
  ink08:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034158_7717ba5f-0d0a-459b-8f22-b887d68c4832.png&w=1024&q=85',
  ink09:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034200_3920ab23-51b1-4bff-852b-fddc1e3f78e4.png&w=1024&q=85',
  sheetA:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034009_57542f19-154a-4c62-84f3-b8fc1f4aa3da.png&w=1024&q=85',
  sheetB:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034011_8cbe4471-2567-4bf0-9f69-75d50e509a94.png&w=1024&q=85',
  sheet08:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034015_cacc2e5b-668d-4355-ad8b-deeda9d453c8.png&w=1024&q=85',
  sheet09:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_034054_9e20b0d9-1ac3-4993-94e5-2eb067d44fb9.png&w=1024&q=85',
} as const;

export type SheetKey = 'sheetA' | 'sheetB' | 'sheet08' | 'sheet09';

export interface SpriteDef {
  sheet: SheetKey;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const SPRITES = {
  magnifier: { sheet: 'sheetA', x: 116, y: 22, w: 275, h: 484 },
  suspect07: { sheet: 'sheetA', x: 530, y: 92, w: 469, h: 329 },
  photo07a: { sheet: 'sheetA', x: 66, y: 555, w: 382, h: 419 },
  photo07b: { sheet: 'sheetA', x: 577, y: 556, w: 377, h: 423 },
  note: { sheet: 'sheetB', x: 24, y: 66, w: 466, h: 392 },
  binder: { sheet: 'sheetB', x: 550, y: 175, w: 448, h: 228 },
  banner: { sheet: 'sheetB', x: 13, y: 675, w: 487, h: 174 },
  pin: { sheet: 'sheetB', x: 639, y: 654, w: 130, h: 202 },
  watch: { sheet: 'sheet08', x: 28, y: 22, w: 462, h: 462 },
  suspect08: { sheet: 'sheet08', x: 524, y: 73, w: 474, h: 383 },
  photo08a: { sheet: 'sheet08', x: 60, y: 532, w: 388, h: 459 },
  photo08b: { sheet: 'sheet08', x: 567, y: 534, w: 388, h: 457 },
  key: { sheet: 'sheet09', x: 12, y: 32, w: 465, h: 438 },
  suspect09: { sheet: 'sheet09', x: 516, y: 72, w: 494, h: 371 },
  photo09a: { sheet: 'sheet09', x: 58, y: 512, w: 393, h: 467 },
  photo09b: { sheet: 'sheet09', x: 572, y: 515, w: 386, h: 467 },
} as const satisfies Record<string, SpriteDef>;

export type SpriteKey = keyof typeof SPRITES;

export function spriteStyle(key: SpriteKey): CSSProperties {
  const sp = SPRITES[key];
  const url = ASSETS[sp.sheet];
  return {
    backgroundImage: `url("${url}")`,
    backgroundSize: `${(1024 / sp.w) * 100}% ${(1024 / sp.h) * 100}%`,
    backgroundPosition: `${(sp.x / (1024 - sp.w)) * 100}% ${(sp.y / (1024 - sp.h)) * 100}%`,
    backgroundRepeat: 'no-repeat',
    aspectRatio: `${sp.w} / ${sp.h}`,
    width: '100%',
  };
}

export function spriteHeight(key: SpriteKey, width: number): number {
  const sp = SPRITES[key];
  return width * (sp.h / sp.w);
}

// 3D Book Pose & Projection Math (Section 6)
export const BOOK_W = 900;
export const BOOK_H = 605;
export const STAGE_W = 1020;
export const STAGE_H = 700;
export const STAGE_LEFT = 400;
export const STAGE_TOP = 60;

export const POSE = {
  cx: 528.741,
  cy: 295.829,
  s: 0.984,
  rxDeg: 19.846,
  ryDeg: 22.04,
  rzDeg: -11.131,
  P: 1428.395,
} as const;

const DEG = Math.PI / 180;

export function project(
  u: number,
  v: number,
  z: number,
  tiltXDeg = 0,
  tiltYDeg = 0
): [number, number] {
  const x = (u - BOOK_W / 2) * POSE.s;
  const y = (v - BOOK_H / 2) * POSE.s;
  const zz = z * POSE.s;

  const a = (POSE.ryDeg + tiltYDeg) * DEG;
  const cosA = Math.cos(a);
  const sinA = Math.sin(a);
  const x1 = x * cosA + zz * sinA;
  const zz1 = -x * sinA + zz * cosA;

  const b = (POSE.rxDeg + tiltXDeg) * DEG;
  const cosB = Math.cos(b);
  const sinB = Math.sin(b);
  const y1 = y * cosB - zz1 * sinB;
  const zz2 = y * sinB + zz1 * cosB;

  const c = POSE.rzDeg * DEG;
  const cosC = Math.cos(c);
  const sinC = Math.sin(c);
  const X = x1 * cosC - y1 * sinC;
  const Y = x1 * sinC + y1 * cosC;

  const k = POSE.P / (POSE.P - zz2);
  return [POSE.cx + X * k, POSE.cy + Y * k];
}

export function unproject(
  targetX: number,
  targetY: number,
  z: number,
  tiltXDeg = 0,
  tiltYDeg = 0
): [number, number] {
  let u = BOOK_W / 2;
  let v = BOOK_H / 2;
  for (let i = 0; i < 12; i++) {
    const [px, py] = project(u, v, z, tiltXDeg, tiltYDeg);
    const ex = px - targetX;
    const ey = py - targetY;
    if (Math.abs(ex) < 1e-4 && Math.abs(ey) < 1e-4) break;
    const [pux, puy] = project(u + 1, v, z, tiltXDeg, tiltYDeg);
    const [pvx, pvy] = project(u, v + 1, z, tiltXDeg, tiltYDeg);
    const j11 = pux - px;
    const j21 = puy - py;
    const j12 = pvx - px;
    const j22 = pvy - py;
    const det = j11 * j22 - j12 * j21;
    if (Math.abs(det) < 1e-9) break;
    u -= (j22 * ex - j12 * ey) / det;
    v -= (-j21 * ex + j11 * ey) / det;
  }
  return [u, v];
}

/**
 * Corrects item center (x, y) at height z above the page so it visually lands
 * directly over flat page spot (x, y, 0) at rest.
 */
export function correctedCenter(x: number, y: number, z: number): [number, number] {
  const [sx, sy] = project(x, y, 0, 0, 0);
  return unproject(sx, sy, z, 0, 0);
}

export interface EvidenceDetail {
  id: string;
  title: string;
  category: string;
  sprite: SpriteKey;
  summary: string;
  clueNote: string;
  caseLabel: string;
}

export interface EvidencePlacement {
  sprite: SpriteKey;
  x: number;
  y: number;
  w: number;
  r: number;
  z: number;
  ariaLabel: string;
  detail: EvidenceDetail;
}

export interface CaseDefinition {
  id: string;
  numberArabic: string;
  bannerText: string;
  baseImage: string;
  inkImage: string;
  paragraphs: [string, string];
  stringPoints: Array<[number, number]>;
  stringClosed: boolean;
  suspect: EvidencePlacement;
  photoA: EvidencePlacement;
  photoB: EvidencePlacement;
  cutout?: EvidencePlacement;
}

export const TORN_NOTE_DETAIL: EvidenceDetail = {
  id: 'torn-note',
  title: 'المذكرة الممزقة',
  category: 'قرينة مكتوبة بخط اليد',
  sprite: 'note',
  caseLabel: 'ملف مشترك — سجل مارا كويل',
  summary:
    'ورقة مقطوعة على عجل من دفتر جيبٍ قديم، تحمل سطراً واحداً بحبرٍ داكن: «قابلني عند البوابة الجنوبية بعد الإحاطة».',
  clueNote:
    'ألياف الورق الممزق تطابق أوراق السجل الرسمي لمحطة ويكسمور، ما يشير إلى أن كاتب الرسالة يعمل داخل البلدة نفسها.',
};

export const CASES: CaseDefinition[] = [
  {
    id: 'case07',
    numberArabic: '٠٧',
    bannerText: '— القضية ٠٧ —',
    baseImage: ASSETS.base07,
    inkImage: ASSETS.ink07,
    paragraphs: [
      'تبدأ القضية السابعة عند البوابة الجنوبية لبلدة ويكسمور القديمة، حيث توقّفت ساعة برج الجرس عند التاسعة في ليلةٍ ساكنة. خريطة البلدة، وصورتان، ومذكرةٌ ممزقة هي كل ما تملكه مارا كويل قبل أن تستيقظ المدينة ويبرد الأثر.',
      'حرّك العدسة ببطءٍ فوق الصفحتين لتكشف الملاحظات الخفية التي لن يُظهرها الحبر وحده أبداً.',
    ],
    stringPoints: [
      [163, 231],
      [96, 394],
      [261, 363],
    ],
    stringClosed: true,
    suspect: {
      sprite: 'suspect07',
      x: 722,
      y: 168,
      w: 352,
      r: -5,
      z: 13,
      ariaLabel: 'بطاقة المشتبه به في القضية السابعة',
      detail: {
        id: 'suspect-07',
        title: 'ملف المشتبه به — القضية ٠٧',
        category: 'بطاقة اشتباه',
        sprite: 'suspect07',
        caseLabel: 'القضية ٠٧ · ويكسمور القديمة',
        summary:
          'شوهد قرب الجسر الحجري قبل توقّف ساعة برج الجرس بعشر دقائق فقط، ويُصرّ على أنه لم يعبر البوابة الجنوبية تلك الليلة.',
        clueNote:
          'تفحّص المسار المضيء بالعدسة المكبّرة قرب النهر؛ فهناك علامة عبورٍ تتناقض تماماً مع شهادته.',
      },
    },
    photoA: {
      sprite: 'photo07a',
      x: 572,
      y: 352,
      w: 182,
      r: -3,
      z: 11,
      ariaLabel: 'صورة فوتوغرافية أولى للقضية السابعة',
      detail: {
        id: 'photo-07a',
        title: 'مشهد الجسر الحجري ليلاً',
        category: 'صورة فوتوغرافية',
        sprite: 'photo07a',
        caseLabel: 'القضية ٠٧ · ويكسمور القديمة',
        summary:
          'التُقطت قبيل الفجر عند منعطف النهر القديم؛ تُظهر ضباباً خفيفاً ومصباحاً وحيداً لا يزال مشتعلاً خلف البوابة.',
        clueNote:
          'الزاوية المطلة على برج الجرس تكشف أن العقارب لم تتوقف بعطلٍ ميكانيكي، بل جرى تثبيتها عمداً.',
      },
    },
    photoB: {
      sprite: 'photo07b',
      x: 697,
      y: 434,
      w: 178,
      r: 8,
      z: 14,
      ariaLabel: 'صورة فوتوغرافية ثانية للقضية السابعة',
      detail: {
        id: 'photo-07b',
        title: 'آثار الأقدام قرب الشجرة العتيقة',
        category: 'صورة فوتوغرافية',
        sprite: 'photo07b',
        caseLabel: 'القضية ٠٧ · ويكسمور القديمة',
        summary:
          'طبعات حذاءٍ موحل تتجه شرقاً بعيداً عن البوابة الجنوبية وتنقطع فجأة عند حافة الطريق المرصوف.',
        clueNote:
          'اتجاه الخطوات المتقاطعة يشير إلى شخصين التقيا هنا ثم افترقا على عجل بعد دقّة التاسعة.',
      },
    },
  },
  {
    id: 'case08',
    numberArabic: '٠٨',
    bannerText: '— القضية ٠٨ —',
    baseImage: ASSETS.base08,
    inkImage: ASSETS.ink08,
    paragraphs: [
      'تنتقل القضية الثامنة نحو المرفأ، حيث جرف المدّ ساعة جيبٍ نحاسية تحت المنارة القديمة عند انحسار البحر. شوهدت امرأةٌ بقبعةٍ عريضة على الرصيف عند الغسق، وأبحرت العبّارة الليلية قبل موعدها بإحدى عشرة دقيقة.',
      'حرّك العدسة ببطءٍ فوق الصفحتين لتكشف ما حاول المدّ الصاعد جاهداً أن يمحو أثره.',
    ],
    stringPoints: [
      [379, 283],
      [341, 440],
      [501, 408],
    ],
    stringClosed: false,
    suspect: {
      sprite: 'suspect08',
      x: 722,
      y: 168,
      w: 352,
      r: -4,
      z: 13,
      ariaLabel: 'بطاقة المشتبه بها في القضية الثامنة — السيدة ذات القبعة العريضة',
      detail: {
        id: 'suspect-08',
        title: 'السيدة ذات القبعة العريضة',
        category: 'بطاقة اشتباه',
        sprite: 'suspect08',
        caseLabel: 'القضية ٠٨ · المرفأ والمنارة',
        summary:
          'ظهرت على الرصيف البحري عند الغسق تحمل حقيبة جلدية صغيرة، وغادرت قبل وصول حارس المنارة بدقائق معدودة.',
        clueNote:
          'لم يُسجَّل اسمها في قائمة ركاب العبّارة الليلية، غير أن الحبر الخفي على خريطة المرفأ يرسم مسارها نحو القارب الجانبي.',
      },
    },
    photoA: {
      sprite: 'photo08a',
      x: 690,
      y: 388,
      w: 168,
      r: -4,
      z: 11,
      ariaLabel: 'صورة الرصيف البحري عند الغسق',
      detail: {
        id: 'photo-08a',
        title: 'الرصيف البحري عند الغسق',
        category: 'صورة فوتوغرافية',
        sprite: 'photo08a',
        caseLabel: 'القضية ٠٨ · المرفأ والمنارة',
        summary:
          'أعمدة المرسى الخشبية شبه خالية، بينما يتأرجح حبلٌ مقطوع حديثاً قرب رصيف العبّارة الليلية.',
        clueNote:
          'انطلاق العبّارة مبكراً بإحدى عشرة دقيقة لم يكن خطأً في الجدول، بل محاولةً للهرب قبل هبوب العاصفة.',
      },
    },
    photoB: {
      sprite: 'photo08b',
      x: 800,
      y: 472,
      w: 160,
      r: 6,
      z: 14,
      ariaLabel: 'صورة المنارة القديمة',
      detail: {
        id: 'photo-08b',
        title: 'المنارة القديمة عند الجَزر',
        category: 'صورة فوتوغرافية',
        sprite: 'photo08b',
        caseLabel: 'القضية ٠٨ · المرفأ والمنارة',
        summary:
          'صخور الساحل المكشوفة أسفل البرج الحجري، في الموضع ذاته الذي عُثر فيه على ساعة الجيب النحاسية.',
        clueNote:
          'انطفأ مصباح المنارة لثلاث دقائق كاملة وقت مغادرة العبّارة — إشارة متفق عليها مع جهةٍ في عرض البحر.',
      },
    },
    cutout: {
      sprite: 'watch',
      x: 566,
      y: 520,
      w: 128,
      r: -10,
      z: 26,
      ariaLabel: 'ساعة جيب نحاسية',
      detail: {
        id: 'cutout-watch',
        title: 'ساعة الجيب النحاسية',
        category: 'دليل مادي',
        sprite: 'watch',
        caseLabel: 'القضية ٠٨ · المرفأ والمنارة',
        summary:
          'ساعة جيبٍ قديمة تسلّل إليها ماء البحر فتجمّدت عقاربها تماماً عند التوقيت الذي غادرت فيه العبّارة المرفأ.',
        clueNote:
          'الغطاء الخلفي يحمل خدشاً دقيقاً يطابق رمز الرصيف الثالث في محطة القطار — الخيط الذي يقود إلى القضية التاسعة.',
      },
    },
  },
  {
    id: 'case09',
    numberArabic: '٠٩',
    bannerText: '— القضية ٠٩ —',
    baseImage: ASSETS.base09,
    inkImage: ASSETS.ink09,
    paragraphs: [
      'تنتهي القضية التاسعة في محطة القطار القديمة، حيث عُثر على مفتاحٍ نحاسي صغير مُلصَقٍ أسفل الرصيف الثالث. يُقسم ناظر المحطة أن قطار التاسعة والربع لم يُغادر، غير أن جدول المواعيد ومكتب التذاكر وبرج المياه تروي حكايةً أخرى.',
      'حرّك العدسة ببطءٍ فوق الصفحتين لتكشف القرينة الوحيدة التي لم يكن يُفترض بأحدٍ العثور عليها.',
    ],
    stringPoints: [
      [251, 322],
      [386, 290],
      [51, 540],
    ],
    stringClosed: false,
    suspect: {
      sprite: 'suspect09',
      x: 722,
      y: 168,
      w: 352,
      r: -5,
      z: 13,
      ariaLabel: 'بطاقة المشتبه به في القضية التاسعة — ناظر المحطة',
      detail: {
        id: 'suspect-09',
        title: 'ناظر المحطة العجوز',
        category: 'بطاقة اشتباه',
        sprite: 'suspect09',
        caseLabel: 'القضية ٠٩ · محطة القطار القديمة',
        summary:
          'أمضى ثلاثين عاماً في خدمة الخط الحديدي، ويُقسم أن قطار التاسعة والربع بقي متوقفاً طوال الليل خلف برج المياه.',
        clueNote:
          'دفتر التذاكر يكشف تذكرةً واحدةً مفقودة الرقم، وممرّر العدسة المكبّرة على جدول المواعيد يفضح التعديل السري.',
      },
    },
    photoA: {
      sprite: 'photo09a',
      x: 690,
      y: 388,
      w: 168,
      r: -3,
      z: 11,
      ariaLabel: 'صورة الرصيف الثالث في المحطة',
      detail: {
        id: 'photo-09a',
        title: 'الرصيف الثالث المهجور',
        category: 'صورة فوتوغرافية',
        sprite: 'photo09a',
        caseLabel: 'القضية ٠٩ · محطة القطار القديمة',
        summary:
          'قضبان حديدية لامعة من أثر بخارٍ حديث، رغم أن سجل المحطة يدّعي عدم مرور أي عربةٍ هنا منذ أسبوع.',
        clueNote:
          'أسفل المقعد الحديدي على هذا الرصيف كان المفتاح النحاسي مُثبّتاً بعنايةٍ بانتظار من يلتقطه.',
      },
    },
    photoB: {
      sprite: 'photo09b',
      x: 800,
      y: 472,
      w: 160,
      r: 7,
      z: 14,
      ariaLabel: 'صورة مكتب التذاكر القديم',
      detail: {
        id: 'photo-09b',
        title: 'مكتب التذاكر القديم',
        category: 'صورة فوتوغرافية',
        sprite: 'photo09b',
        caseLabel: 'القضية ٠٩ · محطة القطار القديمة',
        summary:
          'نافذة خشبية مغلقة ودفتر قيودٍ مفتوح على صفحة التاسعة والربع، مع بقعة حبرٍ طازجة قرب خانة الملاحظات.',
        clueNote:
          'بمقارنة خط اليد هنا مع المذكرة الممزقة في القضية السابعة يتضح أن الخيوط الثلاثة تقود إلى شخصٍ واحد.',
      },
    },
    cutout: {
      sprite: 'key',
      x: 566,
      y: 522,
      w: 128,
      r: 8,
      z: 26,
      ariaLabel: 'مفتاح نحاسي ببطاقة حمراء',
      detail: {
        id: 'cutout-key',
        title: 'المفتاح النحاسي ذو البطاقة الحمراء',
        category: 'دليل مادي',
        sprite: 'key',
        caseLabel: 'القضية ٠٩ · محطة القطار القديمة',
        summary:
          'مفتاحٌ نحاسي صغير مربوط بخيطٍ وبطاقة حمراء باهتة، وُجد ملصقاً في الجهة السفلية لحافة الرصيف الثالث.',
        clueNote:
          'يفتح هذا المفتاح غرفة التحويلات خلف برج المياه — المكان الذي اختبأ فيه القطار السري عند التاسعة والربع.',
      },
    },
  },
];

// Magnifier lens exact metrics (Section 7)
export const MAGNIFIER_W = 182;
export const MAGNIFIER_SCALE = MAGNIFIER_W / SPRITES.magnifier.w; // 182 / 275 ≈ 0.661818
export const MAGNIFIER_H = SPRITES.magnifier.h * MAGNIFIER_SCALE;
export const LENS_RING_X = 137 * MAGNIFIER_SCALE;
export const LENS_RING_Y = 138 * MAGNIFIER_SCALE;
export const LENS_RADIUS = 101 * MAGNIFIER_SCALE;
export const LENS_ZOOM = 1.65;
export const LENS_Z = 44;
export const LENS_REST_ROT = -23;

// Rest point: unproject frame point (835, 335) -> stage point (435, 275) at depth 44
export const LENS_REST_UV = unproject(835 - STAGE_LEFT, 335 - STAGE_TOP, LENS_Z, 0, 0);
