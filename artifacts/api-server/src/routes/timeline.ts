import { Router, type IRouter } from "express";
import { db, timelineTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/timeline", async (req, res) => {
  const userId = req.query["userId"] as string | undefined;
  if (!userId) {
    res.status(400).json({ error: "missing userId" });
    return;
  }
  const rows = await db
    .select()
    .from(timelineTable)
    .where(eq(timelineTable.userId, userId));
  rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  res.json(
    rows.map((t) => ({
      id: t.id,
      userId: t.userId,
      type: t.type,
      title: t.title,
      description: t.description ?? "",
      consultationId: t.consultationId ?? "",
      prescriptionId: t.prescriptionId ?? "",
      date: t.date.toISOString(),
    })),
  );
});

export default router;
