import { Router, type IRouter } from "express";
import { db, messagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { newId } from "../lib/ids";
import { emitToRoom } from "../lib/realtime";

const router: IRouter = Router();

router.get("/consultations/:id/messages", async (req, res) => {
  const id = req.params["id"]!;
  const rows = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.consultationId, id));
  rows.sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
  res.json(
    rows.map((m) => ({
      id: m.id,
      consultationId: m.consultationId,
      senderId: m.senderId,
      senderRole: m.senderRole,
      text: m.text,
      createdAt: m.createdAt.toISOString(),
    })),
  );
});

router.post("/consultations/:id/messages", async (req, res) => {
  const id = req.params["id"]!;
  const { senderId, senderRole, text } = req.body ?? {};
  if (!senderId || !text) {
    res.status(400).json({ error: "missing" });
    return;
  }
  const row = {
    id: newId("msg"),
    consultationId: id,
    senderId,
    senderRole: senderRole ?? "patient",
    text,
    createdAt: new Date(),
  };
  await db.insert(messagesTable).values(row);
  const out = {
    ...row,
    createdAt: row.createdAt.toISOString(),
  };
  emitToRoom(`consultation:${id}`, "message", out);
  res.json(out);
});

export default router;
