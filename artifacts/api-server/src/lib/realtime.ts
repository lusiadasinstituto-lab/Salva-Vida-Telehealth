import { Server as IOServer } from "socket.io";
import type { Server as HttpServer } from "node:http";

let io: IOServer | undefined;

export function initSocket(httpServer: HttpServer): IOServer {
  io = new IOServer(httpServer, {
    path: "/socket.io",
    cors: { origin: true, credentials: true },
  });

  io.on("connection", (socket) => {
    socket.on("join", (room: string) => {
      if (typeof room === "string" && room.length > 0) {
        socket.join(room);
      }
    });
    socket.on("leave", (room: string) => {
      if (typeof room === "string") {
        socket.leave(room);
      }
    });
    socket.on(
      "message",
      (payload: { room: string; message: unknown }) => {
        if (payload && typeof payload.room === "string") {
          socket.to(payload.room).emit("message", payload.message);
        }
      },
    );
    socket.on(
      "signal",
      (payload: { room: string; data: unknown }) => {
        if (payload && typeof payload.room === "string") {
          socket.to(payload.room).emit("signal", payload.data);
        }
      },
    );
  });

  return io;
}

export function getIO(): IOServer | undefined {
  return io;
}

export function emitToRoom(room: string, event: string, data: unknown): void {
  if (io) {
    io.to(room).emit(event, data);
  }
}

export function emitToUser(userId: string, event: string, data: unknown): void {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
}
