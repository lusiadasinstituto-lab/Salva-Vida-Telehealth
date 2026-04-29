import { Router, type IRouter } from "express";
import {
  db,
  consultationsTable,
  doctorsTable,
  usersTable,
  subscriptionsTable,
  walletsTable,
  transactionsTable,
  timelineTable,
} from "@workspace/db";
import { eq, or, and } from "drizzle-orm";
import { newId } from "../lib/ids";
import { emitToUser, emitToRoom } from "../lib/realtime";
import { pushNotification } from "../lib/notifications";

const router: IRouter = Router();

const SPECIALIST_COST = 2;
const GENERAL_COST = 1;
const PRICE_PER_CREDIT_KZ = 3000;
const DOCTOR_SHARE = 0.7;

async function serialize(c: typeof consultationsTable.$inferSelect) {
  const [pat] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, c.patientId))
    .limit(1);
  const [doc] = await db
    .select({ d: doctorsTable, u: usersTable })
    .from(doctorsTable)
    .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId))
    .where(eq(doctorsTable.id, c.doctorId))
    .limit(1);
  return {
    id: c.id,
    patientId: c.patientId,
    patientName: pat?.name ?? "",
    doctorId: c.doctorId,
    doctorName: doc?.u?.name ?? "",
    specialty: c.specialty ?? doc?.d.specialty ?? "",
    status: c.status,
    symptoms: c.symptoms ?? "",
    notes: c.notes ?? "",
    referral: c.referral ?? "",
    startedAt: c.startedAt?.toISOString() ?? "",
    completedAt: c.completedAt?.toISOString() ?? "",
    creditsCost: c.creditsCost,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/consultations", async (req, res) => {
  const userId = req.query["userId"] as string | undefined;
  const doctorId = req.query["doctorId"] as string | undefined;
  let where;
  if (userId && doctorId) {
    where = or(
      eq(consultationsTable.patientId, userId),
      eq(consultationsTable.doctorId, doctorId),
    );
  } else if (userId) {
    where = eq(consultationsTable.patientId, userId);
  } else if (doctorId) {
    where = eq(consultationsTable.doctorId, doctorId);
  }
  const rows = where
    ? await db.select().from(consultationsTable).where(where)
    : await db.select().from(consultationsTable);
  const out = await Promise.all(rows.map(serialize));
  out.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  res.json(out);
});

router.post("/consultations", async (req, res) => {
  const { patientId, doctorId, symptoms, specialty } = req.body ?? {};
  if (!patientId || !doctorId) {
    res.status(400).json({ error: "missing" });
    return;
  }
  const [doc] = await db
    .select()
    .from(doctorsTable)
    .where(eq(doctorsTable.id, doctorId))
    .limit(1);
  if (!doc) {
    res.status(404).json({ error: "doctor not found" });
    return;
  }
  const [sub] = await db
    .select()
    .from(subscriptionsTable)
    .where(eq(subscriptionsTable.userId, patientId))
    .limit(1);
  const isSpecialist = !["Clínica Geral", "Geral"].includes(doc.specialty);
  let cost = isSpecialist ? SPECIALIST_COST : GENERAL_COST;
  if (sub && !sub.freeUsed) {
    cost = 0;
  }
  if (sub && cost > 0) {
    if (sub.credits < cost) {
      res.status(402).json({ error: "insufficient credits", cost });
      return;
    }
    await db
      .update(subscriptionsTable)
      .set({ credits: sub.credits - cost })
      .where(eq(subscriptionsTable.userId, patientId));
  } else if (sub && cost === 0) {
    await db
      .update(subscriptionsTable)
      .set({ freeUsed: true })
      .where(eq(subscriptionsTable.userId, patientId));
  }

  const id = newId("con");
  const now = new Date();
  await db.insert(consultationsTable).values({
    id,
    patientId,
    doctorId,
    specialty: specialty ?? doc.specialty,
    status: doc.isOnline ? "ongoing" : "pending",
    symptoms: symptoms ?? "",
    creditsCost: cost,
    startedAt: doc.isOnline ? now : null,
  });

  await pushNotification(
    doc.userId,
    "consultation",
    `Nova consulta agendada (${doc.specialty}).`,
  );
  emitToUser(doc.userId, "consultation:new", { id });

  const [c] = await db.select().from(consultationsTable).where(eq(consultationsTable.id, id)).limit(1);
  res.json(await serialize(c!));
});

router.get("/consultations/:id", async (req, res) => {
  const id = req.params["id"]!;
  const [c] = await db.select().from(consultationsTable).where(eq(consultationsTable.id, id)).limit(1);
  if (!c) {
    res.status(404).json({ error: "not found" });
    return;
  }
  res.json(await serialize(c));
});

router.post("/consultations/:id/complete", async (req, res) => {
  const id = req.params["id"]!;
  const { notes, referral } = req.body ?? {};
  const [c] = await db.select().from(consultationsTable).where(eq(consultationsTable.id, id)).limit(1);
  if (!c) {
    res.status(404).json({ error: "not found" });
    return;
  }
  await db
    .update(consultationsTable)
    .set({
      status: "completed",
      notes: notes ?? c.notes,
      referral: referral ?? c.referral,
      completedAt: new Date(),
    })
    .where(eq(consultationsTable.id, id));

  // Wallet calculation
  const cost = c.creditsCost > 0 ? c.creditsCost : 1;
  const amount = cost * PRICE_PER_CREDIT_KZ;
  const doctorEarn = amount * DOCTOR_SHARE;
  const platformFee = amount - doctorEarn;
  const [w] = await db
    .select()
    .from(walletsTable)
    .where(eq(walletsTable.doctorId, c.doctorId))
    .limit(1);
  if (w) {
    await db
      .update(walletsTable)
      .set({
        pending: w.pending + doctorEarn,
        totalEarned: w.totalEarned + doctorEarn,
      })
      .where(eq(walletsTable.doctorId, c.doctorId));
  } else {
    await db.insert(walletsTable).values({
      doctorId: c.doctorId,
      balance: 0,
      pending: doctorEarn,
      totalEarned: doctorEarn,
    });
  }
  await db.insert(transactionsTable).values({
    id: newId("tx"),
    doctorId: c.doctorId,
    consultationId: c.id,
    amount: doctorEarn,
    platformFee,
    status: "pending",
  });
  await db.insert(timelineTable).values({
    id: newId("tl"),
    userId: c.patientId,
    type: "consultation",
    title: "Consulta concluída",
    description: notes ?? "Consulta médica completada.",
    consultationId: c.id,
  });
  const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, c.doctorId)).limit(1);
  if (doc) {
    await pushNotification(
      doc.userId,
      "consultation",
      `Consulta concluída. Valor pendente: ${doctorEarn.toFixed(0)} Kz.`,
    );
  }
  emitToRoom(`consultation:${c.id}`, "consultation:completed", { id: c.id });

  const [updated] = await db.select().from(consultationsTable).where(eq(consultationsTable.id, id)).limit(1);
  res.json(await serialize(updated!));
});

export default router;
