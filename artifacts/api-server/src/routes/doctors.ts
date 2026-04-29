import { Router, type IRouter } from "express";
import { db, doctorsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

function serializeDoctor(d: typeof doctorsTable.$inferSelect, u: typeof usersTable.$inferSelect | null) {
  return {
    id: d.id,
    name: u?.name ?? "Médico",
    specialty: d.specialty,
    address: d.address ?? "",
    experience: d.experience ?? "",
    iban: d.iban,
    isOnline: d.isOnline,
    approved: d.approved,
    rating: d.rating,
    reviewsCount: d.reviewsCount,
    bio: d.bio ?? "",
    photoUrl: d.photoUrl ?? "",
    diplomaUrl: d.diplomaUrl ?? "",
  };
}

router.get("/doctors", async (req, res) => {
  const specialty = (req.query["specialty"] as string | undefined) ?? null;
  const q = db
    .select({ d: doctorsTable, u: usersTable })
    .from(doctorsTable)
    .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId));
  const rows = specialty
    ? await q.where(and(eq(doctorsTable.specialty, specialty), eq(doctorsTable.approved, true)))
    : await q.where(eq(doctorsTable.approved, true));
  const list = rows.map((r) => serializeDoctor(r.d, r.u));
  list.sort((a, b) => Number(b.isOnline) - Number(a.isOnline) || b.rating - a.rating);
  res.json(list);
});

router.get("/doctors/specialties", async (_req, res) => {
  const rows = await db.select({ specialty: doctorsTable.specialty }).from(doctorsTable);
  const set = new Set<string>();
  rows.forEach((r) => set.add(r.specialty));
  res.json(Array.from(set));
});

router.get("/doctors/:id", async (req, res) => {
  const id = req.params["id"]!;
  const rows = await db
    .select({ d: doctorsTable, u: usersTable })
    .from(doctorsTable)
    .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId))
    .where(eq(doctorsTable.id, id))
    .limit(1);
  const r = rows[0];
  if (!r) {
    res.status(404).json({ error: "not found" });
    return;
  }
  res.json(serializeDoctor(r.d, r.u));
});

export default router;
