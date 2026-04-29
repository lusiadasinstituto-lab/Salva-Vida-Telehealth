import { useState } from "react";
import { useAuth } from "@/auth/AuthContext";
import { useListMedications, useListOrders, useCreateOrder } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pill, Search, MapPin, ShoppingCart, Truck, CheckCircle2, Plus, Minus } from "lucide-react";
import { toast } from "sonner";

export default function AppPatientPharmacy() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("multicaixa");

  const { data: meds } = useListMedications({ search: search || undefined });
  const { data: orders, refetch: refetchOrders } = useListOrders(
    { userId: user?.id ?? "" },
    { query: { enabled: !!user?.id, refetchInterval: 5000 } as any },
  );
  const createOrder = useCreateOrder();

  if (!user) return null;

  const items = Object.entries(cart).map(([id, qty]) => {
    const m = meds?.find((x) => x.id === id);
    return m ? { medication: m, quantity: qty } : null;
  }).filter(Boolean) as { medication: NonNullable<ReturnType<NonNullable<typeof meds>["find"]>>; quantity: number }[];
  const total = items.reduce((s, i) => s + i.medication.price * i.quantity, 0);

  const inc = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  const dec = (id: string) => setCart((c) => { const n = (c[id] ?? 0) - 1; if (n <= 0) { const { [id]: _, ...rest } = c; return rest; } return { ...c, [id]: n }; });

  const submit = () => {
    if (!items.length) { toast.error("Adicione medicamentos ao carrinho."); return; }
    if (!address.trim()) { toast.error("A localização de entrega é obrigatória."); return; }
    createOrder.mutate(
      { data: { userId: user.id, items: items.map((i) => ({ medicationId: i.medication.id, quantity: i.quantity })), deliveryAddress: address, paymentMethod } },
      {
        onSuccess: () => { toast.success("Encomenda criada. A acompanhar..."); setCart({}); setAddress(""); refetchOrders(); },
        onError: (e: any) => toast.error(e?.message ?? "Erro ao criar encomenda."),
      },
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <span className="text-xs uppercase tracking-widest text-accent font-semibold">Farmácia</span>
        <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight mt-1">Comprar medicamentos</h1>
        <p className="text-muted-foreground mt-1">Pesquise, adicione ao carrinho e receba em casa.</p>
      </div>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="font-serif flex items-center gap-2"><Pill className="h-5 w-5 text-primary" /> Catálogo</CardTitle></CardHeader>
          <CardContent>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Pesquisar medicamento..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            {!meds ? <Skeleton className="h-40" /> : !meds.length ? (
              <p className="text-center py-8 text-muted-foreground">Sem medicamentos disponíveis.</p>
            ) : (
              <div className="space-y-2">
                {meds.map((m) => {
                  const qty = cart[m.id] ?? 0;
                  return (
                    <div key={m.id} className="flex items-center justify-between p-3 rounded-xl border bg-card hover:border-primary/40 transition">
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold">{m.name}</div>
                        <div className="text-xs text-muted-foreground">{m.pharmacyName} • Stock: {m.stock ?? "—"}</div>
                      </div>
                      <div className="font-semibold mr-4">{m.price.toLocaleString("pt-PT")} Kz</div>
                      {qty === 0 ? (
                        <Button size="sm" onClick={() => inc(m.id)} className="gap-2"><Plus className="h-4 w-4" /> Adicionar</Button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => dec(m.id)}><Minus className="h-3 w-3" /></Button>
                          <span className="w-6 text-center font-semibold">{qty}</span>
                          <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => inc(m.id)}><Plus className="h-3 w-3" /></Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border/60 shadow-sm">
            <CardHeader><CardTitle className="font-serif flex items-center gap-2"><ShoppingCart className="h-5 w-5 text-secondary" /> Carrinho</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {!items.length ? (
                <p className="text-sm text-muted-foreground">Carrinho vazio.</p>
              ) : (
                <>
                  {items.map((i) => (
                    <div key={i.medication.id} className="flex justify-between text-sm">
                      <span>{i.medication.name} × {i.quantity}</span>
                      <span className="font-semibold">{(i.medication.price * i.quantity).toLocaleString("pt-PT")} Kz</span>
                    </div>
                  ))}
                  <div className="border-t pt-3 flex justify-between font-bold">
                    <span>Total</span>
                    <span className="text-primary">{total.toLocaleString("pt-PT")} Kz</span>
                  </div>
                </>
              )}
              <div className="space-y-2 pt-3 border-t">
                <Label className="text-xs flex items-center gap-1"><MapPin className="h-3 w-3" /> Localização de entrega <span className="text-destructive">*</span></Label>
                <Input placeholder="Ex: Rua Amilcar Cabral nº 23, Luanda" value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Método de pagamento</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="multicaixa">Multicaixa Express</SelectItem>
                    <SelectItem value="iban">Transferência (IBAN)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" disabled={!items.length || !address.trim() || createOrder.isPending} onClick={submit}>Confirmar encomenda</Button>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader><CardTitle className="font-serif flex items-center gap-2"><Truck className="h-5 w-5 text-accent" /> As minhas encomendas</CardTitle></CardHeader>
            <CardContent>
              {!orders?.length ? (
                <p className="text-sm text-muted-foreground">Sem encomendas ainda.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.id} className="border rounded-xl p-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{o.total.toLocaleString("pt-PT")} Kz</span>
                        <Badge variant={o.status === "delivered" ? "secondary" : "outline"}>{orderStatusLabel(o.status)}</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.deliveryAddress}</div>
                      <OrderProgress status={o.status} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function OrderProgress({ status }: { status: string }) {
  const steps = ["confirmed", "preparing", "delivering", "delivered"];
  const idx = steps.indexOf(status);
  return (
    <div className="flex items-center gap-1 mt-3">
      {steps.map((s, i) => (
        <div key={s} className={`flex-1 h-1 rounded-full ${i <= idx ? "bg-secondary" : "bg-muted"}`} />
      ))}
      {idx === steps.length - 1 && <CheckCircle2 className="h-4 w-4 text-secondary ml-1" />}
    </div>
  );
}

function orderStatusLabel(s: string) {
  switch (s) {
    case "confirmed": return "Confirmada";
    case "preparing": return "A preparar";
    case "delivering": return "A entregar";
    case "delivered": return "Entregue";
    default: return s;
  }
}
