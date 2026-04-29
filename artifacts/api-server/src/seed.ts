import bcrypt from "bcryptjs";
import {
  db,
  usersTable,
  doctorsTable,
  walletsTable,
  subscriptionsTable,
  pharmaciesTable,
  medicationsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { newId } from "./lib/ids";

interface DoctorSeed {
  name: string;
  email: string;
  specialty: string;
  experience: string;
  bio: string;
  rating: number;
  reviewsCount: number;
  isOnline: boolean;
}

const DOCTORS: DoctorSeed[] = [
  {
    name: "Dra. Aurora Mateus",
    email: "aurora@salvavidax.demo",
    specialty: "Clínica Geral",
    experience: "12 anos",
    bio: "Médica de família com vasta experiência em telemedicina rural.",
    rating: 4.8,
    reviewsCount: 142,
    isOnline: true,
  },
  {
    name: "Dr. Tiago Bumba",
    email: "tiago@salvavidax.demo",
    specialty: "Cardiologia",
    experience: "18 anos",
    bio: "Especialista em prevenção cardiovascular em populações urbanas africanas.",
    rating: 4.9,
    reviewsCount: 211,
    isOnline: true,
  },
  {
    name: "Dra. Ngoma Cassinda",
    email: "ngoma@salvavidax.demo",
    specialty: "Pediatria",
    experience: "10 anos",
    bio: "Pediatria com foco em desenvolvimento infantil e nutrição.",
    rating: 5.0,
    reviewsCount: 98,
    isOnline: false,
  },
  {
    name: "Dr. Vasco Andrade",
    email: "vasco@salvavidax.demo",
    specialty: "Dermatologia",
    experience: "8 anos",
    bio: "Dermatologia clínica e estética em pele negra.",
    rating: 4.7,
    reviewsCount: 76,
    isOnline: true,
  },
  {
    name: "Dra. Helena Cossa",
    email: "helena@salvavidax.demo",
    specialty: "Ginecologia",
    experience: "15 anos",
    bio: "Ginecologia e saúde reprodutiva da mulher.",
    rating: 4.9,
    reviewsCount: 167,
    isOnline: false,
  },
  {
    name: "Dr. Edmilson Tavares",
    email: "edmilson@salvavidax.demo",
    specialty: "Psicologia",
    experience: "9 anos",
    bio: "Apoio psicológico, ansiedade e gestão do stress urbano.",
    rating: 4.8,
    reviewsCount: 134,
    isOnline: true,
  },
  {
    name: "Dra. Mariana Sango",
    email: "mariana@salvavidax.demo",
    specialty: "Neurologia",
    experience: "14 anos",
    bio: "Neurologia clínica, dor de cabeça e perturbações do sono.",
    rating: 4.7,
    reviewsCount: 89,
    isOnline: false,
  },
  {
    name: "Dr. Luís Embaló",
    email: "luis@salvavidax.demo",
    specialty: "Gastroenterologia",
    experience: "11 anos",
    bio: "Gastroenterologia e nutrição clínica.",
    rating: 4.6,
    reviewsCount: 64,
    isOnline: true,
  },
];

async function main() {
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, "admin@salvavidax.ao")).limit(1);
  if (existing[0]) {
    console.log("Already seeded — skipping.");
    return;
  }

  const adminPwd = await bcrypt.hash("admin123", 8);
  const adminId = newId("usr");
  await db.insert(usersTable).values({
    id: adminId,
    name: "Administração SalvaVidaX",
    email: "admin@salvavidax.ao",
    passwordHash: adminPwd,
    role: "admin",
    phone: "+244 932 998 220",
  });

  const patientPwd = await bcrypt.hash("paciente123", 8);
  const patientId = newId("usr");
  await db.insert(usersTable).values({
    id: patientId,
    name: "Joana Silva",
    email: "joana@exemplo.ao",
    passwordHash: patientPwd,
    role: "patient",
    phone: "+244 923 456 789",
  });
  await db.insert(subscriptionsTable).values({
    id: newId("sub"),
    userId: patientId,
    credits: 3,
    freeUsed: false,
    plan: "monthly",
    renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  const docPwd = await bcrypt.hash("medico123", 8);

  for (const d of DOCTORS) {
    const uId = newId("usr");
    await db.insert(usersTable).values({
      id: uId,
      name: d.name,
      email: d.email,
      passwordHash: docPwd,
      role: "doctor",
      phone: "+244 900 000 000",
    });
    const dId = newId("doc");
    await db.insert(doctorsTable).values({
      id: dId,
      userId: uId,
      specialty: d.specialty,
      address: "Luanda, Angola",
      experience: d.experience,
      iban: "AO06 0000 0000 0000 0000 0000 0",
      isOnline: d.isOnline,
      approved: true,
      bio: d.bio,
      photoUrl: "",
      diplomaUrl: "",
      rating: d.rating,
      reviewsCount: d.reviewsCount,
    });
    await db.insert(walletsTable).values({
      doctorId: dId,
      balance: 0,
      pending: Math.floor(Math.random() * 50000),
      totalEarned: Math.floor(Math.random() * 200000),
    });
  }

  // Pending doctor for admin
  const pendingUId = newId("usr");
  await db.insert(usersTable).values({
    id: pendingUId,
    name: "Dr. Filipe Cardoso",
    email: "filipe@salvavidax.demo",
    passwordHash: docPwd,
    role: "doctor",
    phone: "+244 900 111 111",
  });
  const pendingDId = newId("doc");
  await db.insert(doctorsTable).values({
    id: pendingDId,
    userId: pendingUId,
    specialty: "Ortopedia",
    address: "Maputo, Moçambique",
    experience: "7 anos",
    iban: "MZ59 0000 0000 0000 0000 0000 0",
    isOnline: false,
    approved: false,
    bio: "Ortopedia desportiva.",
    photoUrl: "",
    diplomaUrl: "",
    rating: 0,
    reviewsCount: 0,
  });
  await db.insert(walletsTable).values({
    doctorId: pendingDId,
    balance: 0,
    pending: 0,
    totalEarned: 0,
  });

  // Pharmacies
  const phars = [
    { name: "Farmácia Avenida", address: "Av. 4 de Fevereiro, Luanda", phone: "+244 222 000 001" },
    { name: "Farmácia Maianga", address: "Rua Comandante Valódia, Luanda", phone: "+244 222 000 002" },
    { name: "Farmácia Costa do Sol", address: "Av. Marginal, Maputo", phone: "+258 21 000 000" },
  ];
  const pharIds: string[] = [];
  for (const p of phars) {
    const id = newId("phar");
    await db.insert(pharmaciesTable).values({
      id,
      name: p.name,
      address: p.address,
      phone: p.phone,
    });
    pharIds.push(id);
  }

  const meds: Array<{ name: string; description: string; price: number; stock: number }> = [
    { name: "Paracetamol 500mg", description: "Analgésico e antipirético, 20 comprimidos.", price: 850, stock: 200 },
    { name: "Ibuprofeno 400mg", description: "Anti-inflamatório, 30 comprimidos.", price: 1200, stock: 150 },
    { name: "Amoxicilina 500mg", description: "Antibiótico, 21 cápsulas.", price: 2400, stock: 80 },
    { name: "Loratadina 10mg", description: "Antialérgico, 10 comprimidos.", price: 1500, stock: 120 },
    { name: "Omeprazol 20mg", description: "Protector gástrico, 14 cápsulas.", price: 1800, stock: 90 },
    { name: "Soro Oral", description: "Reidratação oral, 1 saqueta.", price: 350, stock: 300 },
    { name: "Vitamina C 1g", description: "Suplemento vitamínico, 20 comprimidos.", price: 1100, stock: 180 },
    { name: "Repelente Mosquitos", description: "Spray 100ml.", price: 2800, stock: 60 },
  ];
  for (const m of meds) {
    const phId = pharIds[Math.floor(Math.random() * pharIds.length)]!;
    await db.insert(medicationsTable).values({
      id: newId("med"),
      name: m.name,
      description: m.description,
      price: m.price,
      pharmacyId: phId,
      stock: m.stock,
    });
  }

  console.log("Seeded OK.");
  console.log("Admin: admin@salvavidax.ao / admin123");
  console.log("Paciente: joana@exemplo.ao / paciente123");
  console.log("Médico exemplo: aurora@salvavidax.demo / medico123");
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
