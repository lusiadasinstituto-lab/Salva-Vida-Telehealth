import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { useDemo } from "@/demo/DemoContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Video, Mic, MessageSquare, Download, Clock } from "lucide-react";
import { downloadPrescriptionPdf } from "@/lib/pdf";
import { toast } from "sonner";

export default function DemoPatientConsultation() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { consultations, setConsultations, messages, setMessages, prescriptions } = useDemo();
  const [text, setText] = useState("");
  const [activeTab, setActiveTab] = useState("chat");
  
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const consultation = consultations.find((c: any) => c.id === params.id);
  const consultationMessages = messages.filter((m: any) => m.consultationId === params.id);
  const consultationPrescription = prescriptions.find((p: any) => p.consultationId === params.id);

  useEffect(() => {
    if (!consultation) {
      toast.error("Consulta não encontrada");
      setLocation("/demo/paciente");
    }
  }, [consultation]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [consultationMessages]);

  if (!consultation) return null;

  const sendMessage = (msgText: string = text) => {
    if (!msgText.trim()) return;
    
    const newMsg = {
      id: `m${Date.now()}`,
      consultationId: consultation.id,
      senderId: "me",
      senderRole: "patient",
      text: msgText,
      createdAt: new Date().toISOString()
    };
    
    setMessages((prev: any) => [...prev, newMsg]);
    setText("");
    
    // Simulate doctor reply
    setTimeout(() => {
      setMessages((prev: any) => [...prev, {
        id: `m${Date.now() + 1}`,
        consultationId: consultation.id,
        senderId: consultation.doctorId,
        senderRole: "doctor",
        text: getDoctorReply(msgText),
        createdAt: new Date().toISOString()
      }]);
    }, 1500);
  };

  const getDoctorReply = (msg: string) => {
    const lower = msg.toLowerCase();
    if (lower.includes("dor") || lower.includes("dói")) return "Pode me descrever com mais detalhes quando começou essa dor e a sua intensidade de 1 a 10?";
    if (lower.includes("febre")) return "Qual foi a temperatura máxima que mediu? Tem tomado algum medicamento para baixar a febre?";
    if (lower.includes("obrigado")) return "De nada! Estou aqui para ajudar. Vou preparar a sua receita.";
    return "Compreendo. Por favor, continue a descrever o que está a sentir para que eu possa avaliar melhor.";
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl h-[calc(100vh-140px)] flex flex-col">
      <div className="flex items-center justify-between mb-6 bg-card p-4 rounded-2xl border border-border shadow-sm">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12 border-2 border-primary/20">
            <AvatarFallback className="bg-primary/10 text-primary">{consultation.doctorName?.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold text-lg">{consultation.doctorName}</h2>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center text-green-600"><div className="w-1.5 h-1.5 rounded-full bg-green-600 mr-1.5"></div>Consulta Ativa</span>
              <span>•</span>
              <span><Clock className="h-3 w-3 inline mr-1" /> Iniciada há 2 min</span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2">
          {consultationPrescription && (
            <Button variant="outline" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground" onClick={() => downloadPrescriptionPdf(consultationPrescription)}>
              <Download className="h-4 w-4 mr-2" /> Descarregar Receita
            </Button>
          )}
          <Button variant="destructive" onClick={() => {
            setConsultations(consultations.map((c: any) => c.id === consultation.id ? { ...c, status: "completed" } : c));
            toast.success("Consulta finalizada");
            setLocation("/demo/paciente");
          }}>
            Terminar Consulta
          </Button>
        </div>
      </div>

      <Card className="flex-1 border-none shadow-md overflow-hidden flex flex-col">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
          <div className="bg-muted/30 border-b border-border px-4 py-2">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="chat"><MessageSquare className="h-4 w-4 mr-2" /> Chat</TabsTrigger>
              <TabsTrigger value="video"><Video className="h-4 w-4 mr-2" /> Vídeo</TabsTrigger>
              <TabsTrigger value="voice"><Mic className="h-4 w-4 mr-2" /> Voz</TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="chat" className="flex-1 flex flex-col m-0 p-0">
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              <div className="space-y-4">
                <div className="text-center my-4">
                  <span className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">Consulta iniciada</span>
                </div>
                
                {consultationMessages.length === 0 && (
                  <div className="text-center py-10 opacity-50">
                    <MessageSquare className="h-12 w-12 mx-auto mb-3" />
                    <p>Envie uma mensagem para iniciar a conversa.</p>
                  </div>
                )}
                
                {consultationMessages.map((msg: any) => {
                  const isMe = msg.senderId === "me";
                  return (
                    <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-4`}>
                      <div className="flex items-end gap-2 max-w-[80%]">
                        {!isMe && (
                          <Avatar className="h-8 w-8 mb-1">
                            <AvatarFallback className="text-xs">{consultation.doctorName?.charAt(0)}</AvatarFallback>
                          </Avatar>
                        )}
                        <div className={`px-4 py-3 rounded-2xl ${isMe ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-muted rounded-bl-sm'}`}>
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground mt-1 mx-10">
                        {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
            
            <div className="p-4 border-t border-border bg-background">
              <div className="flex gap-2 mb-3 overflow-x-auto pb-2 scrollbar-hide">
                <Button variant="outline" size="sm" className="whitespace-nowrap rounded-full h-8 text-xs" onClick={() => sendMessage("Estou com dores fortes.")}>Estou com dores fortes.</Button>
                <Button variant="outline" size="sm" className="whitespace-nowrap rounded-full h-8 text-xs" onClick={() => sendMessage("Já me sinto um pouco melhor.")}>Já me sinto melhor.</Button>
                <Button variant="outline" size="sm" className="whitespace-nowrap rounded-full h-8 text-xs" onClick={() => sendMessage("Quais são as opções de tratamento?")}>Quais são as opções?</Button>
                <Button variant="outline" size="sm" className="whitespace-nowrap rounded-full h-8 text-xs" onClick={() => sendMessage("Obrigado doutor.")}>Obrigado.</Button>
              </div>
              <div className="flex items-center gap-2">
                <Input 
                  placeholder="Escreva a sua mensagem..." 
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  className="flex-1 rounded-full bg-muted/50 border-none focus-visible:ring-1 focus-visible:ring-primary"
                />
                <Button onClick={() => sendMessage()} size="icon" className="rounded-full h-10 w-10 shrink-0">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="video" className="flex-1 m-0 p-4 flex items-center justify-center bg-zinc-950">
            <div className="relative w-full max-w-3xl aspect-video bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl">
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Avatar className="h-24 w-24 mb-4 opacity-50">
                  <AvatarFallback className="text-2xl bg-zinc-800 text-zinc-400">{consultation.doctorName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <p className="text-zinc-400 font-medium">{consultation.doctorName}</p>
                <p className="text-zinc-500 text-sm mt-2 max-w-xs text-center">Isto é uma demonstração demo. O médico encontra-se offline e a stream de vídeo não está conectada.</p>
              </div>
              
              {/* Self view placeholder */}
              <div className="absolute bottom-4 right-4 w-32 aspect-video bg-zinc-800 rounded-lg border border-zinc-700 flex items-center justify-center overflow-hidden">
                <Video className="h-6 w-6 text-zinc-600" />
                <span className="absolute bottom-1 left-2 text-[8px] text-zinc-400">Você</span>
              </div>
              
              {/* Controls */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
                <Button variant="secondary" size="icon" className="rounded-full h-12 w-12 bg-zinc-800 text-white hover:bg-zinc-700 border-none">
                  <Mic className="h-5 w-5" />
                </Button>
                <Button variant="secondary" size="icon" className="rounded-full h-12 w-12 bg-zinc-800 text-white hover:bg-zinc-700 border-none">
                  <Video className="h-5 w-5" />
                </Button>
                <Button variant="destructive" size="icon" className="rounded-full h-12 w-12" onClick={() => setActiveTab("chat")}>
                  <MessageSquare className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="voice" className="flex-1 m-0 p-4 flex items-center justify-center bg-zinc-950">
             <div className="text-center">
                <div className="w-32 h-32 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
                  <Avatar className="h-24 w-24">
                    <AvatarFallback className="text-2xl bg-primary text-primary-foreground">{consultation.doctorName?.charAt(0)}</AvatarFallback>
                  </Avatar>
                </div>
                <h3 className="text-white text-xl font-medium mb-2">{consultation.doctorName}</h3>
                <p className="text-zinc-400">Chamada de voz em curso (Demo)</p>
                <div className="mt-12 flex justify-center gap-4">
                  <Button variant="secondary" size="icon" className="rounded-full h-14 w-14 bg-zinc-800 text-white hover:bg-zinc-700 border-none">
                    <Mic className="h-6 w-6" />
                  </Button>
                  <Button variant="destructive" size="icon" className="rounded-full h-14 w-14" onClick={() => setActiveTab("chat")}>
                    <MessageSquare className="h-6 w-6" />
                  </Button>
                </div>
             </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}