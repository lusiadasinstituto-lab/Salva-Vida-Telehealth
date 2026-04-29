import { Router, type IRouter } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/notifications/:userId", async (req, res) => {
  const userId = req.params["userId"]!;
  const rows = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.userId, userId));
  rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  res.json(
    rows.map((n) => ({
      id: n.id,
      userId: n.userId,
      type: n.type,
      message: n.message,
      read: n.read,
      date: n.date.toISOString(),
    })),
  );
});

export default router;
