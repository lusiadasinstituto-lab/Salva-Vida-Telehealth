import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useDemo } from "@/demo/DemoContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Activity, Stethoscope, Video, Pill, Calendar, Clock, Star, BrainCircuit, HeartPulse, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function DemoPatient() {
  const { userRole, login, doctors, credits, setCredits, consultations, setConsultations } = useDemo();
  const [, setLocation] = useLocation();
  const [symptom, setSymptom] = useState("");
  const [triageResult, setTriageResult] = useState<any>(null);
  const [isTriaging, setIsTriaging] = useState(false);

  useEffect(() => {
    if (userRole !== "patient") {
      login("patient");
    }
  }, []);

  const handleTriage = () => {
    if (!symptom) {
      toast.error("Por favor, descreva o que está a sentir.");
      return;
    }
    
    setIsTriaging(true);
    setTimeout(() => {
      setIsTriaging(false);
      setTriageResult({
        specialty: symptom.toLowerCase().includes("cabeça") || symptom.toLowerCase().includes("febre") ? "Clínica Geral" : "Especialista",
        advice: "Recomendamos uma consulta para avaliar os sintomas.",
        doctors: doctors.slice(0, 3)
      });
      toast.success("Triagem concluída com sucesso.");
    }, 1500);
  };

  const requestConsultation = (doctorId: string, doctorName: string, isSpecialist: boolean) => {
    const cost = isSpecialist ? 6000 : 3000;
    if (credits < cost) {
      toast.error("Créditos insuficientes. Por favor, recarregue a sua conta.");
      return;
    }
    
    const newConsultation = {
      id: `c${Date.now()}`,
      patientId: "me",
      patientName: "Paciente Demo",
      doctorId,
      doctorName,
      status: "pending",
      symptoms: symptom,
      createdAt: new Date().toISOString(),
      creditsCost: cost
    };
    
    setConsultations([newConsultation, ...consultations]);
    setCredits(credits - cost);
    toast.success("Pedido de consulta enviado! A aguardar o médico...");
    
    // Simulate doctor accepting
    setTimeout(() => {
      setConsultations((prev: any[]) => prev.map(c => 
        c.id === newConsultation.id ? { ...c, status: "ongoing" } : c
      ));
      toast.success(`O ${doctorName} aceitou a sua consulta!`);
      setLocation(`/demo/paciente/consulta/${newConsultation.id}`);
    }, 3000);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Bom dia, Paciente</h1>
          <p className="text-muted-foreground">Aqui está o resumo da sua saúde hoje.</p>
        </div>
        <div className="flex items-center gap-4 bg-card px-4 py-2 rounded-xl border border-border shadow-sm">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Saldo Atual</span>
            <span className="font-bold text-lg text-primary">{credits.toLocaleString()} Kz</span>
          </div>
          <div className="w-px h-8 bg-border"></div>
          <Button variant="outline" size="sm" className="font-semibold text-xs h-8">Recarregar</Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {/* Triage Section */}
          <Card className="border-none shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-primary to-accent p-6 text-primary-foreground">
              <h2 className="text-2xl font-serif font-bold mb-2 flex items-center gap-2">
                <BrainCircuit className="h-6 w-6" /> IA de Triagem
              </h2>
              <p className="opacity-90">Descreva o que sente e nós encaminhamo-lo para o médico certo.</p>
            </div>
            <CardContent className="p-6">
              <div className="flex gap-4">
                <Input 
                  placeholder="Ex: Tenho dor de cabeça forte e febre desde ontem..." 
                  value={symptom}
                  onChange={(e) => setSymptom(e.target.value)}
                  className="flex-1 bg-muted/50"
                  onKeyDown={(e) => e.key === 'Enter' && handleTriage()}
                />
                <Button onClick={handleTriage} disabled={isTriaging} className="w-32">
                  {isTriaging ? "A analisar..." : "Analisar"}
                </Button>
              </div>

              {triageResult && (
                <div className="mt-6 p-4 rounded-xl bg-muted/30 border border-border animate-in fade-in slide-in-from-bottom-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge variant="secondary" className="bg-secondary/20 text-secondary hover:bg-secondary/30">
                      Especialidade sugerida: {triageResult.specialty}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{triageResult.advice}</span>
                  </div>
                  
                  <h3 className="font-medium mb-3">Médicos Disponíveis Agora:</h3>
                  <div className="grid gap-3">
                    {triageResult.doctors.map((doctor: any) => (
                      <div key={doctor.id} className="flex items-center justify-between p-3 bg-background rounded-lg border border-border hover:border-primary/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={doctor.photoUrl} />
                            <AvatarFallback>{doctor.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-sm">{doctor.name}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="flex items-center"><Star className="h-3 w-3 text-accent fill-accent mr-1" /> {doctor.rating}</span>
                              <span>•</span>
                              <span className="flex items-center text-green-600"><div className="w-1.5 h-1.5 rounded-full bg-green-600 mr-1.5"></div>Online</span>
                            </div>
                          </div>
                        </div>
                        <Button size="sm" onClick={() => requestConsultation(doctor.id, doctor.name, triageResult.specialty !== "Clínica Geral")}>
                          Consultar ({triageResult.specialty === "Clínica Geral" ? "3000" : "6000"} Kz)
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Consultations */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif text-xl flex items-center gap-2">
                <Video className="h-5 w-5 text-primary" /> Consultas Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {consultations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>Ainda não tem histórico de consultas.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {consultations.map((c: any) => (
                    <div key={c.id} className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/10">
                      <div className="flex items-center gap-4">
                        <div className="bg-primary/10 p-2 rounded-full text-primary">
                          <Stethoscope className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">{c.doctorName}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(c.createdAt).toLocaleDateString()} • {c.status === "pending" ? "Aguardando médico..." : c.status === "ongoing" ? "Em progresso" : "Concluída"}
                          </p>
                        </div>
                      </div>
                      {c.status === "ongoing" && (
                        <Button size="sm" variant="default" onClick={() => setLocation(`/demo/paciente/consulta/${c.id}`)}>
                          Entrar na Sala
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          {/* Quick Actions */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Button variant="outline" className="w-full justify-start h-12" onClick={() => setLocation("/demo/paciente/farmacia")}>
                <Pill className="h-5 w-5 mr-3 text-secondary" /> Comprar Medicamentos
              </Button>
              <Button variant="outline" className="w-full justify-start h-12">
                <HeartPulse className="h-5 w-5 mr-3 text-destructive" /> Registar Sinais Vitais
              </Button>
            </CardContent>
          </Card>

          {/* Vitals Summary */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Últimos Sinais Vitais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pressão Arterial</span>
                  <span className="font-medium">120/80 mmHg</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Frequência Cardíaca</span>
                  <span className="font-medium">72 bpm</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Peso</span>
                  <span className="font-medium">75 kg</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}