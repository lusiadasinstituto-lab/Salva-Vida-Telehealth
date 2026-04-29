import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;
let currentUserId: string | null = null;

export function getSocket(userId: string): Socket {
  if (socket && currentUserId === userId) return socket;
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  currentUserId = userId;
  socket = io("/", {
    path: "/socket.io",
    transports: ["websocket", "polling"],
    auth: { userId },
    query: { userId },
    autoConnect: true,
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    currentUserId = null;
  }
}
