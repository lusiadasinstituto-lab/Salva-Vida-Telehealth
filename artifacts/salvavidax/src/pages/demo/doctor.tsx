import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useDemo } from "@/demo/DemoContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Users, Video, Wallet, ChevronRight, CheckCircle2, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function DemoDoctor() {
  const { userRole, login, consultations, setConsultations } = useDemo();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (userRole !== "doctor") {
      login("doctor");
      
      // Seed some pending consultations for demo if empty
      if (consultations.length === 0) {
        setConsultations([
          {
            id: `c_pending_1`,
            patientId: "p1",
            patientName: "João Silva",
            doctorId: "me",
            doctorName: "Dr. Demo",
            status: "pending",
            symptoms: "Dor de garganta e febre alta desde ontem.",
            createdAt: new Date().toISOString(),
            creditsCost: 3000
          }
        ]);
      }
    }
  }, []);

  const acceptConsultation = (id: string) => {
    setConsultations(consultations.map((c: any) => 
      c.id === id ? { ...c, status: "ongoing" } : c
    ));
    toast.success("Consulta aceite. A iniciar sala virtual...");
    setTimeout(() => {
      setLocation(`/demo/medico/consulta/${id}`);
    }, 1000);
  };

  const rejectConsultation = (id: string) => {
    setConsultations(consultations.map((c: any) => 
      c.id === id ? { ...c, status: "rejected" } : c
    ));
    toast.info("Consulta rejeitada.");
  };

  const pendingConsultations = consultations.filter((c: any) => c.status === "pending" || c.status === "ongoing");
  const pastConsultations = consultations.filter((c: any) => c.status === "completed");

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-foreground">Painel Médico</h1>
        <p className="text-muted-foreground">Resumo da sua atividade e consultas agendadas.</p>
      </div>

      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card className="border-none shadow-sm bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-primary/20 p-3 rounded-full">
                <Video className="h-6 w-6 text-primary" />
              </div>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">Hoje</Badge>
            </div>
            <h3 className="text-3xl font-bold text-foreground mb-1">{pastConsultations.length}</h3>
            <p className="text-sm text-muted-foreground font-medium">Consultas Realizadas</p>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm bg-secondary/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-secondary/20 p-3 rounded-full">
                <Users className="h-6 w-6 text-secondary" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-foreground mb-1">12</h3>
            <p className="text-sm text-muted-foreground font-medium">Pacientes Únicos</p>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm bg-accent/5 md:col-span-2">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="h-5 w-5 text-accent" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Ganhos da Semana</span>
              </div>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold text-foreground">42.000</h3>
                <span className="text-muted-foreground font-medium">Kz</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                <Activity className="h-3 w-3 text-green-500" /> 
                <span className="text-green-500 font-medium">+15%</span> vs semana anterior
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground mb-2">Pendente de processamento</p>
              <p className="font-bold text-lg">12.600 Kz</p>
              <Badge variant="secondary" className="mt-2 text-[10px]">Médico 70% / Plataforma 30%</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="border-none shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="font-serif text-xl flex items-center justify-between">
              <span>Sala de Espera</span>
              <Badge variant="destructive" className="rounded-full px-2 py-0.5">{pendingConsultations.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingConsultations.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <div className="bg-muted/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="h-8 w-8 opacity-40" />
                </div>
                <p>Não há pacientes na sala de espera no momento.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingConsultations.map((c: any) => (
                  <div key={c.id} className="p-4 border border-border rounded-xl bg-card hover:border-primary/30 transition-colors">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback className="bg-primary/10 text-primary">{c.patientName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{c.patientName}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" /> Aguarda há 2 min
                          </p>
                        </div>
                      </div>
                      <Badge variant={c.status === "ongoing" ? "default" : "secondary"}>
                        {c.status === "ongoing" ? "Em curso" : "Pendente"}
                      </Badge>
                    </div>
                    
                    <div className="bg-muted/30 p-3 rounded-lg mb-4 text-sm">
                      <span className="font-medium block mb-1">Sintomas relatados:</span>
                      <span className="text-muted-foreground">{c.symptoms || "Não especificado"}</span>
                    </div>
                    
                    {c.status === "pending" ? (
                      <div className="flex gap-2">
                        <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => acceptConsultation(c.id)}>
                          <CheckCircle2 className="h-4 w-4 mr-2" /> Aceitar Consulta
                        </Button>
                        <Button variant="outline" className="px-3" onClick={() => rejectConsultation(c.id)}>
                          <XCircle className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ) : (
                      <Button className="w-full" onClick={() => setLocation(`/demo/medico/consulta/${c.id}`)}>
                        Retornar à Sala
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-muted/5">
          <CardHeader>
            <CardTitle className="font-serif text-xl text-muted-foreground">Histórico Recente</CardTitle>
          </CardHeader>
          <CardContent>
            {pastConsultations.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhuma consulta concluída recentemente.</p>
            ) : (
              <div className="space-y-3">
                {pastConsultations.slice(0, 5).map((c: any) => (
                  <div key={c.id} className="flex items-center justify-between p-3 border-b border-border last:border-0">
                    <div>
                      <p className="font-medium text-sm">{c.patientName}</p>
                      <p className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="h-8 text-xs flex items-center">
                      Ver Notas <ChevronRight className="h-3 w-3 ml-1" />
                    </Button>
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