import { Router, type IRouter } from "express";
import { db, doctorsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { triageSymptom } from "../lib/triage";

const router: IRouter = Router();

router.post("/ai/triage", async (req, res) => {
  const { symptom, intensity, duration, directDoctorId } = req.body ?? {};
  if (directDoctorId) {
    const rows = await db
      .select({ d: doctorsTable, u: usersTable })
      .from(doctorsTable)
      .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId))
      .where(eq(doctorsTable.id, directDoctorId))
      .limit(1);
    const r = rows[0];
    if (!r) {
      res.status(404).json({ error: "doctor not found" });
      return;
    }
    res.json({
      specialty: r.d.specialty,
      advice: "A consulta direta com o médico foi solicitada.",
      primary: {
        id: r.d.id,
        name: r.u?.name ?? "Médico",
        specialty: r.d.specialty,
        address: r.d.address ?? "",
        experience: r.d.experience ?? "",
        iban: r.d.iban,
        isOnline: r.d.isOnline,
        approved: r.d.approved,
        rating: r.d.rating,
        reviewsCount: r.d.reviewsCount,
        bio: r.d.bio ?? "",
        photoUrl: r.d.photoUrl ?? "",
        diplomaUrl: r.d.diplomaUrl ?? "",
      },
      alternatives: [],
    });
    return;
  }
  if (!symptom) {
    res.status(400).json({ error: "missing symptom" });
    return;
  }
  const composite = `${symptom} ${intensity ?? ""} ${duration ?? ""}`;
  const match = triageSymptom(composite);

  const candidates = await db
    .select({ d: doctorsTable, u: usersTable })
    .from(doctorsTable)
    .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId))
    .where(and(eq(doctorsTable.specialty, match.specialty), eq(doctorsTable.approved, true)));

  let pool = candidates;
  if (pool.length === 0) {
    pool = await db
      .select({ d: doctorsTable, u: usersTable })
      .from(doctorsTable)
      .leftJoin(usersTable, eq(usersTable.id, doctorsTable.userId))
      .where(eq(doctorsTable.approved, true));
  }
  const list = pool.map((r) => ({
    id: r.d.id,
    name: r.u?.name ?? "Médico",
    specialty: r.d.specialty,
    address: r.d.address ?? "",
    experience: r.d.experience ?? "",
    iban: r.d.iban,
    isOnline: r.d.isOnline,
    approved: r.d.approved,
    rating: r.d.rating,
    reviewsCount: r.d.reviewsCount,
    bio: r.d.bio ?? "",
    photoUrl: r.d.photoUrl ?? "",
    diplomaUrl: r.d.diplomaUrl ?? "",
  }));
  list.sort((a, b) => Number(b.isOnline) - Number(a.isOnline) || b.rating - a.rating);
  const primary = list[0];
  const alternatives = list.slice(1, 3);
  if (!primary) {
    res.json({
      specialty: match.specialty,
      advice: match.advice,
      primary: null,
      alternatives: [],
    });
    return;
  }
  res.json({
    specialty: match.specialty,
    advice: match.advice,
    primary,
    alternatives,
  });
});

export default router;
