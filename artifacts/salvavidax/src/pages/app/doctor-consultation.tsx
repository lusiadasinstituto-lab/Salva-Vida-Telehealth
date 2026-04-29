import { useEffect, useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useAuth } from "@/auth/AuthContext";
import {
  useGetConsultation,
  useListMessages,
  useSendMessage,
  useListPrescriptions,
  useCreatePrescription,
  useCompleteConsultation,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Video, Mic, MessageSquare, FileText, CheckCircle2, Pill } from "lucide-react";
import { toast } from "sonner";
import { downloadPrescriptionPdf } from "@/lib/pdf";
import { getSocket } from "@/lib/socket";

export default function AppDoctorConsultation() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [tab, setTab] = useState("chat");
  const [med, setMed] = useState("");
  const [dosage, setDosage] = useState("");
  const [instructions, setInstructions] = useState("");
  const [notes, setNotes] = useState("");
  const [referral, setReferral] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: consultation } = useGetConsultation(id);
  const { data: messages, queryKey: messagesKey } = useListMessages(id, { query: { refetchInterval: 2500 } as any });
  const { data: prescriptions } = useListPrescriptions({ userId: consultation?.patientId ?? "" }, { query: { enabled: !!consultation?.patientId } as any });
  const sendMessage = useSendMessage();
  const createPrescription = useCreatePrescription();
  const completeConsultation = useCompleteConsultation();

  const consultationPrescriptions = prescriptions?.filter((p) => p.consultationId === id) ?? [];

  useEffect(() => {
    if (!user) return;
    const s = getSocket(user.id);
    s.emit("consultation:join", { consultationId: id });
    const handler = () => qc.invalidateQueries({ queryKey: messagesKey });
    s.on("message:new", handler);
    return () => { s.off("message:new", handler); s.emit("consultation:leave", { consultationId: id }); };
  }, [user, id, qc, messagesKey]);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }); }, [messages]);

  useEffect(() => {
    if (tab !== "video") return;
    let stream: MediaStream | null = null;
    navigator.mediaDevices?.getUserMedia({ video: true, audio: true })
      .then((s) => { stream = s; if (videoRef.current) videoRef.current.srcObject = s; })
      .catch(() => toast.error("Sem permissão de câmara/microfone."));
    return () => { stream?.getTracks().forEach((t) => t.stop()); };
  }, [tab]);

  if (!user || !consultation) return <div className="container mx-auto py-12 text-center text-muted-foreground">A carregar...</div>;

  const send = () => {
    if (!text.trim()) return;
    sendMessage.mutate(
      { id, data: { senderId: user.id, senderRole: "doctor", text } },
      { onSuccess: () => { setText(""); qc.invalidateQueries({ queryKey: messagesKey }); }, onError: () => toast.error("Erro.") },
    );
  };

  const issuePrescription = () => {
    if (!med || !dosage || !instructions) { toast.error("Preencha todos os campos."); return; }
    createPrescription.mutate(
      { data: { consultationId: id, medication: med, dosage, instructions, signature: user.name } },
      {
        onSuccess: (p) => {
          toast.success("Receita emitida.");
          downloadPrescriptionPdf({ ...p, patientName: consultation.patientName, doctorName: user.name });
          setMed(""); setDosage(""); setInstructions("");
          qc.invalidateQueries();
        },
        onError: () => toast.error("Erro ao emitir."),
      },
    );
  };

  const finish = () => {
    completeConsultation.mutate(
      { id, data: { notes, referral } },
      { onSuccess: () => { toast.success("Consulta concluída e ganhos creditados."); setLocation("/app/medico"); }, onError: () => toast.error("Erro.") },
    );
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <Button variant="ghost" size="sm" onClick={() => setLocation("/app/medico")}>← Voltar</Button>
          <h1 className="font-serif text-2xl font-bold mt-2">Paciente: {consultation.patientName}</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            <Badge variant="outline">{consultation.specialty}</Badge>
            <Badge variant={consultation.status === "ongoing" ? "default" : "secondary"}>{consultation.status}</Badge>
          </div>
        </div>
        {consultation.status !== "completed" && (
          <Button onClick={finish} variant="default" disabled={completeConsultation.isPending} className="gap-2">
            <CheckCircle2 className="h-4 w-4" /> Concluir consulta
          </Button>
        )}
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <Card className="border-border/60 shadow-sm overflow-hidden">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="rounded-none border-b w-full justify-start bg-muted/30">
              <TabsTrigger value="chat" className="gap-2"><MessageSquare className="h-4 w-4" /> Chat</TabsTrigger>
              <TabsTrigger value="video" className="gap-2"><Video className="h-4 w-4" /> Vídeo</TabsTrigger>
              <TabsTrigger value="voice" className="gap-2"><Mic className="h-4 w-4" /> Voz</TabsTrigger>
            </TabsList>
            <TabsContent value="chat" className="m-0">
              <div ref={scrollRef} className="h-[480px] overflow-y-auto p-4 space-y-3 bg-muted/20">
                {!messages?.length && <p className="text-sm text-muted-foreground text-center mt-8">Aguardando mensagens.</p>}
                {messages?.map((m) => {
                  const mine = m.senderId === user.id;
                  return (
                    <div key={m.id} className={`flex gap-2 ${mine ? "justify-end" : "justify-start"}`}>
                      {!mine && <Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{consultation.patientName?.charAt(0)}</AvatarFallback></Avatar>}
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${mine ? "bg-secondary text-secondary-foreground rounded-br-sm" : "bg-card border rounded-bl-sm"}`}>
                        {m.text}
                        <div className="text-[10px] opacity-60 mt-0.5">{new Date(m.createdAt).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-2 p-3 border-t bg-background">
                <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Mensagem ao paciente..." onKeyDown={(e) => e.key === "Enter" && send()} disabled={consultation.status === "completed"} />
                <Button onClick={send} disabled={sendMessage.isPending || consultation.status === "completed"}><Send className="h-4 w-4" /></Button>
              </div>
            </TabsContent>
            <TabsContent value="video" className="m-0 p-4 bg-foreground">
              <div className="aspect-video bg-black rounded-xl overflow-hidden relative">
                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                <Badge className="absolute top-3 left-3 bg-black/60 text-white border-0">Você</Badge>
              </div>
            </TabsContent>
            <TabsContent value="voice" className="m-0 p-8 text-center bg-muted/20">
              <div className="bg-secondary/15 text-secondary h-32 w-32 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <Mic className="h-12 w-12" />
              </div>
              <p className="font-serif text-xl mt-6">Chamada de voz em curso</p>
            </TabsContent>
          </Tabs>
        </Card>

        <div className="space-y-4">
          <Card className="border-border/60 shadow-sm">
            <CardContent className="p-4">
              <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-2">Sintomas iniciais</div>
              <p className="text-sm">{consultation.symptoms || "—"}</p>
            </CardContent>
          </Card>

          {consultation.status !== "completed" && (
            <Card className="border-border/60 shadow-sm">
              <CardContent className="p-4 space-y-3">
                <div className="font-serif font-semibold flex items-center gap-2"><Pill className="h-4 w-4 text-primary" /> Emitir receita</div>
                <Input placeholder="Medicamento" value={med} onChange={(e) => setMed(e.target.value)} />
                <Input placeholder="Dosagem (ex: 500mg, 2x/dia)" value={dosage} onChange={(e) => setDosage(e.target.value)} />
                <Textarea placeholder="Instruções" value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={3} />
                <Button onClick={issuePrescription} className="w-full" disabled={createPrescription.isPending}>Emitir e descarregar PDF</Button>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/60 shadow-sm">
            <CardContent className="p-4">
              <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3 flex items-center gap-2"><FileText className="h-3 w-3" /> Receitas desta consulta</div>
              {!consultationPrescriptions.length ? (
                <p className="text-sm text-muted-foreground">Nenhuma ainda.</p>
              ) : consultationPrescriptions.map((p) => (
                <div key={p.id} className="border rounded-lg p-2 text-xs">
                  <div className="font-semibold">{p.medication}</div>
                  <div className="text-muted-foreground">{p.dosage}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          {consultation.status !== "completed" && (
            <Card className="border-border/60 shadow-sm">
              <CardContent className="p-4 space-y-3">
                <Label className="text-xs">Notas clínicas (privadas)</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Observações..." />
                <Label className="text-xs">Reencaminhar para</Label>
                <Input value={referral} onChange={(e) => setReferral(e.target.value)} placeholder="Ex: Cardiologista" />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
