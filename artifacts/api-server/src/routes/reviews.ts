import { Router, type IRouter } from "express";
import { db, reviewsTable, doctorsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { newId } from "../lib/ids";

const router: IRouter = Router();

router.post("/reviews", async (req, res) => {
  const { doctorId, patientId, consultationId, rating, comment } = req.body ?? {};
  if (!doctorId || !patientId || !rating) {
    res.status(400).json({ error: "missing" });
    return;
  }
  const id = newId("rev");
  await db.insert(reviewsTable).values({
    id,
    doctorId,
    patientId,
    consultationId: consultationId ?? null,
    rating: Number(rating),
    comment: comment ?? null,
  });
  const [doc] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, doctorId)).limit(1);
  if (doc) {
    const newCount = doc.reviewsCount + 1;
    const newRating = (doc.rating * doc.reviewsCount + Number(rating)) / newCount;
    await db
      .update(doctorsTable)
      .set({ rating: newRating, reviewsCount: newCount })
      .where(eq(doctorsTable.id, doctorId));
  }
  res.json({
    id,
    doctorId,
    patientId,
    consultationId: consultationId ?? "",
    rating: Number(rating),
    comment: comment ?? "",
    createdAt: new Date().toISOString(),
  });
});

export default router;
