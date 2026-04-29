import {
  pgTable,
  text,
  serial,
  varchar,
  timestamp,
  integer,
  boolean,
  doublePrecision,
  jsonb,
} from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: varchar("id", { length: 32 }).primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 16 }).notNull(),
  phone: text("phone"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const doctorsTable = pgTable("doctors", {
  id: varchar("id", { length: 32 }).primaryKey(),
  userId: varchar("user_id", { length: 32 }).notNull().unique(),
  specialty: text("specialty").notNull(),
  address: text("address"),
  experience: text("experience"),
  iban: text("iban").notNull(),
  isOnline: boolean("is_online").default(false).notNull(),
  approved: boolean("approved").default(false).notNull(),
  bio: text("bio"),
  photoUrl: text("photo_url"),
  diplomaUrl: text("diploma_url"),
  rating: doublePrecision("rating").default(0).notNull(),
  reviewsCount: integer("reviews_count").default(0).notNull(),
});

export const consultationsTable = pgTable("consultations", {
  id: varchar("id", { length: 32 }).primaryKey(),
  patientId: varchar("patient_id", { length: 32 }).notNull(),
  doctorId: varchar("doctor_id", { length: 32 }).notNull(),
  specialty: text("specialty"),
  status: varchar("status", { length: 16 }).default("pending").notNull(),
  symptoms: text("symptoms"),
  notes: text("notes"),
  referral: text("referral"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  creditsCost: doublePrecision("credits_cost").default(1).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messagesTable = pgTable("messages", {
  id: varchar("id", { length: 32 }).primaryKey(),
  consultationId: varchar("consultation_id", { length: 32 }).notNull(),
  senderId: varchar("sender_id", { length: 32 }).notNull(),
  senderRole: varchar("sender_role", { length: 16 }).notNull(),
  text: text("text").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const prescriptionsTable = pgTable("prescriptions", {
  id: varchar("id", { length: 32 }).primaryKey(),
  consultationId: varchar("consultation_id", { length: 32 }).notNull(),
  patientId: varchar("patient_id", { length: 32 }).notNull(),
  doctorId: varchar("doctor_id", { length: 32 }).notNull(),
  medication: text("medication").notNull(),
  dosage: text("dosage").notNull(),
  instructions: text("instructions").notNull(),
  signature: text("signature"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vitalsTable = pgTable("vitals", {
  id: varchar("id", { length: 32 }).primaryKey(),
  userId: varchar("user_id", { length: 32 }).notNull(),
  type: varchar("type", { length: 24 }).notNull(),
  value: doublePrecision("value").notNull(),
  valueExtra: doublePrecision("value_extra"),
  unit: text("unit"),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
});

export const reviewsTable = pgTable("reviews", {
  id: varchar("id", { length: 32 }).primaryKey(),
  doctorId: varchar("doctor_id", { length: 32 }).notNull(),
  patientId: varchar("patient_id", { length: 32 }).notNull(),
  consultationId: varchar("consultation_id", { length: 32 }),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const subscriptionsTable = pgTable("subscriptions", {
  id: varchar("id", { length: 32 }).primaryKey(),
  userId: varchar("user_id", { length: 32 }).notNull().unique(),
  credits: doublePrecision("credits").default(0).notNull(),
  freeUsed: boolean("free_used").default(false).notNull(),
  plan: varchar("plan", { length: 16 }).default("none").notNull(),
  renewsAt: timestamp("renews_at"),
});

export const paymentsTable = pgTable("payments", {
  id: varchar("id", { length: 32 }).primaryKey(),
  userId: varchar("user_id", { length: 32 }).notNull(),
  amount: doublePrecision("amount").notNull(),
  method: varchar("method", { length: 16 }).notNull(),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pharmaciesTable = pgTable("pharmacies", {
  id: varchar("id", { length: 32 }).primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  phone: text("phone"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
});

export const medicationsTable = pgTable("medications", {
  id: varchar("id", { length: 32 }).primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: doublePrecision("price").notNull(),
  pharmacyId: varchar("pharmacy_id", { length: 32 }).notNull(),
  stock: integer("stock").default(0).notNull(),
});

export const ordersTable = pgTable("orders", {
  id: varchar("id", { length: 32 }).primaryKey(),
  userId: varchar("user_id", { length: 32 }).notNull(),
  items: jsonb("items").notNull(),
  total: doublePrecision("total").notNull(),
  status: varchar("status", { length: 16 }).default("confirmed").notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  paymentMethod: varchar("payment_method", { length: 16 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const walletsTable = pgTable("wallets", {
  doctorId: varchar("doctor_id", { length: 32 }).primaryKey(),
  balance: doublePrecision("balance").default(0).notNull(),
  pending: doublePrecision("pending").default(0).notNull(),
  totalEarned: doublePrecision("total_earned").default(0).notNull(),
});

export const transactionsTable = pgTable("transactions", {
  id: varchar("id", { length: 32 }).primaryKey(),
  doctorId: varchar("doctor_id", { length: 32 }).notNull(),
  consultationId: varchar("consultation_id", { length: 32 }),
  amount: doublePrecision("amount").notNull(),
  platformFee: doublePrecision("platform_fee").notNull(),
  status: varchar("status", { length: 16 }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notificationsTable = pgTable("notifications", {
  id: varchar("id", { length: 32 }).primaryKey(),
  userId: varchar("user_id", { length: 32 }).notNull(),
  type: varchar("type", { length: 32 }).notNull(),
  message: text("message").notNull(),
  read: boolean("read").default(false).notNull(),
  date: timestamp("date").defaultNow().notNull(),
});

export const timelineTable = pgTable("timeline", {
  id: varchar("id", { length: 32 }).primaryKey(),
  userId: varchar("user_id", { length: 32 }).notNull(),
  type: varchar("type", { length: 32 }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  consultationId: varchar("consultation_id", { length: 32 }),
  prescriptionId: varchar("prescription_id", { length: 32 }),
  date: timestamp("date").defaultNow().notNull(),
});

export const contactTable = pgTable("contact_messages", {
  id: varchar("id", { length: 32 }).primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
