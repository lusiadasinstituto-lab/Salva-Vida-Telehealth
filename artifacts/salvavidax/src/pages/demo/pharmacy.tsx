import { useState } from "react";
import { Link } from "wouter";
import { useDemo } from "@/demo/DemoContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, ShoppingCart, MapPin, Pill, CheckCircle2, ChevronRight, Package, Truck, Home } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function DemoPharmacy() {
  const { medications, orders, setOrders } = useDemo();
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("multicaixa");

  const filteredMeds = medications.filter((m: any) => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (med: any) => {
    const existing = cart.find(i => i.id === med.id);
    if (existing) {
      setCart(cart.map(i => i.id === med.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, { ...med, quantity: 1 }]);
    }
    toast.success(`${med.name} adicionado ao carrinho`);
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const checkout = () => {
    if (cart.length === 0) return;
    if (!address) {
      toast.error("Insira a morada de entrega");
      return;
    }

    const newOrder = {
      id: `ord${Date.now()}`,
      userId: "me",
      items: cart,
      total: cartTotal + 1500, // + taxa entrega
      status: "confirmed",
      deliveryAddress: address,
      paymentMethod: payment,
      createdAt: new Date().toISOString()
    };

    setOrders([newOrder, ...orders]);
    setCart([]);
    setIsCheckingOut(false);
    toast.success("Encomenda confirmada! Pode acompanhar o estado na secção Meus Pedidos.");
    
    // Simulate progression
    setTimeout(() => {
      setOrders((prev: any) => prev.map((o: any) => o.id === newOrder.id ? { ...o, status: "preparing" } : o));
    }, 4000);
    setTimeout(() => {
      setOrders((prev: any) => prev.map((o: any) => o.id === newOrder.id ? { ...o, status: "delivering" } : o));
    }, 8000);
    setTimeout(() => {
      setOrders((prev: any) => prev.map((o: any) => o.id === newOrder.id ? { ...o, status: "delivered" } : o));
    }, 12000);
  };

  const getStatusIcon = (status: string, currentStatus: string) => {
    const states = ["confirmed", "preparing", "delivering", "delivered"];
    const currentIndex = states.indexOf(currentStatus);
    const thisIndex = states.indexOf(status);
    
    if (thisIndex < currentIndex) return <CheckCircle2 className="h-5 w-5 text-primary" />;
    if (thisIndex === currentIndex) {
      if (status === "confirmed") return <CheckCircle2 className="h-5 w-5 text-primary animate-pulse" />;
      if (status === "preparing") return <Package className="h-5 w-5 text-primary animate-pulse" />;
      if (status === "delivering") return <Truck className="h-5 w-5 text-primary animate-pulse" />;
      if (status === "delivered") return <Home className="h-5 w-5 text-primary animate-pulse" />;
    }
    return <div className="h-5 w-5 rounded-full border-2 border-muted" />;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center gap-2 mb-8">
        <Pill className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-serif font-bold text-foreground">Farmácia Online</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
            <Input 
              placeholder="Pesquisar medicamentos..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 h-14 text-lg bg-card border-none shadow-sm rounded-xl"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {filteredMeds.map((med: any) => (
              <Card key={med.id} className="border-none shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <CardContent className="p-0">
                  <div className="p-4">
                    <h3 className="font-bold text-lg">{med.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                      <MapPin className="h-3 w-3" /> {med.pharmacyName}
                    </p>
                    <div className="flex items-end justify-between">
                      <span className="font-bold text-primary text-xl">{med.price} Kz</span>
                      <Button size="sm" onClick={() => addToCart(med)}>Adicionar</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {orders.length > 0 && (
            <div className="mt-12">
              <h2 className="font-serif text-xl font-bold mb-4">As Minhas Encomendas</h2>
              <div className="space-y-4">
                {orders.map((order: any) => (
                  <Card key={order.id} className="border-none shadow-sm overflow-hidden">
                    <CardContent className="p-5">
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-medium text-sm">#{order.id}</span>
                        <span className="font-bold">{order.total} Kz</span>
                      </div>
                      
                      <div className="flex items-center justify-between relative px-2">
                        <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-0.5 bg-muted z-0">
                          <div 
                            className="h-full bg-primary transition-all duration-500 ease-in-out" 
                            style={{ 
                              width: order.status === "confirmed" ? "0%" : 
                                     order.status === "preparing" ? "33%" : 
                                     order.status === "delivering" ? "66%" : "100%" 
                            }}
                          />
                        </div>
                        <div className="relative z-10 flex flex-col items-center bg-card p-1">
                          {getStatusIcon("confirmed", order.status)}
                          <span className="text-[10px] mt-1 font-medium text-muted-foreground">Confirmado</span>
                        </div>
                        <div className="relative z-10 flex flex-col items-center bg-card p-1">
                          {getStatusIcon("preparing", order.status)}
                          <span className="text-[10px] mt-1 font-medium text-muted-foreground">Preparação</span>
                        </div>
                        <div className="relative z-10 flex flex-col items-center bg-card p-1">
                          {getStatusIcon("delivering", order.status)}
                          <span className="text-[10px] mt-1 font-medium text-muted-foreground">Em Trânsito</span>
                        </div>
                        <div className="relative z-10 flex flex-col items-center bg-card p-1">
                          {getStatusIcon("delivered", order.status)}
                          <span className="text-[10px] mt-1 font-medium text-muted-foreground">Entregue</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <Card className="border-none shadow-md sticky top-24">
            <CardContent className="p-6">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2 mb-6">
                <ShoppingCart className="h-5 w-5" /> Carrinho
                {cart.length > 0 && <Badge className="ml-auto">{cart.reduce((a, b) => a + b.quantity, 0)}</Badge>}
              </h2>

              {cart.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">O carrinho está vazio.</p>
              ) : isCheckingOut ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Morada de Entrega</label>
                    <Input placeholder="Rua, Bairro, Edifício" value={address} onChange={e => setAddress(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Método de Pagamento</label>
                    <select 
                      className="w-full h-10 px-3 rounded-md border border-border bg-background text-sm"
                      value={payment}
                      onChange={e => setPayment(e.target.value)}
                    >
                      <option value="multicaixa">Multicaixa Express (Referência)</option>
                      <option value="iban">Transferência IBAN</option>
                      <option value="cash">Numerário na Entrega</option>
                    </select>
                  </div>
                  
                  <div className="border-t border-border pt-4 mt-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{cartTotal} Kz</span>
                    </div>
                    <div className="flex justify-between text-sm mb-4">
                      <span className="text-muted-foreground">Taxa de Entrega</span>
                      <span>1500 Kz</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg mb-6">
                      <span>Total</span>
                      <span className="text-primary">{cartTotal + 1500} Kz</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={() => setIsCheckingOut(false)}>Voltar</Button>
                      <Button className="flex-1" onClick={checkout}>Confirmar</Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm border-b border-border pb-3 last:border-0 last:pb-0">
                      <div className="flex-1 pr-4">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-muted-foreground text-xs">{item.price} Kz x {item.quantity}</p>
                      </div>
                      <span className="font-bold">{item.price * item.quantity} Kz</span>
                    </div>
                  ))}
                  
                  <div className="border-t border-border pt-4 mt-4">
                    <div className="flex justify-between font-bold text-lg mb-6">
                      <span>Subtotal</span>
                      <span className="text-primary">{cartTotal} Kz</span>
                    </div>
                    <Button className="w-full" onClick={() => setIsCheckingOut(true)}>Avançar para Checkout</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}