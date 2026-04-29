import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/auth/AuthContext";
import { useListConsultations, useListNotifications, useGetMe, type DoctorWallet } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Stethoscope, Wallet, ChevronRight, Bell, CreditCard, TrendingUp, Clock, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function AppDoctor() {
  const { user } = useAuth();
  const [online, setOnline] = useState(true);
  const [wallet, setWallet] = useState<DoctorWallet | null>(null);
  useGetMe({ query: { enabled: false } as any });

  const { data: consultations } = useListConsultations({ doctorId: user?.id ?? "" }, { query: { enabled: !!user?.id, refetchInterval: 5000 } as any });
  const { data: notifications } = useListNotifications(user?.id ?? "", { query: { enabled: !!user?.id, refetchInterval: 10000 } as any });

  useEffect(() => {
    if (!user) return;
    fetch(`/api/wallet/${user.id}`, { headers: { "x-user-id": user.id } })
      .then((r) => r.ok ? r.json() : null)
      .then(setWallet)
      .catch(() => {});
  }, [user, consultations]);

  if (!user) return null;

  const ongoing = consultations?.filter((c) => c.status === "ongoing" || c.status === "accepted" || c.status === "pending") ?? [];
  const completed = consultations?.filter((c) => c.status === "completed") ?? [];
  const recentNotifs = (notifications ?? []).slice(0, 5);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-secondary font-semibold">Painel do médico</span>
          <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight mt-1">{user.name}</h1>
          <p className="text-muted-foreground mt-1">A sua sala de consultas e ganhos.</p>
        </div>
        <Card className="border-border/60 shadow-sm flex items-center gap-4 px-5">
          <div className="text-right">
            <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Estado</div>
            <div className={`font-serif text-lg font-semibold ${online ? "text-green-600" : "text-muted-foreground"}`}>{online ? "Online" : "Offline"}</div>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="online" className="text-xs">{online ? "Disponível" : "Indisponível"}</Label>
            <Switch id="online" checked={online} onCheckedChange={setOnline} />
          </div>
        </Card>
      </div>

      {/* Wallet */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Saldo disponível", value: wallet?.balance ?? 0, color: "from-secondary to-secondary/80", Icon: Wallet },
          { label: "Pendente", value: wallet?.pending ?? 0, color: "from-accent to-accent/80", Icon: Clock },
          { label: "Total ganho", value: wallet?.totalEarned ?? 0, color: "from-primary to-primary/80", Icon: TrendingUp },
        ].map((c, i) => {
          const Icon = c.Icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="border-0 overflow-hidden">
                <div className={`bg-gradient-to-br ${c.color} text-primary-foreground p-5`}>
                  <Icon className="h-5 w-5 opacity-80" />
                  <div className="text-xs uppercase tracking-widest opacity-80 mt-2">{c.label}</div>
                  <div className="font-serif text-3xl font-bold mt-1">{c.value.toLocaleString("pt-PT")} <span className="text-base font-normal opacity-80">Kz</span></div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card className="border-border/60 shadow-sm mb-8">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="bg-muted text-muted-foreground p-2 rounded-lg"><CreditCard className="h-5 w-5" /></div>
          <div className="flex-1">
            <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">IBAN para depósitos</div>
            <div className="font-mono text-sm">{wallet?.iban || "AO06 0006 0000 0000 0000 0000 0"}</div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
        {/* Consultations */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2"><Stethoscope className="h-5 w-5 text-primary" /> Consultas</CardTitle>
          </CardHeader>
          <CardContent>
            {!consultations ? <Skeleton className="h-40" /> : !consultations.length ? (
              <div className="text-center py-10 text-muted-foreground">
                <Stethoscope className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p>Sem consultas. Mantenha-se online para receber pacientes.</p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mt-2 mb-2">Activas ({ongoing.length})</div>
                {ongoing.map((c) => (
                  <Link key={c.id} href={`/app/medico/consulta/${c.id}`}>
                    <div className="flex items-center justify-between p-4 rounded-xl border bg-card hover:border-primary/50 hover:shadow-sm transition cursor-pointer">
                      <div>
                        <div className="font-semibold">{c.patientName ?? "Paciente"}</div>
                        <div className="text-xs text-muted-foreground">{c.symptoms?.slice(0, 60) || "Sem sintomas"}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={c.status === "ongoing" ? "default" : "outline"}>{c.status}</Badge>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </Link>
                ))}
                {!ongoing.length && <p className="text-sm text-muted-foreground text-center py-3">Nenhuma activa.</p>}

                {completed.length > 0 && (
                  <>
                    <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mt-6 mb-2">Concluídas ({completed.length})</div>
                    {completed.slice(0, 6).map((c) => (
                      <Link key={c.id} href={`/app/medico/consulta/${c.id}`}>
                        <div className="flex items-center justify-between p-3 rounded-xl border bg-muted/30 hover:bg-muted/50 transition cursor-pointer">
                          <div>
                            <div className="font-semibold text-sm">{c.patientName ?? "Paciente"}</div>
                            <div className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleString("pt-PT")}</div>
                          </div>
                          <CheckCircle2 className="h-4 w-4 text-secondary" />
                        </div>
                      </Link>
                    ))}
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2"><Bell className="h-5 w-5 text-accent" /> Notificações recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {!recentNotifs.length ? (
              <p className="text-sm text-muted-foreground">Sem notificações.</p>
            ) : (
              <div className="space-y-2">
                {recentNotifs.map((n) => (
                  <div key={n.id} className={`p-3 rounded-lg border text-sm ${n.read ? "bg-muted/20" : "bg-accent/5 border-accent/30"}`}>
                    <div className="font-semibold capitalize">{n.type}</div>
                    <div className="text-xs text-muted-foreground">{n.message}</div>
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground/70 mt-1">{new Date(n.date).toLocaleString("pt-PT")}</div>
                  </div>
                ))}
                <Link href="/app/notificacoes">
                  <Button variant="outline" size="sm" className="w-full mt-2">Ver todas</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
