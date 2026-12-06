import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  users, partners, services, bookings, bookingItems, attendance, warehouses, inventoryItems, stockMovements,
  memberCards, cardTx, coupons, messages, notifications, banners, settings, radioGroups, radioMembers,
} from "@/db/schema";
import { hashPw } from "./auth";
import { px, r2 } from "./utils";
import { computeSplit, genCode } from "./booking";
import { BUDGET_PRICES } from "./prices";

// [category, nameEn, nameZh, priceAED, minutes, homeAvailable, pexelsImageId, popular]
type Row = [string, string, string, number, number, 0 | 1, number, (0 | 1)?];
const S: Row[] = [
  ["hair", "Wash & Blow Dry — Short", "洗发 + 吹造型（短发）", 120, 45, 1, 14615063, 1],
  ["hair", "Wash & Blow Dry — Long", "洗发 + 吹造型（长发）", 180, 60, 1, 10028673],
  ["hair", "Women's Haircut & Blow Dry", "女士剪发 + 吹造型", 250, 75, 1, 7755251, 1],
  ["hair", "Fringe / Bangs Trim", "刘海修剪", 60, 15, 1, 3993467],
  ["hair", "Hollywood Waves & Curls", "好莱坞大波浪", 220, 60, 1, 7440125],
  ["hair", "Evening Updo & Hairstyling", "晚宴盘发造型", 350, 75, 1, 28994566],
  ["hair", "Girls' Haircut (Under 12)", "女童剪发（12岁以下）", 90, 30, 1, 696285],
  ["hair", "Tape-in Hair Extensions (Full Set)", "胶带接发（全套）", 1800, 180, 0, 14615064],
  ["color", "Root Touch-Up", "补染发根", 280, 90, 0, 4981460],
  ["color", "Full Hair Colour — Medium", "全头染色（中长发）", 450, 120, 0, 3993323],
  ["color", "Balayage", "手刷挑染 Balayage", 1200, 210, 0, 7752412, 1],
  ["color", "Full Head Highlights", "全头挑染", 900, 180, 0, 8468125],
  ["color", "Ombré / Sombré", "渐变染", 950, 180, 0, 6391646],
  ["color", "Toner & Gloss", "调色光泽护理", 220, 45, 0, 4981476],
  ["color", "Colour Correction (from)", "颜色修正（起价）", 1500, 300, 0, 2799605],
  ["color", "Bleach & Lightening", "漂发提亮", 600, 150, 0, 3993140],
  ["treatments", "Keratin Treatment — Short Hair", "角蛋白直发护理（短发）", 750, 150, 0, 6503332, 1],
  ["treatments", "Keratin Treatment — Medium Hair", "角蛋白直发护理（中长发）", 950, 180, 0, 3356211, 1],
  ["treatments", "Keratin Treatment — Long Hair", "角蛋白直发护理（长发）", 1250, 210, 0, 23349912],
  ["treatments", "Hair Botox — Short Hair", "头发肉毒素修复（短发）", 650, 120, 0, 10416604, 1],
  ["treatments", "Hair Botox — Long Hair", "头发肉毒素修复（长发）", 950, 150, 0, 8789139],
  ["treatments", "Brazilian Blowout", "巴西柔顺护理", 1100, 180, 0, 6144281],
  ["treatments", "Nanoplastia Smoothing", "纳米塑形直发", 1200, 210, 0, 7195801],
  ["treatments", "Cysteine Smoothing (Formaldehyde-free)", "半胱氨酸顺滑（无甲醛）", 1100, 180, 0, 7195800],
  ["treatments", "Olaplex Bond Repair", "Olaplex 结构修复", 300, 45, 1, 3993290],
  ["treatments", "K18 Molecular Repair", "K18 分子修复", 280, 45, 1, 10028673],
  ["treatments", "Kérastase Fusio-Dose Ritual", "卡诗定制护理", 250, 45, 1, 14615064],
  ["treatments", "Moroccanoil Hair Spa", "摩洛哥油头发 SPA", 220, 60, 1, 7755521],
  ["treatments", "Scalp Detox Treatment", "头皮排毒护理", 260, 60, 1, 3992856],
  ["nails", "Classic Manicure", "经典修手", 90, 40, 1, 3736313],
  ["nails", "Gel Manicure", "凝胶美甲", 160, 60, 1, 3997384, 1],
  ["nails", "Russian Manicure", "俄式美甲", 220, 90, 1, 3997397, 1],
  ["nails", "BIAB Builder Gel", "BIAB 建构凝胶", 240, 90, 1, 18112338],
  ["nails", "Acrylic Extensions — Full Set", "丙烯酸延长甲（全套）", 320, 120, 1, 3997381],
  ["nails", "Gel Extensions / Polygel", "凝胶延长 / Polygel", 330, 120, 1, 3997392],
  ["nails", "Nail Art (Full Set)", "美甲彩绘（全套）", 80, 30, 1, 5681800],
  ["nails", "Gel Removal", "卸甲", 50, 20, 1, 9099607],
  ["nails", "French Tips Add-on", "法式边加购", 40, 15, 1, 3997391],
  ["nails", "Classic Pedicure", "经典修脚", 120, 50, 1, 31091766],
  ["nails", "Gel Pedicure", "凝胶修脚", 190, 70, 1, 31091768, 1],
  ["nails", "Spa Pedicure with Scrub & Mask", "足部 SPA（磨砂 + 面膜）", 230, 75, 1, 7755554],
  ["nails", "Medical Pedicure", "医学修脚", 280, 75, 0, 18441298],
  ["nails", "Gel Mani-Pedi Combo", "凝胶手足套餐", 320, 120, 1, 3997390, 1],
  ["lashes", "Classic Lash Extensions", "经典睫毛嫁接", 350, 120, 1, 8554941, 1],
  ["lashes", "Hybrid Lash Extensions", "混合睫毛嫁接", 420, 135, 1, 33637609],
  ["lashes", "Volume Lash Extensions", "浓密睫毛嫁接", 480, 150, 1, 5128267, 1],
  ["lashes", "Mega Volume Lashes", "超浓密睫毛", 580, 180, 0, 38194468],
  ["lashes", "Lash Infill (2–3 weeks)", "睫毛补种（2–3周）", 220, 75, 1, 7298696],
  ["lashes", "Lash Lift & Tint", "睫毛翘睫 + 染色", 250, 60, 1, 3724431, 1],
  ["lashes", "Brow Lamination & Tint", "眉毛定型 + 染色", 260, 60, 1, 31261686],
  ["lashes", "Henna Brows", "海娜染眉", 180, 45, 1, 8558520],
  ["lashes", "Brow Shaping & Tint", "修眉 + 染眉", 120, 30, 1, 8558546],
  ["lashes", "Microblading", "半永久飘眉", 1800, 150, 0, 8558531],
  ["waxing", "Eyebrow Threading", "线面修眉", 40, 15, 1, 31261686],
  ["waxing", "Upper Lip Threading", "唇毛线面", 25, 10, 1, 8558546],
  ["waxing", "Full Face Threading", "全脸线面", 120, 30, 1, 3724431],
  ["waxing", "Full Legs Waxing", "全腿蜜蜡", 180, 45, 1, 6763618, 1],
  ["waxing", "Half Legs Waxing", "半腿蜜蜡", 110, 30, 1, 6763621],
  ["waxing", "Full Arms Waxing", "全臂蜜蜡", 120, 30, 1, 6763570],
  ["waxing", "Underarms Waxing", "腋下蜜蜡", 60, 15, 1, 35103884],
  ["waxing", "Brazilian / Hollywood Wax", "巴西 / 好莱坞脱毛", 230, 40, 1, 15764070],
  ["waxing", "Full Body Waxing", "全身蜜蜡", 550, 120, 1, 6763116],
  ["waxing", "Sugaring — Full Legs", "糖蜡全腿", 200, 50, 1, 5563665],
  ["facials", "Deep Cleansing Facial", "经典深层清洁面部", 350, 60, 1, 12115040],
  ["facials", "HydraFacial Signature", "HydraFacial 水光标准版", 750, 60, 0, 7581075, 1],
  ["facials", "HydraFacial Platinum", "HydraFacial 铂金版", 1100, 90, 0, 37229301],
  ["facials", "24K Gold Facial", "24K 黄金面部护理", 550, 75, 1, 37229309, 1],
  ["facials", "Oxygen Infusion Facial", "氧气注氧面部护理", 600, 75, 0, 37229299],
  ["facials", "Anti-Ageing Collagen Facial", "抗衰胶原面部护理", 650, 75, 1, 11898946],
  ["facials", "Chemical Peel", "果酸焕肤", 500, 45, 0, 8406612],
  ["facials", "Microneedling", "微针", 950, 75, 0, 34734905],
  ["facials", "Dermaplaning", "刀片去角质", 380, 45, 0, 37240340],
  ["facials", "LED Light Therapy (Add-on)", "LED 光疗（加购）", 200, 20, 0, 12932911],
  ["aesthetics", "Botox Anti-Wrinkle — 1 Area", "肉毒素除皱（1个部位）", 1200, 30, 0, 7581590, 1],
  ["aesthetics", "Botox Anti-Wrinkle — 3 Areas", "肉毒素除皱（3个部位）", 2800, 45, 0, 4586711],
  ["aesthetics", "Lip Filler (1 ml)", "玻尿酸丰唇（1ml）", 1800, 45, 0, 4586708],
  ["aesthetics", "Profhilo Skin Booster", "Profhilo 双效透明质酸", 2200, 45, 0, 29648624],
  ["aesthetics", "Laser Hair Removal — Full Body", "全身激光脱毛", 1200, 90, 0, 34297957],
  ["aesthetics", "Laser Hair Removal — Underarms", "腋下激光脱毛", 180, 20, 0, 30809947],
  ["aesthetics", "Laser Hair Removal — Full Legs", "全腿激光脱毛", 550, 45, 0, 7446678],
  ["spa", "Swedish Massage (60 min)", "瑞典按摩（60分钟）", 350, 60, 1, 6628658, 1],
  ["spa", "Deep Tissue Massage (60 min)", "深层组织按摩（60分钟）", 420, 60, 1, 4599377],
  ["spa", "Hot Stone Massage (75 min)", "热石按摩（75分钟）", 480, 75, 0, 3865792],
  ["spa", "Aromatherapy Massage (60 min)", "芳香精油按摩（60分钟）", 380, 60, 1, 6628599],
  ["spa", "Lymphatic Drainage Massage", "淋巴排毒按摩", 450, 60, 1, 6628614],
  ["spa", "Prenatal Massage", "孕妇按摩", 400, 60, 1, 6628644],
  ["spa", "Head, Neck & Shoulder Massage", "头颈肩按摩", 180, 30, 1, 9146372],
  ["spa", "Foot Reflexology", "足底反射按摩", 200, 45, 1, 9146381],
  ["spa", "Classic Moroccan Bath", "经典摩洛哥浴", 350, 60, 0, 5888099, 1],
  ["spa", "Royal Moroccan Bath", "皇家摩洛哥浴", 550, 90, 0, 5888078],
  ["spa", "Body Scrub & Wrap", "身体磨砂 + 裹敷", 320, 60, 1, 5938217],
  ["makeup", "Soft Glam / Day Makeup", "日常柔光妆", 400, 60, 1, 15530661],
  ["makeup", "Full Glam / Evening Makeup", "晚宴全妆", 600, 75, 1, 35538643, 1],
  ["makeup", "Makeup + Hairstyling", "化妆 + 发型", 850, 120, 1, 19345732],
  ["makeup", "Bridal Makeup & Hair", "新娘妆发", 3500, 180, 1, 37710473, 1],
  ["makeup", "Bridesmaid / Guest Glam", "伴娘 / 宾客妆", 700, 90, 1, 15416958],
  ["makeup", "Strip Lashes Add-on", "假睫毛加购", 50, 10, 1, 7298696],
  ["hair", "Basic Hair Cut", "基础剪发", 40, 30, 1, 7755251],
  ["hair", "Bob Cut", "波波头", 40, 35, 1, 3993467],
  ["hair", "Layer Cut", "层次剪", 50, 40, 1, 696285],
  ["treatments", "Protein Treatment", "蛋白护理", 200, 120, 0, 10416604],
  ["treatments", "Rebonding", "离子拉直", 150, 180, 0, 6503332],
  ["henna", "Henna — One Hand (Simple)", "单手海娜（简约）", 80, 20, 1, 2659721],
  ["henna", "Henna — Both Hands Full", "双手全海娜", 220, 60, 1, 12872530, 1],
  ["henna", "Henna — Feet", "足部海娜", 120, 30, 1, 12899814],
  ["henna", "Bridal Henna", "新娘海娜", 1200, 180, 1, 20038979],
  ["packages", "Bridal Glow Package", "新娘焕彩套餐", 4800, 360, 1, 20181205, 1],
  ["packages", "Pamper Day Package", "宠爱日套餐", 990, 240, 0, 37229309],
  ["packages", "Mother & Daughter Mani-Pedi", "母女手足套餐", 450, 120, 1, 3997390],
  ["packages", "Pre-Event Express (Blow Dry + Gel Mani)", "派对快捷套餐（吹发 + 凝胶美甲）", 300, 90, 1, 10028673],
];

const DESC: Record<string, [string, string]> = {
  hair: ["Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.", "资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。"],
  color: ["Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.", "认证染发师定制色彩，含 Olaplex 保护，可选无氨染膏。"],
  treatments: ["Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.", "顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。"],
  nails: ["Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.", "医院级消毒工具，5-free 纯素甲油，细致死皮护理。"],
  lashes: ["Medical-grade adhesive and premium silk lashes, mapped to your eye shape.", "医用级胶水与高级丝绒睫毛，按眼型设计。"],
  waxing: ["Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.", "温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。"],
  facials: ["Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.", "以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。"],
  aesthetics: ["Performed by DHA-licensed doctors & nurses at our partner medical clinics. Consultation included.", "由迪拜卫生局（DHA）持证医生与护士在合作诊所操作，含面诊。"],
  spa: ["Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.", "有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。"],
  makeup: ["Long-wear, camera-ready makeup with Charlotte Tilbury, Dior & Huda Beauty.", "持妆上镜，使用 Charlotte Tilbury、Dior、Huda Beauty。"],
  henna: ["100% natural organic henna, Khaleeji, Indian and Moroccan designs.", "100% 天然有机海娜，海湾、印度与摩洛哥风格图案。"],
  packages: ["Curated rituals combining our signature services at a special package price.", "精选招牌项目组合，享受套餐优惠价格。"],
};

let seeding: Promise<void> | null = null;
export function ensureSeed() {
  if (!seeding) {
    seeding = run().then((fresh) => migrate(fresh)).catch((e) => {
      console.error("seed error", e);
      seeding = null;
    });
  }
  return seeding;
}

const daysAgo = (n: number, h = 12) => {
  const d = new Date(Date.now() - n * 86400000);
  d.setUTCHours(h - 4, 0, 0, 0);
  return d;
};
const ymd = (d: Date) => new Date(d.getTime() + 4 * 3600000).toISOString().slice(0, 10);

/** One-time config upgrades for databases seeded by an earlier version. */
const CFG_VERSION = 4;
async function migrate(fresh: boolean) {
  const up = (key: string, value: string) => db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
  const [v] = await db.select().from(settings).where(eq(settings.key, "cfg_version"));
  const ver = fresh ? CFG_VERSION : Number(v?.value || 0);
  if (ver < 2) await up("free_home_over", "300"); // free home visit on orders of AED 300+
  if (ver < 3) await applyBudgetPrices();
  if (ver < 4) await applyNaturalStarPrices();
  if (fresh || ver < CFG_VERSION) await up("cfg_version", String(CFG_VERSION));
}

/** v4: align every price to the Natural Star Beauty Saloon Bur Dubai card supplied by the owner. */
async function applyNaturalStarPrices() {
  await applyBudgetPrices(); // re-reads BUDGET_PRICES, recalculates bookings
  // add flyer services that did not exist before (idempotent)
  const wanted = S.filter((r) => ["Basic Hair Cut", "Bob Cut", "Layer Cut", "Protein Treatment", "Rebonding"].includes(r[1]));
  for (const r of wanted) {
    const [exists] = await db.select({ id: services.id }).from(services).where(eq(services.nameEn, r[1]));
    if (!exists) {
      await db.insert(services).values({
        category: r[0], nameEn: r[1], nameZh: r[2], price: BUDGET_PRICES[r[1]] ?? r[3], duration: r[4], home: r[5] === 1, image: px(r[6], 800),
        popular: false, sort: 500, descEn: DESC[r[0]][0], descZh: DESC[r[0]][1],
      });
    }
  }
  await db.execute(sql`update banners set sub_en = replace(replace(sub_en, 'AED 250', 'AED 150'), 'AED 110', 'AED 80'), sub_zh = replace(replace(sub_zh, 'AED 250', 'AED 150'), 'AED 110', 'AED 80') where title_en in ('Keratin & Hair Botox Rituals', 'Russian Manicure & BIAB')`);
  await db.execute(sql`update coupons set min_spend = 150, title = 'AED 30 off home services over AED 150' where code = 'HOME30'`);
}

/** v3: switch an existing database to the budget price list and keep demo bookings, coupons and tiers consistent with it. */
async function applyBudgetPrices() {
  for (const [name, price] of Object.entries(BUDGET_PRICES)) await db.update(services).set({ price }).where(eq(services.nameEn, name));
  await db.execute(sql`update booking_items bi set price = s.price from services s where s.id = bi.service_id`);
  await db.execute(sql`
    with x as (select booking_id, sum(price) as sub from booking_items group by booking_id)
    update bookings b set
      staff_commission = case when (b.subtotal + b.home_fee - b.discount) > 0
        then round((b.staff_commission / (b.subtotal + b.home_fee - b.discount) * (x.sub + (case when b.type = 'home' and x.sub < 300 then 50 else 0 end) - least(b.discount, x.sub)))::numeric, 2) else 0 end,
      subtotal = x.sub,
      home_fee = case when b.type = 'home' and x.sub < 300 then 50 else 0 end,
      discount = least(b.discount, x.sub)
    from x where x.booking_id = b.id`);
  await db.execute(sql`
    update bookings set
      vat = round(((subtotal + home_fee - discount) * 0.05)::numeric, 2),
      total = round(((subtotal + home_fee - discount) * 1.05)::numeric, 2),
      platform_fee = case when status = 'completed' then round(((subtotal + home_fee - discount) * commission_rate / 100)::numeric, 2) else 0 end,
      partner_net = case when status = 'completed' then round(((subtotal + home_fee - discount) * (100 - commission_rate) / 100)::numeric, 2) else 0 end`);
  await db.execute(sql`update bookings set cash_collected = total where status = 'completed' and payment_method = 'cash'`);
  await db.execute(sql`update bookings set card_paid = least(card_paid, total)`);
  await db.execute(sql`update banners set sub_en = replace(replace(sub_en, 'AED 650', 'AED 250'), 'AED 220', 'AED 110'), sub_zh = replace(replace(sub_zh, 'AED 650', 'AED 250'), 'AED 220', 'AED 110')`);
  await db.execute(sql`update coupons set min_spend = 100 where code = 'WELCOME15'`);
  await db.execute(sql`update coupons set code = 'HOME30', title = 'AED 30 off home services over AED 250', value = 30, min_spend = 250 where code = 'HOME100'`);
  await db.execute(sql`update coupons set value = 20, min_spend = 100, title = replace(title, 'AED 50', 'AED 20') where type = 'fixed' and value = 50 and status = 'active'`);
  await db.execute(sql`update users set tier = case when points >= 4000 then 'Black' when points >= 1500 then 'Platinum' when points >= 500 then 'Gold' else 'Silver' end where role = 'customer'`);
}

async function run(): Promise<boolean> {
  const [{ c }] = await db.select({ c: sql<number>`count(*)::int` }).from(users);
  if (c > 0) return false;

  await db.insert(settings).values([
    { key: "commission_default", value: "20" },
    { key: "staff_commission", value: "30" },
    { key: "home_fee", value: "50" },
    { key: "vat", value: "5" },
    { key: "min_home_order", value: "150" },
    { key: "platform_whatsapp", value: "+971501110001" },
    { key: "free_home_over", value: "300" },
  ]).onConflictDoNothing();

  const pw = (p: string) => hashPw(p);
  const [admin] = await db.insert(users).values({
    name: "Amira Hassan", email: "admin@lumiere.ae", phone: "+971501110001", passwordHash: pw("admin123"), role: "admin", title: "Platform Director", avatar: px(10593047, 400),
  }).returning();

  const [hq] = await db.insert(partners).values({
    name: "Lumière Flagship · Downtown", type: "hq", ownerId: admin.id, status: "approved", commissionRate: 100,
    description: "Our 6,000 sq ft flagship overlooking Burj Khalifa — private suites, Moroccan hammam and bridal atelier.",
    address: "Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd", area: "Downtown Dubai", phone: "+971501110001",
    image: "/images/hero-dubai.jpg", rating: 4.9, openTime: "09:00", closeTime: "23:00",
  }).returning();

  const owners = await db.insert(users).values([
    { name: "Nadia Karim", email: "partner@lumiere.ae", phone: "+971502220002", passwordHash: pw("partner123"), role: "partner", title: "Salon Owner", avatar: px(7818310, 400) },
    { name: "Hessa Al Mansoori", email: "glow@lumiere.ae", phone: "+971502220003", passwordHash: pw("partner123"), role: "partner", title: "Salon Owner", avatar: px(16791445, 400) },
    { name: "Sofia Ivanova", email: "freelancer@lumiere.ae", phone: "+971502220004", passwordHash: pw("partner123"), role: "partner", title: "Lash & Brow Artist", skills: "lashes,waxing", avatar: px(13690113, 600), bio: "Russian-trained lash artist, 9 years experience. Home visits across JLT, Marina & Palm.", rating: 5 },
    { name: "Rania Saeed", email: "spa@lumiere.ae", phone: "+971502220005", passwordHash: pw("partner123"), role: "partner", title: "Spa Manager", avatar: px(5951762, 400) },
  ]).returning();

  const [rose, glow, sofiaP, palm] = await db.insert(partners).values([
    { name: "Rose Gold Beauty Lounge", type: "salon", ownerId: owners[0].id, status: "approved", commissionRate: 20, description: "Boutique colour & lash studio on Marina Walk with sea views.", address: "Marina Walk, Shop 12, Dubai Marina", area: "Dubai Marina", phone: owners[0].phone, image: px(7195809, 1200), rating: 4.8 },
    { name: "Jumeirah Glow Studio", type: "salon", ownerId: owners[1].id, status: "approved", commissionRate: 18, description: "Villa salon specialising in keratin, hair botox & nails.", address: "Jumeirah Beach Road, Villa 45", area: "Jumeirah", phone: owners[1].phone, image: px(13068358, 1200), rating: 4.7 },
    { name: "Sofia Ivanova · Lash Artist", type: "freelancer", ownerId: owners[2].id, status: "approved", commissionRate: 15, description: "Independent lash & brow artist — home service only.", address: "Cluster T, JLT", area: "JLT", phone: owners[2].phone, image: px(13690113, 1200), offersStore: false, rating: 5 },
    { name: "Palm Serenity Spa", type: "salon", ownerId: owners[3].id, status: "pending", commissionRate: 20, description: "Day spa on the Palm — Moroccan bath & massage.", address: "Golden Mile 4, Palm Jumeirah", area: "Palm Jumeirah", phone: owners[3].phone, image: px(7195797, 1200), tradeLicense: "DED-1188234" },
  ]).returning();
  await db.update(users).set({ partnerId: rose.id }).where(eq(users.id, owners[0].id));
  await db.update(users).set({ partnerId: glow.id }).where(eq(users.id, owners[1].id));
  await db.update(users).set({ partnerId: sofiaP.id }).where(eq(users.id, owners[2].id));
  await db.update(users).set({ partnerId: palm.id }).where(eq(users.id, owners[3].id));
  await db.update(users).set({ partnerId: hq.id }).where(eq(users.id, admin.id));

  const staffRows = await db.insert(users).values([
    { name: "Layla Mansour", email: "staff@lumiere.ae", phone: "+971503330001", passwordHash: pw("staff123"), role: "staff", partnerId: hq.id, title: "Senior Hair Stylist", skills: "hair,color,treatments", avatar: px(3993458, 600), bio: "Keratin & balayage specialist, 12 years in Dubai's top salons.", onDuty: true, rating: 4.9, commissionRate: 35 },
    { name: "Maria Santos", email: "maria@lumiere.ae", phone: "+971503330002", passwordHash: pw("staff123"), role: "staff", partnerId: hq.id, title: "Nail Artist", skills: "nails", avatar: px(3993302, 600), bio: "Russian manicure & BIAB expert.", onDuty: true, rating: 4.9 },
    { name: "Elena Petrova", email: "elena@lumiere.ae", phone: "+971503330003", passwordHash: pw("staff123"), role: "staff", partnerId: hq.id, title: "Skin Therapist", skills: "facials,aesthetics", avatar: px(8834025, 600), bio: "Certified HydraFacial & Dr. Renaud therapist.", rating: 4.8, autoShift: true, workStart: "09:00", workEnd: "18:00" },
    { name: "Priya Sharma", email: "priya@lumiere.ae", phone: "+971503330004", passwordHash: pw("staff123"), role: "staff", partnerId: hq.id, title: "Makeup & Henna Artist", skills: "makeup,henna,packages", avatar: px(3992860, 600), bio: "Bridal makeup artist featured in Brides of Arabia.", rating: 5 },
    { name: "Fatima Zahra", email: "fatima@lumiere.ae", phone: "+971503330005", passwordHash: pw("staff123"), role: "staff", partnerId: hq.id, title: "Spa & Hammam Therapist", skills: "spa,waxing", avatar: px(3992856, 600), bio: "Moroccan-trained hammam & massage therapist.", rating: 4.9 },
    { name: "Chloe Martin", email: "chloe@lumiere.ae", phone: "+971503330006", passwordHash: pw("staff123"), role: "staff", partnerId: rose.id, title: "Colour Specialist", skills: "color,hair", avatar: px(8834020, 600), bio: "London-trained colourist. Blonde & balayage queen.", rating: 4.8 },
    { name: "Joy Reyes", email: "joy@lumiere.ae", phone: "+971503330007", passwordHash: pw("staff123"), role: "staff", partnerId: rose.id, title: "Lash Technician", skills: "lashes,waxing", avatar: px(15874639, 600), rating: 4.7 },
    { name: "Nour Haddad", email: "nour@lumiere.ae", phone: "+971503330008", passwordHash: pw("staff123"), role: "staff", partnerId: glow.id, title: "Keratin Expert", skills: "treatments,hair", avatar: px(7819749, 600), rating: 4.8 },
    { name: "Ana Lima", email: "ana@lumiere.ae", phone: "+971503330009", passwordHash: pw("staff123"), role: "staff", partnerId: glow.id, title: "Nail & Wax Specialist", skills: "nails,waxing", avatar: px(29096366, 600), rating: 4.7 },
  ]).returning();

  const custRows = await db.insert(users).values([
    { name: "Sarah Williams", email: "customer@lumiere.ae", phone: "+971504440001", passwordHash: pw("customer123"), role: "customer", area: "Dubai Marina", address: "Marina Gate 2, Apt 1804, Dubai Marina", tier: "Gold", points: 2350, birthday: "1992-06-14", notes: "Prefers Layla. Sensitive scalp." },
    { name: "Aisha Al Falasi", email: "aisha@example.com", phone: "+971504440002", passwordHash: pw("customer123"), role: "customer", area: "Emirates Hills", address: "Villa 12, Street 4, Emirates Hills", tier: "Platinum", points: 5100 },
    { name: "Mei Lin 林美", email: "mei@example.com", phone: "+971504440003", passwordHash: pw("customer123"), role: "customer", area: "Business Bay", address: "Executive Towers B, 2201", tier: "Silver", points: 640 },
    { name: "Olivia Brown", email: "olivia@example.com", phone: "+971504440004", passwordHash: pw("customer123"), role: "customer", area: "Palm Jumeirah", address: "Shoreline Apt 9, Palm Jumeirah", tier: "Gold", points: 1800 },
    { name: "Hanna Schmidt", email: "hanna@example.com", phone: "+971504440005", passwordHash: pw("customer123"), role: "customer", area: "JVC", address: "Belgravia 3, JVC", tier: "Silver", points: 300 },
  ]).returning();

  const svcRows = await db.insert(services).values(
    S.map((r, i) => ({
      category: r[0], nameEn: r[1], nameZh: r[2], price: BUDGET_PRICES[r[1]] ?? r[3], duration: r[4], home: r[5] === 1, image: px(r[6], 800),
      popular: r[7] === 1, sort: i, descEn: DESC[r[0]][0], descZh: DESC[r[0]][1],
    }))
  ).returning();

  // Historic + upcoming bookings
  const partnerOf: Record<number, typeof hq> = { [hq.id]: hq, [rose.id]: rose, [glow.id]: glow, [sofiaP.id]: sofiaP };
  const staffPool = [...staffRows, { ...owners[2], partnerId: sofiaP.id }];
  let seedN = 7;
  const rnd = () => { seedN = (seedN * 9301 + 49297) % 233280; return seedN / 233280; };
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  for (let i = 0; i < 46; i++) {
    const st = pick(staffPool);
    const p = partnerOf[st.partnerId!];
    const skills = (st.skills || "hair").split(",");
    const pool = svcRows.filter((s) => skills.includes(s.category));
    const items = [pick(pool), ...(rnd() > 0.6 ? [pick(pool)] : [])];
    const home = rnd() > 0.55 && items.every((x) => x.home) ? true : p.type === "freelancer";
    const cust = pick(custRows);
    const subtotal = items.reduce((a, b) => a + b.price, 0);
    const homeFee = home && subtotal < 300 ? 50 : 0;
    const base = subtotal + homeFee;
    const vat = r2(base * 0.05);
    const day = Math.floor(i / 3.3);
    const when = daysAgo(day, 10 + Math.floor(rnd() * 10));
    const split = computeSplit(base, p.commissionRate, st.commissionRate ?? 30);
    const method = home ? (rnd() > 0.5 ? "cash" : "card") : pick(["card", "salon", "wallet"]);
    const [b] = await db.insert(bookings).values({
      code: `LM${(100000 + i * 37).toString(36).toUpperCase()}`, customerId: cust.id, partnerId: p.id, staffId: st.id,
      type: home ? "home" : "store", status: "completed", date: ymd(when), time: `${when.getUTCHours() + 4}:00`.padStart(5, "0"),
      address: home ? cust.address : p.address, area: home ? cust.area : p.area, subtotal, homeFee, vat, total: r2(base + vat),
      paymentMethod: method, paid: true, cashCollected: method === "cash" ? r2(base + vat) : 0, commissionRate: p.commissionRate,
      ...split, settled: day > 7, rating: rnd() > 0.3 ? (rnd() > 0.2 ? 5 : 4) : null, review: rnd() > 0.6 ? "Absolutely loved it — will book again!" : "",
      departedAt: home ? new Date(when.getTime() - 40 * 60000) : null, arrivedAt: home ? new Date(when.getTime() - 5 * 60000) : null,
      startedAt: when, completedAt: new Date(when.getTime() + items.reduce((a, b) => a + b.duration, 0) * 60000), createdAt: daysAgo(day + 2),
    }).returning();
    await db.insert(bookingItems).values(items.map((s) => ({ bookingId: b.id, serviceId: s.id, name: s.nameEn, nameZh: s.nameZh, price: s.price, duration: s.duration, status: "done", startedAt: when, completedAt: when })));
  }

  const sarah = custRows[0];
  const layla = staffRows[0];
  const find = (n: string) => svcRows.find((s) => s.nameEn === n)!;
  const today = ymd(new Date());
  const tomorrow = ymd(new Date(Date.now() + 86400000));
  const upcoming: { cust: typeof sarah; p: typeof hq; st: number | null; type: string; status: string; date: string; time: string; items: typeof svcRows; method: string }[] = [
    { cust: sarah, p: hq, st: layla.id, type: "home", status: "assigned", date: today, time: "16:00", items: [find("Hair Botox — Short Hair"), find("Olaplex Bond Repair")], method: "cash" },
    { cust: custRows[1], p: hq, st: null, type: "home", status: "pending", date: today, time: "18:30", items: [find("Gel Mani-Pedi Combo")], method: "cash" },
    { cust: custRows[2], p: hq, st: layla.id, type: "store", status: "confirmed", date: today, time: "13:00", items: [find("Keratin Treatment — Medium Hair")], method: "card" },
    { cust: sarah, p: rose, st: null, type: "store", status: "pending", date: tomorrow, time: "11:00", items: [find("Balayage")], method: "salon" },
    { cust: custRows[3], p: sofiaP, st: owners[2].id, type: "home", status: "confirmed", date: tomorrow, time: "15:00", items: [find("Volume Lash Extensions")], method: "card" },
    { cust: custRows[4], p: glow, st: null, type: "home", status: "pending", date: tomorrow, time: "17:00", items: [find("Full Legs Waxing"), find("Underarms Waxing")], method: "cash" },
  ];
  for (const u of upcoming) {
    const subtotal = u.items.reduce((a, b) => a + b.price, 0);
    const homeFee = u.type === "home" && subtotal < 300 ? 50 : 0;
    const vat = r2((subtotal + homeFee) * 0.05);
    const [b] = await db.insert(bookings).values({
      code: genCode(), customerId: u.cust.id, partnerId: u.p.id, staffId: u.st, type: u.type, status: u.status, date: u.date, time: u.time,
      address: u.type === "home" ? u.cust.address : u.p.address, area: u.type === "home" ? u.cust.area : u.p.area,
      subtotal, homeFee, vat, total: r2(subtotal + homeFee + vat), paymentMethod: u.method, paid: u.method === "card", commissionRate: u.p.commissionRate,
    }).returning();
    await db.insert(bookingItems).values(u.items.map((s) => ({ bookingId: b.id, serviceId: s.id, name: s.nameEn, nameZh: s.nameZh, price: s.price, duration: s.duration })));
  }

  // Attendance
  const att: { userId: number; clockIn: Date; clockOut: Date | null }[] = [];
  for (const st of staffRows.slice(0, 6)) {
    for (let d = 6; d >= 1; d--) att.push({ userId: st.id, clockIn: daysAgo(d, 10), clockOut: daysAgo(d, 19) });
  }
  att.push({ userId: layla.id, clockIn: new Date(Date.now() - 3 * 3600000), clockOut: null });
  att.push({ userId: staffRows[1].id, clockIn: new Date(Date.now() - 2 * 3600000), clockOut: null });
  await db.insert(attendance).values(att);

  // Warehouses & inventory
  const [central, hqRoom, roseRoom] = await db.insert(warehouses).values([
    { name: "Central Warehouse · Al Quoz", location: "Al Quoz Industrial 3, Warehouse 17" },
    { name: "Flagship Store Room", partnerId: hq.id, location: "Boulevard Plaza B1" },
    { name: "Rose Gold Store Room", partnerId: rose.id, location: "Marina Walk Shop 12" },
  ]).returning();
  const inv: [number, string, string, string, string, number, number, number][] = [
    [central.id, "KER-001", "Keratin Smoothing Solution 1L", "Hair Treatments", "bottle", 24, 6, 380],
    [central.id, "BTX-002", "Hair Botox Mask 500ml", "Hair Treatments", "jar", 18, 5, 260],
    [central.id, "OLA-003", "Olaplex No.3 100ml", "Hair Treatments", "bottle", 40, 10, 95],
    [central.id, "K18-004", "K18 Leave-in Mask 50ml", "Hair Treatments", "tube", 22, 6, 210],
    [central.id, "CLR-005", "Wella Koleston Colour Tube", "Hair Colour", "tube", 160, 40, 32],
    [central.id, "GEL-010", "OPI GelColor Polish", "Nails", "bottle", 120, 30, 45],
    [central.id, "BIAB-011", "BIAB Builder Gel 15ml", "Nails", "jar", 35, 10, 70],
    [central.id, "ACR-012", "Acrylic Powder 140g", "Nails", "jar", 15, 5, 120],
    [central.id, "LSH-020", "Volume Lash Trays 0.07", "Lashes", "tray", 60, 20, 35],
    [central.id, "GLU-021", "Lash Adhesive 5ml", "Lashes", "bottle", 8, 10, 85],
    [central.id, "WAX-030", "Hard Wax Beads 1kg", "Waxing", "bag", 30, 8, 55],
    [central.id, "HYD-040", "HydraFacial Serum Kit", "Skin", "kit", 12, 4, 450],
    [central.id, "MSK-041", "24K Gold Collagen Mask", "Skin", "pcs", 100, 25, 18],
    [central.id, "HEN-050", "Organic Henna Cones", "Henna", "pcs", 200, 50, 4],
    [central.id, "TWL-060", "Disposable Towels (100)", "Consumables", "pack", 45, 15, 30],
    [central.id, "OIL-070", "Argan Massage Oil 1L", "Spa", "bottle", 14, 5, 90],
    [central.id, "MOR-071", "Moroccan Black Soap 1kg", "Spa", "jar", 3, 5, 60],
    [hqRoom.id, "OLA-003", "Olaplex No.3 100ml", "Hair Treatments", "bottle", 6, 3, 95],
    [hqRoom.id, "GEL-010", "OPI GelColor Polish", "Nails", "bottle", 28, 10, 45],
    [hqRoom.id, "TWL-060", "Disposable Towels (100)", "Consumables", "pack", 4, 5, 30],
    [roseRoom.id, "CLR-005", "Wella Koleston Colour Tube", "Hair Colour", "tube", 34, 10, 32],
    [roseRoom.id, "LSH-020", "Volume Lash Trays 0.07", "Lashes", "tray", 12, 5, 35],
  ];
  const items = await db.insert(inventoryItems).values(inv.map((r) => ({ warehouseId: r[0], sku: r[1], name: r[2], category: r[3], unit: r[4], stock: r[5], minStock: r[6], cost: r[7] }))).returning();
  await db.insert(stockMovements).values([
    { itemId: items[0].id, type: "in", qty: 30, note: "PO-2041 from supplier", userId: admin.id, createdAt: daysAgo(10) },
    { itemId: items[0].id, type: "out", qty: 6, note: "Transfer to Flagship", userId: admin.id, createdAt: daysAgo(6) },
    { itemId: items[5].id, type: "in", qty: 100, note: "OPI quarterly order", userId: admin.id, createdAt: daysAgo(8) },
    { itemId: items[9].id, type: "out", qty: 4, note: "Used — lash services", userId: staffRows[6].id, createdAt: daysAgo(2) },
    { itemId: items[16].id, type: "out", qty: 2, note: "Hammam", userId: staffRows[4].id, createdAt: daysAgo(1) },
  ]);

  // Cards & coupons
  const cards = await db.insert(memberCards).values([
    { code: "LMC-100001", userId: sarah.id, name: "Gold Value Card", type: "value", balance: 1650, expiresAt: "2027-12-31" },
    { code: "LMC-100002", userId: sarah.id, name: "Gel Mani-Pedi × 10", type: "sessions", sessions: 7, serviceId: find("Gel Mani-Pedi Combo").id, expiresAt: "2027-06-30" },
    { code: "LMC-100003", userId: custRows[1].id, name: "Platinum Value Card", type: "value", balance: 4200, expiresAt: "2027-12-31" },
  ]).returning();
  await db.insert(cardTx).values([
    { cardId: cards[0].id, type: "issue", amount: 2000, note: "Purchased AED 2,000 (bonus AED 200)", operatorId: admin.id },
    { cardId: cards[0].id, type: "consume", amount: -350, note: "Deep Cleansing Facial", operatorId: admin.id },
    { cardId: cards[1].id, type: "issue", sessions: 10, note: "10-session package", operatorId: admin.id },
    { cardId: cards[1].id, type: "consume", sessions: -3, note: "3 visits", operatorId: admin.id },
    { cardId: cards[2].id, type: "issue", amount: 5000, note: "Platinum card", operatorId: admin.id },
  ]);
  await db.insert(coupons).values([
    { code: "WELCOME15", title: "15% off your first booking", type: "percent", value: 15, minSpend: 100, expiresAt: "2027-12-31", reusable: true },
    { code: "HOME30", title: "AED 30 off home services over AED 150", type: "fixed", value: 30, minSpend: 150, expiresAt: "2027-12-31", reusable: true },
    { code: "SW-20OFF", userId: sarah.id, title: "AED 20 off — loyalty gift", type: "fixed", value: 20, minSpend: 100, expiresAt: "2027-03-31" },
    { code: "SW-BDAY20", userId: sarah.id, title: "Birthday treat — 20% off", type: "percent", value: 20, minSpend: 0, expiresAt: "2027-06-30" },
  ]);

  await db.insert(banners).values([
    { image: "/images/hero-dubai.jpg", titleEn: "Dubai's Most Coveted Ladies Salon", titleZh: "迪拜备受追捧的女士沙龙", subEn: "Hair, nails, lashes & skin — in our salons or the comfort of your villa.", subZh: "美发、美甲、睫毛与皮肤护理 —— 门店或您的家中尽享。", link: "/book", sort: 1 },
    { image: px(3993467, 1920), titleEn: "Keratin & Hair Botox Rituals", titleZh: "角蛋白 & 头发肉毒素护理", subEn: "Silk-smooth, frizz-free hair for up to 5 months — from AED 150.", subZh: "顺滑无毛躁长达5个月 —— AED 150 起。", link: "/services?cat=treatments", sort: 2 },
    { image: "/images/home-service.jpg", titleEn: "Luxury Beauty, Delivered Home", titleZh: "奢华美容 · 上门服务", subEn: "Certified therapists at your door across 20+ Dubai communities.", subZh: "认证美容师上门，覆盖迪拜 20+ 社区。", link: "/book?type=home", sort: 3 },
    { image: px(37710473, 1920), titleEn: "The Bridal Atelier", titleZh: "新娘造型工作室", subEn: "Makeup, hair & henna by Dubai's most sought-after bridal artists.", subZh: "迪拜顶尖新娘化妆、发型与海娜艺术家。", link: "/services?cat=packages", sort: 4 },
    { image: px(3997384, 1920), titleEn: "Russian Manicure & BIAB", titleZh: "俄式美甲 & BIAB", subEn: "Flawless cuticle work that lasts 4 weeks — from AED 80.", subZh: "完美死皮处理，持久4周 —— AED 80 起。", link: "/services?cat=nails", sort: 5 },
  ]);

  await db.insert(messages).values([
    { senderId: sarah.id, recipientId: admin.id, body: "Hi! Can Layla bring the Olaplex treatment for my home booking today?", createdAt: new Date(Date.now() - 3600000) },
    { senderId: admin.id, recipientId: sarah.id, body: "Of course Sarah — it's added. Layla will message you when she departs. 💛", createdAt: new Date(Date.now() - 3000000) },
    { senderId: admin.id, recipientId: layla.id, body: "Layla, please carry the Olaplex No.3 for Sarah's 4pm home visit in Marina.", createdAt: new Date(Date.now() - 2900000) },
  ]);
  // Dispatch radio demo: one flagship group the admin can manage from Admin → Dispatch radio
  const [demoRadio] = await db.insert(radioGroups).values({ partnerId: hq.id, name: "Downtown dispatch", description: "Flagship stylists + platform admin", createdBy: admin.id }).returning();
  await db.insert(radioMembers).values([admin.id, staffRows[0].id, staffRows[1].id, staffRows[2].id].map((userId) => ({ groupId: demoRadio.id, userId, addedBy: admin.id })));

  await db.insert(notifications).values([
    { userId: sarah.id, title: "Welcome to Lumière ✨", body: "Use WELCOME15 for 15% off your first booking.", link: "/account?tab=wallet" },
    { userId: layla.id, title: "New home job assigned", body: "Hair Botox + Olaplex · Dubai Marina · 16:00", link: "/staff" },
  ]);
  return true;
}
