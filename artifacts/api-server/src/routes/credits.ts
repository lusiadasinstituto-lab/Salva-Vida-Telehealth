import { Router, type IRouter } from "express";
import { db, subscriptionsTable, paymentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { newId } from "../lib/ids";
import { pushNotification } from "../lib/notifications";

const router: IRouter = Router();

router.get("/credits/:userId", async (req, res) => {
  const userId = req.params["userId"]!;
  const [s] = await db
    .select()
    .from(subscriptionsTable)
    .where(eq(subscriptionsTable.userId, userId))
    .limit(1);
  if (!s) {
    res.json({
      userId,
      credits: 0,
      freeUsed: false,
      plan: "none",
      renewsAt: "",
    });
    return;
  }
  res.json({
    userId: s.userId,
    credits: s.credits,
    freeUsed: s.freeUsed,
    plan: s.plan,
    renewsAt: s.renewsAt?.toISOString() ?? "",
  });
});

router.post("/credits/subscribe", async (req, res) => {
  const { userId, plan, paymentMethod } = req.body ?? {};
  if (!userId || !plan || !paymentMethod) {
    res.status(400).json({ error: "missing" });
    return;
  }
  let credits = 0;
  let amount = 0;
  const renews = new Date();
  if (plan === "monthly") {
    credits = 4;
    amount = 9000;
    renews.setMonth(renews.getMonth() + 1);
  } else if (plan === "annual") {
    credits = 4;
    amount = 90000;
    renews.setFullYear(renews.getFullYear() + 1);
  } else if (plan === "single") {
    credits = 1;
    amount = 3000;
  }
  const [existing] = await db
    .select()
    .from(subscriptionsTable)
    .where(eq(subscriptionsTable.userId, userId))
    .limit(1);
  if (existing) {
    await db
      .update(subscriptionsTable)
      .set({
        credits: plan === "single" ? existing.credits + credits : credits,
        plan,
        renewsAt: plan === "single" ? existing.renewsAt : renews,
      })
      .where(eq(subscriptionsTable.userId, userId));
  } else {
    await db.insert(subscriptionsTable).values({
      id: newId("sub"),
      userId,
      credits,
      freeUsed: false,
      plan,
      renewsAt: plan === "single" ? null : renews,
    });
  }
  await db.insert(paymentsTable).values({
    id: newId("pay"),
    userId,
    amount,
    method: paymentMethod,
    reason: `Plano ${plan}`,
  });
  await pushNotification(
    userId,
    "credits",
    `Pagamento confirmado: ${amount} Kz. Créditos atualizados.`,
  );
  const [s] = await db
    .select()
    .from(subscriptionsTable)
    .where(eq(subscriptionsTable.userId, userId))
    .limit(1);
  res.json({
    userId,
    credits: s?.credits ?? 0,
    freeUsed: s?.freeUsed ?? false,
    plan: s?.plan ?? "none",
    renewsAt: s?.renewsAt?.toISOString() ?? "",
  });
});

export default router;
