import type { Request, Response, NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
      userRole?: string;
    }
  }
}

export async function attachUser(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const headerVal = req.headers["x-user-id"];
  let userId = Array.isArray(headerVal) ? headerVal[0] : headerVal;
  if (!userId) {
    const auth = req.headers["authorization"];
    if (typeof auth === "string" && auth.startsWith("Bearer ")) {
      userId = auth.slice("Bearer ".length).trim();
    }
  }
  if (userId) {
    try {
      const rows = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, userId))
        .limit(1);
      if (rows[0]) {
        req.userId = rows[0].id;
        req.userRole = rows[0].role;
      }
    } catch {
      // ignore
    }
  }
  next();
}
