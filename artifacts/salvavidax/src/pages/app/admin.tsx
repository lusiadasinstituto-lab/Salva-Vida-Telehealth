import { useState } from "react";
import {
  useGetAdminStats,
  useListPendingDoctors,
  useApproveDoctor,
  useListWallets,
  usePayDoctor,
  usePayAllDoctors,
  useListPharmacies,
  useCreatePharmacy,
  useListMedications,
  useCreateMedication,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, Users, Stethoscope, CreditCard, Building2, Pill, CheckCircle2, Banknote, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function AppAdmin() {
  const qc = useQueryClient();
  const { data: stats } = useGetAdminStats({ query: { refetchInterval: 10000 } as any });
  const { data: pending } = useListPendingDoctors({ query: { refetchInterval: 10000 } as any });
  const { data: wallets } = useListWallets({ query: { refetchInterval: 10000 } as any });
  const { data: pharmacies } = useListPharmacies();
  const { data: medications } = useListMedications();

  const approve = useApproveDoctor();
  const payDoctor = usePayDoctor();
  const payAll = usePayAllDoctors();
  const createPharmacy = useCreatePharmacy();
  const createMedication = useCreateMedication();

  const [phName, setPhName] = useState("");
  const [phAddress, setPhAddress] = useState("");
  const [phPhone, setPhPhone] = useState("");

  const [medName, setMedName] = useState("");
  const [medPrice, setMedPrice] = useState("");
  const [medPharmacyId, setMedPharmacyId] = useState("");
  const [medStock, setMedStock] = useState("");

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <span className="text-xs uppercase tracking-widest text-accent font-semibold">Painel administrativo</span>
        <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight mt-1">SalvaVidaX • Operação</h1>
        <p className="text-muted-foreground mt-1">Visão geral, aprovações, pagamentos e operação.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Pacientes", value: stats?.patients ?? 0, Icon: Users, color: "primary" },
          { label: "Médicos activos", value: stats?.doctors ?? 0, Icon: Stethoscope, color: "secondary" },
          { label: "Consultas", value: stats?.consultations ?? 0, Icon: TrendingUp, color: "accent" },
          { label: "Receita total", value: `${(stats?.revenue ?? 0).toLocaleString("pt-PT")} Kz`, Icon: CreditCard, color: "primary" },
        ].map((s, i) => {
          const Icon = s.Icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-5">
                  <div className={`bg-${s.color}/15 text-${s.color} h-9 w-9 flex items-center justify-center rounded-lg mb-3`}><Icon className="h-4 w-4" /></div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">{s.label}</div>
                  <div className="font-serif text-2xl font-bold mt-1">{s.value}</div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Tabs defaultValue="approvals" className="space-y-4">
        <TabsList className="grid grid-cols-2 md:grid-cols-4 w-full">
          <TabsTrigger value="approvals" className="gap-2"><ShieldCheck className="h-4 w-4" /> Aprovações <Badge variant="secondary" className="ml-1">{pending?.length ?? 0}</Badge></TabsTrigger>
          <TabsTrigger value="payments" className="gap-2"><Banknote className="h-4 w-4" /> Pagamentos</TabsTrigger>
          <TabsTrigger value="pharmacies" className="gap-2"><Building2 className="h-4 w-4" /> Farmácias</TabsTrigger>
          <TabsTrigger value="medications" className="gap-2"><Pill className="h-4 w-4" /> Medicamentos</TabsTrigger>
        </TabsList>

        {/* Approvals */}
        <TabsContent value="approvals">
          <Card className="border-border/60 shadow-sm">
            <CardHeader><CardTitle className="font-serif">Médicos pendentes de validação</CardTitle></CardHeader>
            <CardContent>
              {!pending ? <Skeleton className="h-32" /> : !pending.length ? (
                <div className="text-center py-10 text-muted-foreground"><CheckCircle2 className="h-10 w-10 mx-auto mb-2 opacity-30" />Nenhum médico à espera.</div>
              ) : (
                <div className="space-y-2">
                  {pending.map((d) => (
                    <div key={d.id} className="flex items-center justify-between p-4 rounded-xl border bg-card">
                      <div>
                        <div className="font-semibold">{d.name}</div>
                        <div className="text-xs text-muted-foreground">{d.specialty} • {d.experience || "Sem experiência"}</div>
                        {d.diplomaUrl && <a href={d.diplomaUrl} target="_blank" rel="noreferrer" className="text-xs text-primary underline">Ver diploma</a>}
                      </div>
                      <Button size="sm" disabled={approve.isPending} onClick={() => approve.mutate({ id: d.id }, { onSuccess: () => { toast.success("Médico aprovado."); qc.invalidateQueries(); }, onError: () => toast.error("Erro.") })}>Aprovar</Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payments */}
        <TabsContent value="payments">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-serif">Carteiras de médicos</CardTitle>
              <Button size="sm" disabled={payAll.isPending} onClick={() => payAll.mutate(undefined, { onSuccess: () => { toast.success("Pagamentos enviados."); qc.invalidateQueries(); }, onError: () => toast.error("Erro.") })}>Pagar a todos</Button>
            </CardHeader>
            <CardContent>
              {!wallets?.length ? (
                <p className="text-sm text-muted-foreground text-center py-6">Sem carteiras registadas.</p>
              ) : (
                <div className="space-y-2">
                  {wallets.map((w) => (
                    <div key={w.doctorId} className="flex items-center justify-between p-4 rounded-xl border bg-card">
                      <div className="flex-1">
                        <div className="font-semibold">{w.doctorName}</div>
                        <div className="text-xs text-muted-foreground font-mono">{w.iban}</div>
                      </div>
                      <div className="text-right mr-4">
                        <div className="text-xs text-muted-foreground">Pendente</div>
                        <div className="font-bold text-accent">{w.pending.toLocaleString("pt-PT")} Kz</div>
                      </div>
                      <div className="text-right mr-4">
                        <div className="text-xs text-muted-foreground">Saldo</div>
                        <div className="font-bold text-secondary">{w.balance.toLocaleString("pt-PT")} Kz</div>
                      </div>
                      <Button size="sm" variant="outline" disabled={payDoctor.isPending || w.pending === 0} onClick={() => payDoctor.mutate({ data: { doctorId: w.doctorId } }, { onSuccess: () => { toast.success("Pagamento processado."); qc.invalidateQueries(); }, onError: () => toast.error("Erro.") })}>Pagar</Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pharmacies */}
        <TabsContent value="pharmacies">
          <div className="grid md:grid-cols-[1fr_320px] gap-4">
            <Card className="border-border/60 shadow-sm">
              <CardHeader><CardTitle className="font-serif">Farmácias parceiras</CardTitle></CardHeader>
              <CardContent>
                {!pharmacies?.length ? <p className="text-sm text-muted-foreground">Sem farmácias.</p> : (
                  <div className="space-y-2">
                    {pharmacies.map((p) => (
                      <div key={p.id} className="p-4 rounded-xl border bg-card">
                        <div className="font-semibold">{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.address}</div>
                        {p.phone && <div className="text-xs text-muted-foreground">{p.phone}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="border-border/60 shadow-sm">
              <CardHeader><CardTitle className="font-serif">Adicionar</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div><Label className="text-xs">Nome</Label><Input value={phName} onChange={(e) => setPhName(e.target.value)} /></div>
                <div><Label className="text-xs">Endereço</Label><Input value={phAddress} onChange={(e) => setPhAddress(e.target.value)} /></div>
                <div><Label className="text-xs">Telefone</Label><Input value={phPhone} onChange={(e) => setPhPhone(e.target.value)} /></div>
                <Button className="w-full" disabled={createPharmacy.isPending} onClick={() => {
                  if (!phName || !phAddress) { toast.error("Nome e endereço obrigatórios."); return; }
                  createPharmacy.mutate({ data: { name: phName, address: phAddress, phone: phPhone || undefined } }, {
                    onSuccess: () => { toast.success("Farmácia criada."); setPhName(""); setPhAddress(""); setPhPhone(""); qc.invalidateQueries(); },
                    onError: () => toast.error("Erro."),
                  });
                }}>Criar farmácia</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Medications */}
        <TabsContent value="medications">
          <div className="grid md:grid-cols-[1fr_320px] gap-4">
            <Card className="border-border/60 shadow-sm">
              <CardHeader><CardTitle className="font-serif">Catálogo</CardTitle></CardHeader>
              <CardContent>
                {!medications?.length ? <p className="text-sm text-muted-foreground">Sem medicamentos.</p> : (
                  <div className="space-y-2">
                    {medications.map((m) => (
                      <div key={m.id} className="flex items-center justify-between p-3 rounded-xl border bg-card">
                        <div>
                          <div className="font-semibold">{m.name}</div>
                          <div className="text-xs text-muted-foreground">{m.pharmacyName} • Stock {m.stock ?? "—"}</div>
                        </div>
                        <div className="font-semibold text-primary">{m.price.toLocaleString("pt-PT")} Kz</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="border-border/60 shadow-sm">
              <CardHeader><CardTitle className="font-serif">Adicionar</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div><Label className="text-xs">Nome</Label><Input value={medName} onChange={(e) => setMedName(e.target.value)} /></div>
                <div><Label className="text-xs">Preço (Kz)</Label><Input type="number" value={medPrice} onChange={(e) => setMedPrice(e.target.value)} /></div>
                <div><Label className="text-xs">Farmácia</Label>
                  <Select value={medPharmacyId} onValueChange={setMedPharmacyId}>
                    <SelectTrigger><SelectValue placeholder="Escolha..." /></SelectTrigger>
                    <SelectContent>{pharmacies?.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label className="text-xs">Stock</Label><Input type="number" value={medStock} onChange={(e) => setMedStock(e.target.value)} /></div>
                <Button className="w-full" disabled={createMedication.isPending} onClick={() => {
                  const price = parseFloat(medPrice);
                  if (!medName || !price || !medPharmacyId) { toast.error("Preencha os campos obrigatórios."); return; }
                  createMedication.mutate({ data: { name: medName, price, pharmacyId: medPharmacyId, stock: medStock ? parseInt(medStock) : undefined } }, {
                    onSuccess: () => { toast.success("Medicamento adicionado."); setMedName(""); setMedPrice(""); setMedStock(""); qc.invalidateQueries(); },
                    onError: () => toast.error("Erro."),
                  });
                }}>Adicionar</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
