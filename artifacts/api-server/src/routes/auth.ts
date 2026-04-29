import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable, doctorsTable, walletsTable, subscriptionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { newId } from "../lib/ids";

const router: IRouter = Router();

router.post("/auth/register", async (req, res) => {
  const body = req.body ?? {};
  const { name, email, password, role, phone, specialty, address, experience, iban } = body;
  if (!name || !email || !password || !role) {
    res.status(400).json({ error: "missing fields" });
    return;
  }
  const existing = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);
  if (existing[0]) {
    res.status(409).json({ error: "email exists" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 8);
  const id = newId("usr");
  await db.insert(usersTable).values({
    id,
    name,
    email,
    passwordHash,
    role,
    phone: phone ?? null,
  });
  if (role === "doctor") {
    if (!iban || !specialty) {
      res.status(400).json({ error: "doctor requires iban and specialty" });
      return;
    }
    const docId = newId("doc");
    await db.insert(doctorsTable).values({
      id: docId,
      userId: id,
      specialty,
      address: address ?? null,
      experience: experience ?? null,
      iban,
      isOnline: false,
      approved: false,
      bio: null,
      photoUrl: null,
      diplomaUrl: null,
      rating: 0,
      reviewsCount: 0,
    });
    await db.insert(walletsTable).values({
      doctorId: docId,
      balance: 0,
      pending: 0,
      totalEarned: 0,
    });
  }
  if (role === "patient") {
    await db.insert(subscriptionsTable).values({
      id: newId("sub"),
      userId: id,
      credits: 0,
      freeUsed: false,
      plan: "none",
    });
  }
  res.json({
    user: {
      id,
      name,
      email,
      role,
      phone: phone ?? "",
      createdAt: new Date().toISOString(),
    },
    token: id,
  });
});

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    res.status(400).json({ error: "missing" });
    return;
  }
  const rows = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);
  const user = rows[0];
  if (!user) {
    res.status(401).json({ error: "invalid credentials" });
    return;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ error: "invalid credentials" });
    return;
  }
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone ?? "",
      createdAt: user.createdAt.toISOString(),
    },
    token: user.id,
  });
});

router.get("/auth/me", async (req, res) => {
  if (!req.userId) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }
  const rows = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId))
    .limit(1);
  const user = rows[0];
  if (!user) {
    res.status(404).json({ error: "not found" });
    return;
  }
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone ?? "",
    createdAt: user.createdAt.toISOString(),
  });
});

router.post("/auth/logout", (_req, res) => {
  res.json({ success: true });
});

export default router;
