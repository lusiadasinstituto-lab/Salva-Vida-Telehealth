import { useState } from "react";
import { useAuth } from "@/auth/AuthContext";
import {
  useGetCredits,
  useListVitals,
  useAddVital,
  useSubscribePlan,
  useGetTimeline,
  SubscribePlanRequestPlan,
  SubscribePlanRequestPaymentMethod,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CreditCard, HeartPulse, FileClock, CheckCircle2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";

const PLANS = [
  { key: "single" as const, name: "Avulso", price: 3000, desc: "1 crédito = 1 consulta geral" },
  { key: "monthly" as const, name: "Mensal", price: 9000, desc: "4 créditos por mês", highlight: true },
  { key: "annual" as const, name: "Anual", price: 90000, desc: "48 créditos por ano (poupa 22%)" },
];

const VITAL_TYPES = [
  { key: "weight", label: "Peso", unit: "kg" },
  { key: "pressure", label: "Pressão arterial", unit: "mmHg", hasExtra: true },
  { key: "glucose", label: "Glicose", unit: "mg/dL" },
  { key: "temperature", label: "Temperatura", unit: "°C" },
  { key: "heart_rate", label: "Frequência cardíaca", unit: "bpm" },
];

export default function AppPatientProfile() {
  const { user } = useAuth();
  const [vitalType, setVitalType] = useState("weight");
  const [value, setValue] = useState("");
  const [valueExtra, setValueExtra] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<SubscribePlanRequestPaymentMethod>("multicaixa");

  const { data: credits, refetch: refetchCredits } = useGetCredits(user?.id ?? "", { query: { enabled: !!user?.id } as any });
  const { data: vitals, refetch: refetchVitals } = useListVitals({ userId: user?.id ?? "" }, { query: { enabled: !!user?.id } as any });
  const { data: timeline } = useGetTimeline({ userId: user?.id ?? "" }, { query: { enabled: !!user?.id } as any });

  const addVital = useAddVital();
  const subscribe = useSubscribePlan();

  if (!user) return null;
  const vitalDef = VITAL_TYPES.find((v) => v.key === vitalType)!;

  const handleAddVital = () => {
    const v = parseFloat(value);
    if (!v) { toast.error("Indique um valor válido."); return; }
    addVital.mutate(
      { data: { userId: user.id, type: vitalType, value: v, valueExtra: valueExtra ? parseFloat(valueExtra) : undefined, unit: vitalDef.unit } },
      {
        onSuccess: () => { toast.success("Sinal vital registado."); setValue(""); setValueExtra(""); refetchVitals(); },
        onError: () => toast.error("Erro ao registar."),
      },
    );
  };

  const handleSubscribe = (plan: SubscribePlanRequestPlan) => {
    subscribe.mutate(
      { data: { userId: user.id, plan, paymentMethod } },
      {
        onSuccess: () => { toast.success("Plano activado."); refetchCredits(); },
        onError: () => toast.error("Erro ao subscrever."),
      },
    );
  };

  const chartData = (vitals ?? [])
    .filter((v) => v.type === vitalType)
    .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
    .map((v) => ({ date: new Date(v.recordedAt).toLocaleDateString("pt-PT", { day: "2-digit", month: "short" }), valor: v.value }));

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <span className="text-xs uppercase tracking-widest text-primary font-semibold">O meu perfil</span>
        <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight mt-1">{user.name}</h1>
        <p className="text-muted-foreground mt-1">{user.email}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Credits */}
        <Card className="lg:col-span-1 border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2"><Wallet className="h-5 w-5 text-primary" /> Carteira</CardTitle>
          </CardHeader>
          <CardContent>
            {!credits ? <Skeleton className="h-24" /> : (
              <div className="space-y-3">
                <div className="bg-gradient-to-br from-primary to-accent text-primary-foreground rounded-2xl p-5 shadow-md shadow-primary/20">
                  <div className="text-xs uppercase tracking-widest opacity-80">Créditos</div>
                  <div className="font-serif text-5xl font-bold">{credits.credits}</div>
                  <div className="text-sm opacity-90 mt-1">Plano actual: <span className="font-semibold">{credits.plan}</span></div>
                  {credits.renewsAt && <div className="text-xs opacity-75 mt-1">Renova: {new Date(credits.renewsAt).toLocaleDateString("pt-PT")}</div>}
                </div>
                <p className="text-xs text-muted-foreground">{credits.freeUsed ? "Já usou a sua primeira consulta gratuita." : "A sua primeira consulta é gratuita."}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Plans */}
        <Card className="lg:col-span-2 border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2"><CreditCard className="h-5 w-5 text-secondary" /> Recarregar / mudar plano</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-3">
              {PLANS.map((p) => (
                <div key={p.key} className={`rounded-xl border p-4 ${p.highlight ? "border-primary/60 bg-primary/5" : "border-border/60"}`}>
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{p.name}</div>
                    {p.highlight && <Badge>Popular</Badge>}
                  </div>
                  <div className="font-serif text-2xl font-bold mt-2">{p.price.toLocaleString("pt-PT")} <span className="text-xs font-normal text-muted-foreground">Kz</span></div>
                  <div className="text-xs text-muted-foreground mt-1">{p.desc}</div>
                  <Button className="w-full mt-3" size="sm" variant={p.highlight ? "default" : "outline"} disabled={subscribe.isPending} onClick={() => handleSubscribe(p.key)}>Activar</Button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 pt-3 border-t">
              <Label className="text-sm">Método:</Label>
              <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as SubscribePlanRequestPaymentMethod)}>
                <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="multicaixa">Multicaixa Express</SelectItem>
                  <SelectItem value="iban">Transferência (IBAN)</SelectItem>
                </SelectContent>
              </Select>
              {paymentMethod === "iban" && <span className="text-xs text-muted-foreground">IBAN: AO06 0006 0000 1234 5678 9012 3</span>}
            </div>
          </CardContent>
        </Card>

        {/* Vitals */}
        <Card className="lg:col-span-2 border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2"><HeartPulse className="h-5 w-5 text-secondary" /> Sinais vitais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2 items-end">
              <div className="flex-1 min-w-32">
                <Label className="text-xs">Tipo</Label>
                <Select value={vitalType} onValueChange={setVitalType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {VITAL_TYPES.map((v) => <SelectItem key={v.key} value={v.key}>{v.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 min-w-24">
                <Label className="text-xs">{vitalDef.hasExtra ? "Sistólica" : "Valor"} ({vitalDef.unit})</Label>
                <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} />
              </div>
              {vitalDef.hasExtra && (
                <div className="flex-1 min-w-24">
                  <Label className="text-xs">Diastólica</Label>
                  <Input type="number" value={valueExtra} onChange={(e) => setValueExtra(e.target.value)} />
                </div>
              )}
              <Button onClick={handleAddVital} disabled={addVital.isPending}>Registar</Button>
            </div>

            {chartData.length > 0 ? (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Line type="monotone" dataKey="valor" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Sem dados deste tipo ainda.</p>
            )}
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card className="lg:col-span-1 border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2"><FileClock className="h-5 w-5 text-accent" /> Linha de saúde</CardTitle>
          </CardHeader>
          <CardContent>
            {!timeline?.length ? (
              <p className="text-sm text-muted-foreground">Sem eventos registados ainda.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {timeline.map((t) => (
                  <div key={t.id} className="flex gap-3 text-sm">
                    <div className="bg-secondary/15 text-secondary p-1.5 rounded-full h-fit"><CheckCircle2 className="h-3.5 w-3.5" /></div>
                    <div className="flex-1">
                      <div className="font-semibold">{t.title}</div>
                      {t.description && <div className="text-xs text-muted-foreground">{t.description}</div>}
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground/70 mt-1">{new Date(t.date).toLocaleString("pt-PT")}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
