import { Router, type IRouter } from "express";
import {
  db,
  usersTable,
  doctorsTable,
  consultationsTable,
  walletsTable,
  transactionsTable,
  pharmaciesTable,
  medicationsTable,
  ordersTable,
  paymentsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { newId } from "../lib/ids";
import { pushNotification } from "../lib/notifications";
import { emitToUser } from "../lib/realtime";

const router: IRouter = Router();

const PRICE_PER_CREDIT_KZ = 3000;

router.get("/admin/stats", async (_req, res) => {
  const [patients, doctors, consultations, payments, orders, pendingDoctors] = await Promise.all([
    db.select().from(usersTable).where(eq(usersTable.role, "patient")),
    db.select().from(usersTable).where(eq(usersTable.role, "doctor")),
    db.select().from(consultationsTable),
    db.select().from(paymentsTable),
    db.select().from(ordersTable),
    db.select().from(doctorsTable).where(eq(doctorsTable.approved, false)),
  ]);
  const revenue = payments.reduce((s, p) => s + p.amount, 0);
  const consultRevenue = consultations.reduce(
    (s, c) => s + (c.creditsCost ?? 0) * PRICE_PER_CREDIT_KZ,
    0,
  );
  const pharmacyRevenue = orders.reduce((s, o) => s + o.total, 0);
  const wallets = await db.select().from(walletsTable);
  const doctorPayouts = wallets.reduce((s, w) => s + w.balance, 0);
  res.json({
    patients: patients.length,
    doctors: doctors.length,
    consultations: consultations.length,
    revenue: revenue + consultRevenue,
    pendingDoctors: pendingDoctors.length,
    pharmacyRevenue,
    platformShare: pharmacyRevenue * 0.1,
    doctorPayouts,
  });
});

router.get("/admin/doctors/pending", async (_req, res) => {
  const rows = await db
    .select({ d: doctorsTable, u: usersTable })
    .from(doctorsTable)
    .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId))
    .where(eq(doctorsTable.approved, false));
  res.json(
    rows.map((r) => ({
      id: r.d.id,
      name: r.u?.name ?? "Médico",
      specialty: r.d.specialty,
      address: r.d.address ?? "",
      experience: r.d.experience ?? "",
      iban: r.d.iban,
      isOnline: r.d.isOnline,
      approved: r.d.approved,
      rating: r.d.rating,
      reviewsCount: r.d.reviewsCount,
      bio: r.d.bio ?? "",
      photoUrl: r.d.photoUrl ?? "",
      diplomaUrl: r.d.diplomaUrl ?? "",
    })),
  );
});

router.post("/admin/doctors/:id/approve", async (req, res) => {
  const id = req.params["id"]!;
  await db.update(doctorsTable).set({ approved: true }).where(eq(doctorsTable.id, id));
  const [d] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, id)).limit(1);
  if (d) {
    await pushNotification(d.userId, "system", "A sua conta de médico foi aprovada.");
  }
  res.json({
    id: d?.id ?? "",
    name: "",
    specialty: d?.specialty ?? "",
    address: d?.address ?? "",
    experience: d?.experience ?? "",
    iban: d?.iban ?? "",
    isOnline: d?.isOnline ?? false,
    approved: d?.approved ?? true,
    rating: d?.rating ?? 0,
    reviewsCount: d?.reviewsCount ?? 0,
    bio: d?.bio ?? "",
    photoUrl: d?.photoUrl ?? "",
    diplomaUrl: d?.diplomaUrl ?? "",
  });
});

async function payOne(doctorId: string, bonus = 0): Promise<number> {
  const [w] = await db.select().from(walletsTable).where(eq(walletsTable.doctorId, doctorId)).limit(1);
  if (!w) return 0;
  const amount = w.pending + bonus;
  if (amount <= 0) return 0;
  await db
    .update(walletsTable)
    .set({ balance: w.balance + amount, pending: 0 })
    .where(eq(walletsTable.doctorId, doctorId));
  const txs = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.doctorId, doctorId));
  for (const t of txs) {
    if (t.status === "pending") {
      await db.update(transactionsTable).set({ status: "paid" }).where(eq(transactionsTable.id, t.id));
    }
  }
  const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, doctorId)).limit(1);
  if (doc) {
    await pushNotification(
      doc.userId,
      "payout",
      `Pagamento realizado: ${amount.toFixed(0)} Kz enviado para o seu IBAN.`,
    );
    emitToUser(doc.userId, "wallet:paid", { amount });
  }
  return amount;
}

router.post("/admin/pay-doctor", async (req, res) => {
  const { doctorId, bonus } = req.body ?? {};
  if (!doctorId) {
    res.status(400).json({ error: "missing" });
    return;
  }
  const amount = await payOne(doctorId, bonus ? Number(bonus) : 0);
  res.json({ success: true, message: `Pago: ${amount.toFixed(0)} Kz` });
});

router.post("/admin/pay-doctors-all", async (_req, res) => {
  const wallets = await db.select().from(walletsTable);
  let total = 0;
  for (const w of wallets) {
    total += await payOne(w.doctorId);
  }
  res.json({ success: true, message: `Pagamentos processados: ${total.toFixed(0)} Kz` });
});

router.get("/admin/wallets", async (_req, res) => {
  const rows = await db
    .select({ w: walletsTable, d: doctorsTable, u: usersTable })
    .from(walletsTable)
    .leftJoin(doctorsTable, eq(doctorsTable.id, walletsTable.doctorId))
    .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId));
  res.json(
    rows.map((r) => ({
      doctorId: r.w.doctorId,
      doctorName: r.u?.name ?? "Médico",
      balance: r.w.balance,
      pending: r.w.pending,
      totalEarned: r.w.totalEarned,
      iban: r.d?.iban ?? "",
    })),
  );
});

router.post("/admin/pharmacies", async (req, res) => {
  const { name, address, phone } = req.body ?? {};
  if (!name || !address) {
    res.status(400).json({ error: "missing" });
    return;
  }
  const id = newId("phar");
  await db.insert(pharmaciesTable).values({ id, name, address, phone: phone ?? null });
  res.json({ id, name, address, phone: phone ?? "", latitude: 0, longitude: 0 });
});

router.post("/admin/medications", async (req, res) => {
  const { name, description, price, pharmacyId, stock } = req.body ?? {};
  if (!name || price === undefined || !pharmacyId) {
    res.status(400).json({ error: "missing" });
    return;
  }
  const id = newId("med");
  await db.insert(medicationsTable).values({
    id,
    name,
    description: description ?? null,
    price: Number(price),
    pharmacyId,
    stock: stock ? Number(stock) : 0,
  });
  const [phar] = await db.select().from(pharmaciesTable).where(eq(pharmaciesTable.id, pharmacyId)).limit(1);
  res.json({
    id,
    name,
    description: description ?? "",
    price: Number(price),
    pharmacyId,
    pharmacyName: phar?.name ?? "",
    stock: stock ? Number(stock) : 0,
  });
});

export default router;
