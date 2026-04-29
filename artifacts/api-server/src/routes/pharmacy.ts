import { Router, type IRouter } from "express";
import {
  db,
  pharmaciesTable,
  medicationsTable,
  ordersTable,
  usersTable,
} from "@workspace/db";
import { eq, ilike } from "drizzle-orm";
import { newId } from "../lib/ids";
import { pushNotification } from "../lib/notifications";

const router: IRouter = Router();

router.get("/pharmacy/pharmacies", async (_req, res) => {
  const rows = await db.select().from(pharmaciesTable);
  res.json(
    rows.map((p) => ({
      id: p.id,
      name: p.name,
      address: p.address,
      phone: p.phone ?? "",
      latitude: p.latitude ?? 0,
      longitude: p.longitude ?? 0,
    })),
  );
});

router.get("/pharmacy/medications", async (req, res) => {
  const search = req.query["search"] as string | undefined;
  const q = db
    .select({ m: medicationsTable, p: pharmaciesTable })
    .from(medicationsTable)
    .leftJoin(pharmaciesTable, eq(pharmaciesTable.id, medicationsTable.pharmacyId));
  const rows = search
    ? await q.where(ilike(medicationsTable.name, `%${search}%`))
    : await q;
  res.json(
    rows.map((r) => ({
      id: r.m.id,
      name: r.m.name,
      description: r.m.description ?? "",
      price: r.m.price,
      pharmacyId: r.m.pharmacyId,
      pharmacyName: r.p?.name ?? "",
      stock: r.m.stock,
    })),
  );
});

router.get("/pharmacy/orders", async (req, res) => {
  const userId = req.query["userId"] as string | undefined;
  const rows = userId
    ? await db.select().from(ordersTable).where(eq(ordersTable.userId, userId))
    : await db.select().from(ordersTable);
  const out = await Promise.all(
    rows.map(async (o) => {
      const [u] = await db.select().from(usersTable).where(eq(usersTable.id, o.userId)).limit(1);
      return {
        id: o.id,
        userId: o.userId,
        userName: u?.name ?? "",
        items: o.items,
        total: o.total,
        status: o.status,
        deliveryAddress: o.deliveryAddress,
        paymentMethod: o.paymentMethod,
        createdAt: o.createdAt.toISOString(),
      };
    }),
  );
  out.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  res.json(out);
});

router.post("/pharmacy/orders", async (req, res) => {
  const { userId, items, deliveryAddress, paymentMethod } = req.body ?? {};
  if (!userId || !items || !Array.isArray(items) || !deliveryAddress) {
    res.status(400).json({ error: "missing" });
    return;
  }
  let total = 0;
  const expanded: Array<{ medicationId: string; name: string; price: number; quantity: number }> = [];
  for (const it of items) {
    const [m] = await db
      .select()
      .from(medicationsTable)
      .where(eq(medicationsTable.id, it.medicationId))
      .limit(1);
    if (!m) continue;
    const qty = Number(it.quantity) || 1;
    total += m.price * qty;
    expanded.push({ medicationId: m.id, name: m.name, price: m.price, quantity: qty });
  }
  const id = newId("ord");
  await db.insert(ordersTable).values({
    id,
    userId,
    items: expanded,
    total,
    status: "confirmed",
    deliveryAddress,
    paymentMethod: paymentMethod ?? "multicaixa",
  });
  await pushNotification(
    userId,
    "pharmacy",
    `Encomenda confirmada. Total: ${total.toFixed(0)} Kz.`,
  );
  // Auto-progress status simulation
  setTimeout(async () => {
    await db.update(ordersTable).set({ status: "preparing" }).where(eq(ordersTable.id, id));
  }, 5000);
  setTimeout(async () => {
    await db.update(ordersTable).set({ status: "delivering" }).where(eq(ordersTable.id, id));
  }, 12000);
  setTimeout(async () => {
    await db.update(ordersTable).set({ status: "delivered" }).where(eq(ordersTable.id, id));
    await pushNotification(userId, "pharmacy", "A sua encomenda foi entregue.");
  }, 25000);
  res.json({
    id,
    userId,
    userName: "",
    items: expanded,
    total,
    status: "confirmed",
    deliveryAddress,
    paymentMethod: paymentMethod ?? "multicaixa",
    createdAt: new Date().toISOString(),
  });
});

export default router;
