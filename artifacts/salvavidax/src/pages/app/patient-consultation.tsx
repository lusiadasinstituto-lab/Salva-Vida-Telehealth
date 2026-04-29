import { useEffect, useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useAuth } from "@/auth/AuthContext";
import {
  useGetConsultation,
  useListMessages,
  useSendMessage,
  useListPrescriptions,
  useCompleteConsultation,
  useCreateReview,
  useGetMe,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Video, Mic, MessageSquare, Download, FileText, CheckCircle2, Star } from "lucide-react";
import { toast } from "sonner";
import { downloadPrescriptionPdf } from "@/lib/pdf";
import { getSocket } from "@/lib/socket";

export default function AppPatientConsultation() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [tab, setTab] = useState("chat");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewSent, setReviewSent] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: consultation } = useGetConsultation(id);
  const { data: messages, queryKey: messagesKey } = useListMessages(id, { query: { refetchInterval: 2500 } as any });
  const { data: prescriptions } = useListPrescriptions({ userId: user?.id ?? "" }, { query: { enabled: !!user?.id } as any });
  const sendMessage = useSendMessage();
  const completeConsultation = useCompleteConsultation();
  const createReview = useCreateReview();
  useGetMe({ query: { enabled: false } as any }); // keep import

  const consultationPrescriptions = prescriptions?.filter((p) => p.consultationId === id) ?? [];

  useEffect(() => {
    if (!user) return;
    const s = getSocket(user.id);
    s.emit("consultation:join", { consultationId: id });
    const handler = () => qc.invalidateQueries({ queryKey: messagesKey });
    s.on("message:new", handler);
    s.on("consultation:update", handler);
    return () => {
      s.off("message:new", handler);
      s.off("consultation:update", handler);
      s.emit("consultation:leave", { consultationId: id });
    };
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

  if (!user || !consultation) return <div className="container mx-auto py-12 text-center text-muted-foreground">A carregar consulta...</div>;

  const send = () => {
    if (!text.trim()) return;
    sendMessage.mutate(
      { id, data: { senderId: user.id, senderRole: "patient", text } },
      {
        onSuccess: () => { setText(""); qc.invalidateQueries({ queryKey: messagesKey }); },
        onError: () => toast.error("Erro ao enviar."),
      },
    );
  };

  const finish = () => {
    completeConsultation.mutate(
      { id, data: {} },
      { onSuccess: () => { toast.success("Consulta concluída."); qc.invalidateQueries(); }, onError: () => toast.error("Erro.") },
    );
  };

  const submitReview = () => {
    if (!rating) { toast.error("Escolha uma classificação."); return; }
    createReview.mutate(
      { data: { doctorId: consultation.doctorId, patientId: user.id, consultationId: id, rating, comment } },
      { onSuccess: () => { toast.success("Avaliação enviada."); setReviewSent(true); }, onError: () => toast.error("Erro.") },
    );
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <Button variant="ghost" size="sm" onClick={() => setLocation("/app/paciente")}>← Voltar</Button>
          <h1 className="font-serif text-2xl font-bold mt-2">Consulta com {consultation.doctorName}</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            <Badge variant="outline">{consultation.specialty}</Badge>
            <Badge variant={consultation.status === "ongoing" ? "default" : "secondary"}>{consultation.status}</Badge>
          </div>
        </div>
        {consultation.status !== "completed" && (
          <Button onClick={finish} variant="secondary" disabled={completeConsultation.isPending}>Concluir consulta</Button>
        )}
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <Card className="border-border/60 shadow-sm overflow-hidden">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="rounded-none border-b w-full justify-start bg-muted/30">
              <TabsTrigger value="chat" className="gap-2"><MessageSquare className="h-4 w-4" /> Chat</TabsTrigger>
              <TabsTrigger value="video" className="gap-2"><Video className="h-4 w-4" /> Vídeo</TabsTrigger>
              <TabsTrigger value="voice" className="gap-2"><Mic className="h-4 w-4" /> Voz</TabsTrigger>
            </TabsList>

            <TabsContent value="chat" className="m-0">
              <div ref={scrollRef} className="h-[480px] overflow-y-auto p-4 space-y-3 bg-muted/20">
                {!messages?.length && <p className="text-sm text-muted-foreground text-center mt-8">Diga olá ao seu médico.</p>}
                {messages?.map((m) => {
                  const mine = m.senderId === user.id;
                  return (
                    <div key={m.id} className={`flex gap-2 ${mine ? "justify-end" : "justify-start"}`}>
                      {!mine && <Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{consultation.doctorName?.charAt(0)}</AvatarFallback></Avatar>}
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${mine ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-card border rounded-bl-sm"}`}>
                        {m.text}
                        <div className="text-[10px] opacity-60 mt-0.5">{new Date(m.createdAt).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-2 p-3 border-t bg-background">
                <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva uma mensagem..." onKeyDown={(e) => e.key === "Enter" && send()} disabled={consultation.status === "completed"} />
                <Button onClick={send} disabled={sendMessage.isPending || consultation.status === "completed"}><Send className="h-4 w-4" /></Button>
              </div>
            </TabsContent>

            <TabsContent value="video" className="m-0 p-4 bg-foreground">
              <div className="aspect-video bg-black rounded-xl overflow-hidden relative">
                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                <Badge className="absolute top-3 left-3 bg-black/60 text-white border-0">Você</Badge>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/70 bg-black/40 px-3 py-1 rounded-full">WebRTC peer em demonstração</div>
              </div>
            </TabsContent>

            <TabsContent value="voice" className="m-0 p-8 text-center bg-muted/20">
              <div className="bg-secondary/15 text-secondary h-32 w-32 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <Mic className="h-12 w-12" />
              </div>
              <p className="font-serif text-xl mt-6">Chamada de voz</p>
              <p className="text-sm text-muted-foreground mt-1">Conexão de áudio em demonstração.</p>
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

          <Card className="border-border/60 shadow-sm">
            <CardContent className="p-4">
              <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3 flex items-center gap-2"><FileText className="h-3 w-3" /> Receitas</div>
              {!consultationPrescriptions.length ? (
                <p className="text-sm text-muted-foreground">Sem receitas ainda.</p>
              ) : (
                <div className="space-y-2">
                  {consultationPrescriptions.map((p) => (
                    <div key={p.id} className="border rounded-lg p-3 text-sm">
                      <div className="font-semibold">{p.medication}</div>
                      <div className="text-xs text-muted-foreground">{p.dosage} — {p.instructions}</div>
                      <Button size="sm" variant="outline" className="mt-2 w-full gap-2" onClick={() => downloadPrescriptionPdf({ ...p, patientName: user.name })}>
                        <Download className="h-3 w-3" /> Receita PDF
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {consultation.status === "completed" && !reviewSent && (
            <Card className="border-secondary/40 bg-secondary/5 shadow-sm">
              <CardContent className="p-4 space-y-3">
                <div className="font-serif font-semibold flex items-center gap-2"><Star className="h-4 w-4 text-accent" /> Avalie esta consulta</div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setRating(n)}>
                      <Star className={`h-6 w-6 ${n <= rating ? "fill-accent text-accent" : "text-muted-foreground/40"}`} />
                    </button>
                  ))}
                </div>
                <Textarea placeholder="Deixe um comentário (opcional)" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} />
                <Button onClick={submitReview} className="w-full" disabled={createReview.isPending}>Enviar avaliação</Button>
              </CardContent>
            </Card>
          )}

          {reviewSent && (
            <div className="rounded-xl bg-secondary/15 text-secondary p-4 flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-5 w-5" /> Obrigado pela sua avaliação.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
