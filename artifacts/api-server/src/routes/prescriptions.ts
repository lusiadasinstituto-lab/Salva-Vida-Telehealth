import { Router, type IRouter } from "express";
import {
  db,
  prescriptionsTable,
  consultationsTable,
  usersTable,
  doctorsTable,
  timelineTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { newId } from "../lib/ids";

const router: IRouter = Router();

router.get("/prescriptions", async (req, res) => {
  const userId = req.query["userId"] as string | undefined;
  const rows = userId
    ? await db.select().from(prescriptionsTable).where(eq(prescriptionsTable.patientId, userId))
    : await db.select().from(prescriptionsTable);
  const out = await Promise.all(
    rows.map(async (p) => {
      const [pat] = await db.select().from(usersTable).where(eq(usersTable.id, p.patientId)).limit(1);
      const [doc] = await db
        .select({ u: usersTable })
        .from(doctorsTable)
        .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId))
        .where(eq(doctorsTable.id, p.doctorId))
        .limit(1);
      return {
        id: p.id,
        consultationId: p.consultationId,
        patientId: p.patientId,
        patientName: pat?.name ?? "",
        doctorId: p.doctorId,
        doctorName: doc?.u?.name ?? "",
        medication: p.medication,
        dosage: p.dosage,
        instructions: p.instructions,
        signature: p.signature ?? "",
        createdAt: p.createdAt.toISOString(),
      };
    }),
  );
  out.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  res.json(out);
});

router.post("/prescriptions", async (req, res) => {
  const { consultationId, medication, dosage, instructions, signature } = req.body ?? {};
  if (!consultationId || !medication || !dosage || !instructions) {
    res.status(400).json({ error: "missing" });
    return;
  }
  const [c] = await db
    .select()
    .from(consultationsTable)
    .where(eq(consultationsTable.id, consultationId))
    .limit(1);
  if (!c) {
    res.status(404).json({ error: "consultation not found" });
    return;
  }
  const id = newId("rx");
  await db.insert(prescriptionsTable).values({
    id,
    consultationId,
    patientId: c.patientId,
    doctorId: c.doctorId,
    medication,
    dosage,
    instructions,
    signature: signature ?? null,
  });
  await db.insert(timelineTable).values({
    id: newId("tl"),
    userId: c.patientId,
    type: "prescription",
    title: `Receita: ${medication}`,
    description: dosage,
    consultationId,
    prescriptionId: id,
  });
  const [pat] = await db.select().from(usersTable).where(eq(usersTable.id, c.patientId)).limit(1);
  const [doc] = await db
    .select({ u: usersTable })
    .from(doctorsTable)
    .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId))
    .where(eq(doctorsTable.id, c.doctorId))
    .limit(1);
  res.json({
    id,
    consultationId,
    patientId: c.patientId,
    patientName: pat?.name ?? "",
    doctorId: c.doctorId,
    doctorName: doc?.u?.name ?? "",
    medication,
    dosage,
    instructions,
    signature: signature ?? "",
    createdAt: new Date().toISOString(),
  });
});

export default router;
