import { Router, type IRouter } from "express";
import { db, contactTable } from "@workspace/db";
import { newId } from "../lib/ids";

const router: IRouter = Router();

router.post("/contact", async (req, res) => {
  const { name, email, message } = req.body ?? {};
  if (!name || !email || !message) {
    res.status(400).json({ error: "missing" });
    return;
  }
  await db.insert(contactTable).values({
    id: newId("ct"),
    name,
    email,
    message,
  });
  res.json({ success: true, message: "Mensagem recebida." });
});

export default router;
