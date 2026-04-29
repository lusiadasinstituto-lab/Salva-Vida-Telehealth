import { useState, useEffect } from "react";
import { useDemo } from "@/demo/DemoContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Stethoscope, Video, Wallet, CheckCircle2, ChevronRight, Activity, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function DemoAdmin() {
  const { userRole, login } = useDemo();
  const [isProcessing, setIsProcessing] = useState(false);
  const [wallets, setWallets] = useState([
    { id: "w1", doctorName: "Dr. Lwando Costa", balance: 15000, pending: 45000, iban: "AO06 0000 0000 0000 0000 0" },
    { id: "w2", doctorName: "Dra. Nádia Silva", balance: 0, pending: 32000, iban: "AO06 0000 0000 0000 0000 1" },
  ]);
  const [pendingDoctors, setPendingDoctors] = useState([
    { id: "pd1", name: "Dr. Carlos Mendes", specialty: "Ortopedia", date: "Hoje" }
  ]);

  useEffect(() => {
    if (userRole !== "admin") {
      login("admin");
    }
  }, []);

  const handleProcessPayments = () => {
    setIsProcessing(true);
    toast.info("A iniciar processamento em lote para Mwangolé Bank...");
    
    setTimeout(() => {
      setWallets(wallets.map(w => ({
        ...w,
        balance: w.balance + w.pending,
        pending: 0
      })));
      setIsProcessing(false);
      toast.success("Todos os pagamentos pendentes processados e enviados para o banco.");
    }, 2500);
  };

  const handleApproveDoctor = (id: string) => {
    setPendingDoctors(pendingDoctors.filter(d => d.id !== id));
    toast.success("Médico aprovado e adicionado à plataforma.");
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-foreground">Painel Administrativo</h1>
        <p className="text-muted-foreground">Visão global da plataforma SalvaVidaX.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
        <Card className="border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span className="text-sm font-medium">Pacientes Ativos</span>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold">1,248</h3>
              <span className="text-xs text-green-500 flex items-center"><TrendingUp className="h-3 w-3 mr-1" /> +12%</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2 text-muted-foreground">
              <Stethoscope className="h-4 w-4" />
              <span className="text-sm font-medium">Médicos Aprovados</span>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold">45</h3>
              <span className="text-xs text-green-500 flex items-center"><TrendingUp className="h-3 w-3 mr-1" /> +2</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2 text-muted-foreground">
              <Video className="h-4 w-4" />
              <span className="text-sm font-medium">Consultas (Mês)</span>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold">892</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm bg-primary text-primary-foreground">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2 opacity-90">
              <Wallet className="h-4 w-4" />
              <span className="text-sm font-medium">Receita Bruta (Mês)</span>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold">2.6M</h3>
              <span className="text-sm font-medium opacity-80">Kz</span>
            </div>
            <p className="text-[10px] mt-2 opacity-80 italic">Taxas: Consultas 30% | Farmácia 10%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Financial Ops */}
        <Card className="md:col-span-2 border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="font-serif text-xl">Gestão de Pagamentos</CardTitle>
              <p className="text-sm text-muted-foreground">Folha salarial dos médicos parceiros.</p>
            </div>
            <Button 
              onClick={handleProcessPayments} 
              disabled={isProcessing || wallets.every(w => w.pending === 0)}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              {isProcessing ? "A processar lote..." : "Liberar Salários Semanais"}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="text-left font-medium p-4">Médico</th>
                    <th className="text-right font-medium p-4">Disponível</th>
                    <th className="text-right font-medium p-4">Pendente (Ciclo)</th>
                    <th className="text-right font-medium p-4">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {wallets.map(w => (
                    <tr key={w.id} className="hover:bg-muted/20 transition-colors">
                      <td className="p-4 font-medium">{w.doctorName}</td>
                      <td className="p-4 text-right">{w.balance.toLocaleString()} Kz</td>
                      <td className="p-4 text-right">
                        {w.pending > 0 ? (
                          <Badge variant="secondary" className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                            {w.pending.toLocaleString()} Kz
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">0 Kz</span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="sm" className="h-8">Detalhes</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Pending Approvals */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif text-xl flex items-center justify-between">
              Aprovações
              {pendingDoctors.length > 0 && (
                <Badge variant="destructive" className="rounded-full px-2">{pendingDoctors.length}</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingDoctors.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-3 opacity-20 text-green-500" />
                <p>Nenhum registo médico pendente.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingDoctors.map(doctor => (
                  <div key={doctor.id} className="p-4 rounded-xl border border-border bg-card">
                    <div className="flex items-center gap-3 mb-3">
                      <Avatar>
                        <AvatarFallback className="bg-primary/10 text-primary">{doctor.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-sm">{doctor.name}</p>
                        <p className="text-xs text-muted-foreground">{doctor.specialty}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => handleApproveDoctor(doctor.id)}>
                        Aprovar
                      </Button>
                      <Button size="sm" variant="outline" className="px-3">Ver Perfil</Button>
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