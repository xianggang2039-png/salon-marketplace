import { pgTable, serial, text, integer, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull().default(""),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("customer"), // admin | partner | staff | customer
  avatar: text("avatar").notNull().default(""),
  title: text("title").notNull().default(""),
  bio: text("bio").notNull().default(""),
  skills: text("skills").notNull().default(""),
  partnerId: integer("partner_id"),
  address: text("address").notNull().default(""),
  area: text("area").notNull().default(""),
  commissionRate: doublePrecision("commission_rate"),
  workStart: text("work_start").notNull().default("10:00"),
  workEnd: text("work_end").notNull().default("22:00"),
  autoShift: boolean("auto_shift").notNull().default(false),
  onDuty: boolean("on_duty").notNull().default(false),
  rating: doublePrecision("rating").notNull().default(4.9),
  photos: text("photos").notNull().default("[]"), // JSON array of extra photo URLs
  showOnHome: boolean("show_on_home").notNull().default(true),
  points: integer("points").notNull().default(0),
  tier: text("tier").notNull().default("Silver"),
  birthday: text("birthday").notNull().default(""),
  notes: text("notes").notNull().default(""),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const partners = pgTable("partners", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("salon"), // hq | salon | freelancer
  ownerId: integer("owner_id"),
  description: text("description").notNull().default(""),
  address: text("address").notNull().default(""),
  area: text("area").notNull().default(""),
  phone: text("phone").notNull().default(""),
  image: text("image").notNull().default(""),
  commissionRate: doublePrecision("commission_rate").notNull().default(20),
  offersHome: boolean("offers_home").notNull().default(true),
  offersStore: boolean("offers_store").notNull().default(true),
  openTime: text("open_time").notNull().default("10:00"),
  closeTime: text("close_time").notNull().default("22:00"),
  online: boolean("online").notNull().default(true),
  status: text("status").notNull().default("pending"), // pending | approved | suspended
  rating: doublePrecision("rating").notNull().default(4.8),
  tradeLicense: text("trade_license").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(),
  nameEn: text("name_en").notNull(),
  nameZh: text("name_zh").notNull(),
  descEn: text("desc_en").notNull().default(""),
  descZh: text("desc_zh").notNull().default(""),
  price: doublePrecision("price").notNull(),
  duration: integer("duration").notNull().default(60),
  image: text("image").notNull().default(""),
  home: boolean("home").notNull().default(true),
  popular: boolean("popular").notNull().default(false),
  active: boolean("active").notNull().default(true),
  sort: integer("sort").notNull().default(0),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  customerId: integer("customer_id").notNull(),
  partnerId: integer("partner_id").notNull(),
  staffId: integer("staff_id"),
  type: text("type").notNull().default("store"), // store | home
  status: text("status").notNull().default("pending"),
  date: text("date").notNull(),
  time: text("time").notNull(),
  address: text("address").notNull().default(""),
  area: text("area").notNull().default(""),
  notes: text("notes").notNull().default(""),
  subtotal: doublePrecision("subtotal").notNull().default(0),
  homeFee: doublePrecision("home_fee").notNull().default(0),
  discount: doublePrecision("discount").notNull().default(0),
  cardPaid: doublePrecision("card_paid").notNull().default(0),
  vat: doublePrecision("vat").notNull().default(0),
  total: doublePrecision("total").notNull().default(0),
  paymentMethod: text("payment_method").notNull().default("cash"), // card | cash | wallet | salon
  paid: boolean("paid").notNull().default(false),
  cashCollected: doublePrecision("cash_collected").notNull().default(0),
  couponCode: text("coupon_code").notNull().default(""),
  cardId: integer("card_id"),
  commissionRate: doublePrecision("commission_rate").notNull().default(0),
  platformFee: doublePrecision("platform_fee").notNull().default(0),
  partnerNet: doublePrecision("partner_net").notNull().default(0),
  staffCommission: doublePrecision("staff_commission").notNull().default(0),
  settled: boolean("settled").notNull().default(false),
  rating: integer("rating"),
  review: text("review").notNull().default(""),
  departedAt: timestamp("departed_at"),
  arrivedAt: timestamp("arrived_at"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const bookingItems = pgTable("booking_items", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull(),
  serviceId: integer("service_id").notNull(),
  name: text("name").notNull(),
  nameZh: text("name_zh").notNull().default(""),
  price: doublePrecision("price").notNull(),
  duration: integer("duration").notNull(),
  status: text("status").notNull().default("pending"), // pending | in_progress | done
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  clockIn: timestamp("clock_in").notNull().defaultNow(),
  clockOut: timestamp("clock_out"),
  auto: boolean("auto").notNull().default(false),
});

export const warehouses = pgTable("warehouses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  partnerId: integer("partner_id"),
  location: text("location").notNull().default(""),
});

export const inventoryItems = pgTable("inventory_items", {
  id: serial("id").primaryKey(),
  warehouseId: integer("warehouse_id").notNull(),
  sku: text("sku").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull().default("General"),
  unit: text("unit").notNull().default("pcs"),
  stock: doublePrecision("stock").notNull().default(0),
  minStock: doublePrecision("min_stock").notNull().default(5),
  cost: doublePrecision("cost").notNull().default(0),
  image: text("image").notNull().default(""),
});

export const stockMovements = pgTable("stock_movements", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull(),
  type: text("type").notNull(), // in | out | adjust
  qty: doublePrecision("qty").notNull(),
  note: text("note").notNull().default(""),
  userId: integer("user_id"),
  bookingCode: text("booking_code").notNull().default(""),
  method: text("method").notNull().default("manual"), // manual | scan | photo | requisition | system
  evidence: text("evidence").notNull().default(""), // optional photo data URL captured on the phone
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const stockRequests = pgTable("stock_requests", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull(),
  userId: integer("user_id").notNull(), // staff member asking for stock
  qty: doublePrecision("qty").notNull(),
  note: text("note").notNull().default(""),
  bookingCode: text("booking_code").notNull().default(""),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  reviewedBy: integer("reviewed_by"),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const memberCards = pgTable("member_cards", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull().default("value"), // value | sessions
  balance: doublePrecision("balance").notNull().default(0),
  sessions: integer("sessions").notNull().default(0),
  serviceId: integer("service_id"),
  expiresAt: text("expires_at").notNull().default(""),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const cardTx = pgTable("card_tx", {
  id: serial("id").primaryKey(),
  cardId: integer("card_id").notNull(),
  type: text("type").notNull(), // issue | topup | consume | refund
  amount: doublePrecision("amount").notNull().default(0),
  sessions: integer("sessions").notNull().default(0),
  note: text("note").notNull().default(""),
  operatorId: integer("operator_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  userId: integer("user_id"),
  title: text("title").notNull(),
  type: text("type").notNull().default("percent"), // percent | fixed
  value: doublePrecision("value").notNull(),
  minSpend: doublePrecision("min_spend").notNull().default(0),
  expiresAt: text("expires_at").notNull().default(""),
  status: text("status").notNull().default("active"), // active | used | void
  reusable: boolean("reusable").notNull().default(false),
  usedAt: timestamp("used_at"),
  usedBy: integer("used_by"),
  bookingCode: text("booking_code").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  recipientId: integer("recipient_id").notNull(),
  body: text("body").notNull(),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  link: text("link").notNull().default(""),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const pushSubs = pgTable("push_subs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
});

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  image: text("image").notNull(),
  titleEn: text("title_en").notNull(),
  titleZh: text("title_zh").notNull(),
  subEn: text("sub_en").notNull().default(""),
  subZh: text("sub_zh").notNull().default(""),
  link: text("link").notNull().default("/book"),
  sort: integer("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const translations = pgTable("translations", {
  id: text("id").primaryKey(), // `${lang}:${sha1(src)}`
  lang: text("lang").notNull(),
  src: text("src").notNull(),
  dst: text("dst").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Server-side sessions. Used when the browser refuses cookies (embedded previews): the id travels in the URL / a header. */
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: integer("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});


/** Team / private dispatch voice notes. Audio is a short data-URL clip recorded on the phone or desktop. */
export const radioMessages = pgTable("radio_messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  groupId: integer("group_id").notNull(),
  recipientId: integer("recipient_id"), // null = the whole group hears it
  kind: text("kind").notNull().default("audio"), // audio | text
  audio: text("audio").notNull().default(""),
  body: text("body").notNull().default(""),
  duration: integer("duration").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** WebRTC signalling for private voice calls. Media itself is peer-to-peer, never stored here. */
export const voiceCalls = pgTable("voice_calls", {
  id: text("id").primaryKey(),
  callerId: integer("caller_id").notNull(),
  calleeId: integer("callee_id").notNull(),
  status: text("status").notNull().default("ringing"), // ringing | active | ended | declined
  offer: text("offer").notNull().default(""),
  answer: text("answer").notNull().default(""),
  callerIce: text("caller_ice").notNull().default("[]"),
  calleeIce: text("callee_ice").notNull().default("[]"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  answeredAt: timestamp("answered_at"),
  endedAt: timestamp("ended_at"),
});


/** Radio groups: only the platform admin creates them. Members are opted in individually. */
export const radioGroups = pgTable("radio_groups", {
  id: serial("id").primaryKey(),
  partnerId: integer("partner_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  createdBy: integer("created_by").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Membership is an explicit grant — staff cannot join a dispatch channel on their own. */
export const radioMembers = pgTable("radio_members", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").notNull(),
  userId: integer("user_id").notNull(),
  addedBy: integer("added_by").notNull(),
  addedAt: timestamp("added_at").notNull().defaultNow(),
});

/** A live dispatch session: the platform admin pulls a group into a channel and everyone is rung at once. */
export const radioSessions = pgTable("radio_sessions", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").notNull(),
  startedBy: integer("started_by").notNull(),
  title: text("title").notNull().default(""),
  status: text("status").notNull().default("live"), // live | ended
  startedAt: timestamp("started_at").notNull().defaultNow(),
  endedAt: timestamp("ended_at"),
});
