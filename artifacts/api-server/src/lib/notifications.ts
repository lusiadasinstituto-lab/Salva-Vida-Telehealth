import { db, notificationsTable } from "@workspace/db";
import { newId } from "./ids";
import { emitToUser } from "./realtime";

export async function pushNotification(
  userId: string,
  type: string,
  message: string,
): Promise<void> {
  const row = {
    id: newId("not"),
    userId,
    type,
    message,
    read: false,
    date: new Date(),
  };
  await db.insert(notificationsTable).values(row);
  emitToUser(userId, "notification", row);
}
