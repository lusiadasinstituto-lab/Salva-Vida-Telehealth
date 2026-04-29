import { Router, type IRouter } from "express";
import { db, vitalsTable, timelineTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { newId } from "../lib/ids";

const router: IRouter = Router();

router.get("/vitals", async (req, res) => {
  const userId = req.query["userId"] as string | undefined;
  if (!userId) {
    res.status(400).json({ error: "missing userId" });
    return;
  }
  const rows = await db
    .select()
    .from(vitalsTable)
    .where(eq(vitalsTable.userId, userId));
  rows.sort((a, b) => (a.recordedAt < b.recordedAt ? -1 : 1));
  res.json(
    rows.map((v) => ({
      id: v.id,
      userId: v.userId,
      type: v.type,
      value: v.value,
      valueExtra: v.valueExtra ?? 0,
      unit: v.unit ?? "",
      recordedAt: v.recordedAt.toISOString(),
    })),
  );
});

router.post("/vitals", async (req, res) => {
  const { userId, type, value, valueExtra, unit } = req.body ?? {};
  if (!userId || !type || value === undefined) {
    res.status(400).json({ error: "missing" });
    return;
  }
  const id = newId("vit");
  const now = new Date();
  await db.insert(vitalsTable).values({
    id,
    userId,
    type,
    value: Number(value),
    valueExtra: valueExtra !== undefined ? Number(valueExtra) : null,
    unit: unit ?? null,
    recordedAt: now,
  });
  await db.insert(timelineTable).values({
    id: newId("tl"),
    userId,
    type: "vital",
    title: `Sinal vital registado: ${type}`,
    description: `${value}${unit ? " " + unit : ""}`,
  });
  res.json({
    id,
    userId,
    type,
    value: Number(value),
    valueExtra: valueExtra ?? 0,
    unit: unit ?? "",
    recordedAt: now.toISOString(),
  });
});

export default router;
