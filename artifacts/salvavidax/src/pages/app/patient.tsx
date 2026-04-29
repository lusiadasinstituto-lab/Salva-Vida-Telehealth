import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/auth/AuthContext";
import {
  useGetCredits,
  useListDoctors,
  useAiTriage,
  useListConsultations,
  useListVitals,
  useCreateConsultation,
  type Doctor,
  type TriageResponse,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BrainCircuit, Stethoscope, Star, Calendar, ArrowRight, Pill, HeartPulse, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const DURATIONS = [
  { value: "horas", label: "Há horas" },
  { value: "dias", label: "Há dias" },
  { value: "semanas", label: "Há semanas" },
  { value: "meses", label: "Há meses" },
];

export default function AppPatient() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [symptom, setSymptom] = useState("");
  const [intensity, setIntensity] = useState<number[]>([5]);
  const [duration, setDuration] = useState("dias");
  const [triage, setTriage] = useState<TriageResponse | null>(null);
  const [scheduling, setScheduling] = useState<Doctor | null>(null);
  const [slot, setSlot] = useState("13h");

  const { data: credits } = useGetCredits(user?.id ?? "", { query: { enabled: !!user?.id } as any });
  const { data: doctors } = useListDoctors();
  const { data: consultations, refetch: refetchConsultations } = useListConsultations(
    { userId: user?.id ?? "" },
    { query: { enabled: !!user?.id } as any },
  );
  const { data: vitals } = useListVitals({ userId: user?.id ?? "" }, { query: { enabled: !!user?.id } as any });

  const triageMutation = useAiTriage();
  const createConsultation = useCreateConsultation();

  if (!user) return null;

  const submitTriage = () => {
    if (!symptom.trim()) {
      toast.error("Descreva o que está a sentir.");
      return;
    }
    triageMutation.mutate(
      { data: { symptom, intensity: String(intensity[0]), duration } },
      {
        onSuccess: (res) => {
          setTriage(res);
          toast.success("Triagem concluída.");
        },
        onError: () => toast.error("Não foi possível concluir a triagem."),
      },
    );
  };

  const startConsultation = (doctor: Doctor, specialty: string) => {
    if (!doctor.isOnline) {
      setScheduling(doctor);
      return;
    }
    createConsultation.mutate(
      { data: { patientId: user.id, doctorId: doctor.id, symptoms: symptom, specialty } },
      {
        onSuccess: (c) => {
          toast.success(`Consulta iniciada com ${doctor.name}.`);
          refetchConsultations();
          setLocation(`/app/paciente/consulta/${c.id}`);
        },
        onError: (e: any) => toast.error(e?.message ?? "Erro ao criar consulta."),
      },
    );
  };

  const confirmSchedule = () => {
    if (!scheduling) return;
    createConsultation.mutate(
      { data: { patientId: user.id, doctorId: scheduling.id, symptoms: `${symptom} (Agendado para ${slot})`, specialty: scheduling.specialty } },
      {
        onSuccess: () => {
          toast.success(`Consulta agendada com ${scheduling.name} para hoje às ${slot}.`);
          setScheduling(null);
          refetchConsultations();
        },
        onError: (e: any) => toast.error(e?.message ?? "Erro ao agendar."),
      },
    );
  };

  const reset = () => {
    setStep(1);
    setSymptom("");
    setIntensity([5]);
    setDuration("dias");
    setTriage(null);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-primary font-semibold">Painel do paciente</span>
          <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight mt-1">Olá, {user.name.split(" ")[0]}</h1>
          <p className="text-muted-foreground mt-1">Aqui está o que se passa com a sua saúde hoje.</p>
        </div>
        <Card className="border-border/60 shadow-sm">
          <CardContent className="flex items-center gap-4 py-3 px-4">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Créditos disponíveis</div>
              <div className="font-serif text-2xl font-bold text-primary">{credits?.credits ?? 0}</div>
              <div className="text-xs text-muted-foreground">Plano: {credits?.plan ?? "—"}</div>
            </div>
            <Link href="/app/paciente/perfil">
              <Button size="sm" variant="outline">Recarregar</Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
        {/* Triagem */}
        <Card className="overflow-hidden border-border/60 shadow-sm">
          <div className="bg-gradient-to-br from-primary via-primary to-accent text-primary-foreground p-6 md:p-8">
            <div className="flex items-center gap-3">
              <div className="bg-white/15 p-2 rounded-xl"><BrainCircuit className="h-6 w-6" /></div>
              <div>
                <div className="text-xs uppercase tracking-widest opacity-80">Triagem inteligente</div>
                <h2 className="font-serif text-2xl font-semibold">O que está a acontecer contigo hoje?</h2>
              </div>
            </div>
          </div>
          <CardContent className="p-6 md:p-8">
            {!triage ? (
              <div className="space-y-6">
                {/* Steps */}
                <div className="flex items-center gap-2 text-xs">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className={`flex-1 h-1.5 rounded-full ${step >= (n as 1 | 2 | 3) ? "bg-primary" : "bg-muted"}`} />
                  ))}
                </div>

                {step === 1 && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <label className="text-sm font-semibold">1. Descreva o que sente</label>
                    <Textarea placeholder="Ex: Tenho dor de cabeça forte com febre e enjoo desde ontem à noite..." rows={4} value={symptom} onChange={(e) => setSymptom(e.target.value)} />
                    <div className="flex justify-end">
                      <Button onClick={() => symptom.trim() ? setStep(2) : toast.error("Descreva primeiro o que sente.")} className="gap-2">Próximo <ArrowRight className="h-4 w-4" /></Button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <label className="text-sm font-semibold">2. Qual a intensidade? <span className="font-normal text-muted-foreground">({intensity[0]}/10)</span></label>
                    <Slider min={1} max={10} step={1} value={intensity} onValueChange={setIntensity} />
                    <div className="flex justify-between text-xs text-muted-foreground"><span>Ligeiro</span><span>Moderado</span><span>Insuportável</span></div>
                    <div className="flex justify-between gap-2 pt-4">
                      <Button variant="ghost" onClick={() => setStep(1)}>Voltar</Button>
                      <Button onClick={() => setStep(3)} className="gap-2">Próximo <ArrowRight className="h-4 w-4" /></Button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <label className="text-sm font-semibold">3. Há quanto tempo sente isto?</label>
                    <Select value={duration} onValueChange={setDuration}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {DURATIONS.map((d) => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <div className="flex justify-between gap-2 pt-4">
                      <Button variant="ghost" onClick={() => setStep(2)}>Voltar</Button>
                      <Button onClick={submitTriage} disabled={triageMutation.isPending} className="gap-2">
                        {triageMutation.isPending ? "A analisar..." : <>Encontrar médico <ArrowRight className="h-4 w-4" /></>}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Especialidade sugerida</div>
                    <div className="font-serif text-2xl font-bold mt-1">{triage.specialty}</div>
                    <p className="text-sm text-muted-foreground mt-1">{triage.advice}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={reset}>Nova triagem</Button>
                </div>

                <div>
                  <div className="text-xs uppercase tracking-widest text-secondary font-semibold mb-3">Recomendação principal</div>
                  <DoctorCard doctor={triage.primary} primary onSelect={() => startConsultation(triage.primary, triage.specialty)} />
                </div>

                {triage.alternatives?.length > 0 && (
                  <div>
                    <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">Alternativas</div>
                    <div className="grid gap-3">
                      {triage.alternatives.map((d) => (
                        <DoctorCard key={d.id} doctor={d} onSelect={() => startConsultation(d, triage.specialty)} />
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3"><CardTitle className="font-serif flex items-center gap-2"><Stethoscope className="h-5 w-5 text-primary" /> Médicos online</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {!doctors ? <Skeleton className="h-24" /> : doctors.filter((d) => d.isOnline).slice(0, 4).map((d) => (
                <button key={d.id} onClick={() => startConsultation(d, d.specialty)} className="w-full text-left flex items-center gap-3 p-2 rounded-lg hover:bg-muted/60 transition">
                  <Avatar className="h-9 w-9"><AvatarImage src={d.photoUrl} /><AvatarFallback>{d.name.charAt(0)}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{d.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{d.specialty}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3"><CardTitle className="font-serif flex items-center gap-2"><HeartPulse className="h-5 w-5 text-secondary" /> Sinais vitais</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {!vitals?.length ? (
                <p className="text-muted-foreground text-sm">Sem registos. Adicione no seu perfil.</p>
              ) : (
                vitals.slice(-4).reverse().map((v) => (
                  <div key={v.id} className="flex items-center justify-between border-b last:border-0 py-1.5">
                    <span className="text-muted-foreground capitalize">{v.type.replace("_", " ")}</span>
                    <span className="font-semibold">{v.value}{v.valueExtra ? `/${v.valueExtra}` : ""} {v.unit}</span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Link href="/app/paciente/farmacia">
            <Card className="border-border/60 shadow-sm hover:border-accent/60 transition cursor-pointer">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="bg-accent/15 text-accent p-2 rounded-lg"><Pill className="h-5 w-5" /></div>
                <div className="flex-1">
                  <div className="font-semibold">Farmácia</div>
                  <div className="text-xs text-muted-foreground">Comprar medicamentos com entrega</div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      {/* Consultations history */}
      <Card className="border-border/60 shadow-sm mt-8">
        <CardHeader><CardTitle className="font-serif flex items-center gap-2"><Calendar className="h-5 w-5 text-primary" /> As minhas consultas</CardTitle></CardHeader>
        <CardContent>
          {!consultations?.length ? (
            <div className="text-center py-10 text-muted-foreground">
              <Calendar className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>Ainda não tem consultas. Faça a triagem acima para começar.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {consultations.map((c) => (
                <Link key={c.id} href={`/app/paciente/consulta/${c.id}`}>
                  <div className="flex items-center justify-between p-4 rounded-xl border bg-card hover:border-primary/50 hover:shadow-sm transition cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 text-primary p-2 rounded-lg"><Stethoscope className="h-5 w-5" /></div>
                      <div>
                        <div className="font-semibold">{c.doctorName ?? "Médico"}</div>
                        <div className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleString("pt-PT")} • {c.specialty ?? "—"}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={c.status === "ongoing" ? "default" : c.status === "completed" ? "secondary" : "outline"}>{statusLabel(c.status)}</Badge>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!scheduling} onOpenChange={(o) => !o && setScheduling(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agendar com {scheduling?.name}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Este médico não está online agora. Escolha um horário fixo de hoje:</p>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {["13h", "14h", "15h", "16h", "17h", "18h"].map((s) => (
              <Button key={s} variant={slot === s ? "default" : "outline"} size="sm" onClick={() => setSlot(s)}>{s}</Button>
            ))}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setScheduling(null)}>Cancelar</Button>
            <Button onClick={confirmSchedule} disabled={createConsultation.isPending}>Confirmar agendamento</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DoctorCard({ doctor, onSelect, primary }: { doctor: Doctor; onSelect: () => void; primary?: boolean }) {
  return (
    <div className={`flex items-center gap-4 p-4 rounded-xl border bg-card transition ${primary ? "border-secondary/40 bg-secondary/5" : "hover:border-primary/40"}`}>
      <Avatar className="h-12 w-12"><AvatarImage src={doctor.photoUrl} /><AvatarFallback>{doctor.name.charAt(0)}</AvatarFallback></Avatar>
      <div className="flex-1 min-w-0">
        <div className="font-semibold">{doctor.name}</div>
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <span>{doctor.specialty}</span><span>•</span>
          <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-accent text-accent" />{doctor.rating?.toFixed(1) ?? "—"}</span>
          <span>•</span>
          <span className={`flex items-center gap-1 ${doctor.isOnline ? "text-green-600" : "text-muted-foreground"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${doctor.isOnline ? "bg-green-600" : "bg-muted-foreground/50"}`} />
            {doctor.isOnline ? "Online" : "Offline"}
          </span>
        </div>
      </div>
      <Button onClick={onSelect} variant={primary ? "default" : "outline"} size="sm">
        {doctor.isOnline ? "Consultar agora" : "Agendar"}
      </Button>
    </div>
  );
}

function statusLabel(s: string) {
  switch (s) {
    case "pending": return "Pendente";
    case "accepted": return "Aceite";
    case "ongoing": return "Em curso";
    case "completed": return "Concluída";
    case "scheduled": return "Agendada";
    case "rejected": return "Rejeitada";
    case "cancelled": return "Cancelada";
    default: return s;
  }
}
