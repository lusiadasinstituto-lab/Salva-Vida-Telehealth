import { useEffect } from "react";
import { useAuth } from "@/auth/AuthContext";
import { useListNotifications } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, BellRing } from "lucide-react";
import { motion } from "framer-motion";
import { getSocket } from "@/lib/socket";

export default function AppNotifications() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: notifications, queryKey } = useListNotifications(user?.id ?? "", { query: { enabled: !!user?.id, refetchInterval: 15000 } as any });

  useEffect(() => {
    if (!user) return;
    const s = getSocket(user.id);
    const handler = () => qc.invalidateQueries({ queryKey });
    s.on("notification", handler);
    s.on("notification:new", handler);
    s.on("wallet:paid", handler);
    return () => {
      s.off("notification", handler);
      s.off("notification:new", handler);
      s.off("wallet:paid", handler);
    };
  }, [user, qc, queryKey]);

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-8">
        <span className="text-xs uppercase tracking-widest text-primary font-semibold">Notificações</span>
        <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight mt-1">Centro de notificações</h1>
        <p className="text-muted-foreground mt-1">Tudo o que acontece consigo na SalvaVidaX, em tempo real.</p>
      </div>

      <Card className="border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif flex items-center gap-2"><BellRing className="h-5 w-5 text-primary" /> Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          {!notifications?.length ? (
            <div className="text-center py-12 text-muted-foreground">
              <Bell className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>Sem notificações por agora.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.map((n, i) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`p-4 rounded-xl border flex items-start gap-3 ${n.read ? "bg-muted/20" : "bg-primary/5 border-primary/30"}`}
                >
                  <div className={`p-2 rounded-lg ${n.read ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary"}`}><Bell className="h-4 w-4" /></div>
                  <div className="flex-1">
                    <div className="font-semibold capitalize text-sm">{n.type.replace(/[:_]/g, " ")}</div>
                    <div className="text-sm text-muted-foreground">{n.message}</div>
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground/70 mt-1">{new Date(n.date).toLocaleString("pt-PT")}</div>
                  </div>
                  {!n.read && <Badge variant="default">Nova</Badge>}
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
