import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { useDemo } from "@/demo/DemoContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, FileText, Download } from "lucide-react";
import { generatePrescriptionPdf } from "@/lib/pdf";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";

export default function DemoDoctorConsultation() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { consultations, setConsultations, messages, setMessages, prescriptions, setPrescriptions } = useDemo();
  const [text, setText] = useState("");
  
  // Prescription state
  const [medication, setMedication] = useState("");
  const [dosage, setDosage] = useState("");
  const [instructions, setInstructions] = useState("");
  
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const consultation = consultations.find((c: any) => c.id === params.id);
  const consultationMessages = messages.filter((m: any) => m.consultationId === params.id);

  useEffect(() => {
    if (!consultation) {
      toast.error("Consulta não encontrada");
      setLocation("/demo/medico");
    }
  }, [consultation]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [consultationMessages]);

  if (!consultation) return null;

  const sendMessage = () => {
    if (!text.trim()) return;
    
    const newMsg = {
      id: `m${Date.now()}`,
      consultationId: consultation.id,
      senderId: "me",
      senderRole: "doctor",
      text,
      createdAt: new Date().toISOString()
    };
    
    setMessages((prev: any) => [...prev, newMsg]);
    setText("");
    
    // Simulate patient reply
    setTimeout(() => {
      setMessages((prev: any) => [...prev, {
        id: `m${Date.now() + 1}`,
        consultationId: consultation.id,
        senderId: consultation.patientId,
        senderRole: "patient",
        text: "Entendido, doutor. Vou seguir as suas indicações.",
        createdAt: new Date().toISOString()
      }]);
    }, 2000);
  };

  const handleEmitPrescription = () => {
    if (!medication || !dosage || !instructions) {
      toast.error("Por favor preencha todos os campos da receita.");
      return;
    }
    
    const newPrescription = {
      id: `rx${Date.now()}`,
      consultationId: consultation.id,
      patientId: consultation.patientId,
      patientName: consultation.patientName,
      doctorId: consultation.doctorId,
      doctorName: consultation.doctorName,
      medication,
      dosage,
      instructions,
      createdAt: new Date().toISOString()
    };
    
    setPrescriptions((prev: any) => [...prev, newPrescription]);
    toast.success("Receita emitida com sucesso!");
    
    const blob = generatePrescriptionPdf(newPrescription);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receita-${newPrescription.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setMedication("");
    setDosage("");
    setInstructions("");
    
    // Notify in chat
    setMessages((prev: any) => [...prev, {
      id: `m${Date.now() + 2}`,
      consultationId: consultation.id,
      senderId: "system",
      senderRole: "system",
      text: "Receita médica emitida e disponibilizada ao paciente.",
      createdAt: new Date().toISOString()
    }]);
  };

  const handleComplete = () => {
    setConsultations((prev: any[]) => prev.map(c => c.id === consultation.id ? { ...c, status: "completed" } : c));
    toast.success("Consulta concluída. O pagamento foi processado.");
    setLocation("/demo/medico");
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl h-[calc(100vh-100px)] flex gap-6">
      
      {/* Left side: Chat */}
      <Card className="flex-1 border-none shadow-md overflow-hidden flex flex-col">
        <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border border-white/20">
              <AvatarFallback className="bg-white/20 text-white">{consultation.patientName?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-medium">{consultation.patientName}</h2>
              <p className="text-xs opacity-80">Paciente</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" className="font-semibold" onClick={handleComplete}>
            Concluir Consulta
          </Button>
        </div>
        
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-xl text-sm border border-border mb-6">
              <h4 className="font-semibold mb-1 flex items-center gap-2">Motivo da consulta:</h4>
              <p className="text-muted-foreground">{consultation.symptoms || "Não especificado"}</p>
            </div>
            
            {consultationMessages.map((msg: any) => {
              if (msg.senderRole === "system") {
                return (
                  <div key={msg.id} className="text-center my-4">
                    <span className="text-xs bg-accent/20 text-accent-foreground px-3 py-1 rounded-full border border-accent/30 flex items-center justify-center gap-1 w-max mx-auto">
                      <FileText className="h-3 w-3" /> {msg.text}
                    </span>
                  </div>
                );
              }
              
              const isMe = msg.senderId === "me";
              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-4`}>
                  <div className={`px-4 py-3 rounded-2xl max-w-[85%] ${isMe ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-muted rounded-bl-sm'}`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1">
                    {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
              );
            })}
          </div>
        </ScrollArea>
        
        <div className="p-4 border-t border-border bg-background">
          <div className="flex items-center gap-2">
            <Input 
              placeholder="Escreva a sua mensagem..." 
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              className="flex-1 bg-muted/50 border-none"
            />
            <Button onClick={sendMessage} size="icon" className="shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Right side: Tools */}
      <div className="w-[350px] flex flex-col gap-6">
        <Card className="border-none shadow-sm flex-1">
          <Tabs defaultValue="prescription" className="flex flex-col h-full">
            <TabsList className="grid w-full grid-cols-2 rounded-none border-b border-border bg-transparent p-0 h-12">
              <TabsTrigger value="prescription" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">Receita</TabsTrigger>
              <TabsTrigger value="notes" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">Notas</TabsTrigger>
            </TabsList>
            
            <TabsContent value="prescription" className="p-4 flex flex-col flex-1 mt-0">
              <div className="space-y-4 flex-1">
                <div className="space-y-2">
                  <Label>Medicamento</Label>
                  <Input placeholder="Ex: Paracetamol 500mg" value={medication} onChange={e => setMedication(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Dosagem</Label>
                  <Input placeholder="Ex: 1 comprimido" value={dosage} onChange={e => setDosage(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Instruções</Label>
                  <Textarea placeholder="Ex: Tomar de 8 em 8 horas após as refeições" className="resize-none h-24" value={instructions} onChange={e => setInstructions(e.target.value)} />
                </div>
              </div>
              <Button className="w-full mt-4" onClick={handleEmitPrescription}>
                <FileText className="h-4 w-4 mr-2" /> Emitir Receita em PDF
              </Button>
            </TabsContent>
            
            <TabsContent value="notes" className="p-4 flex flex-col flex-1 mt-0">
              <Textarea placeholder="Notas privadas da consulta (não visíveis ao paciente)..." className="flex-1 resize-none" />
              <Button variant="secondary" className="w-full mt-4">Guardar Notas</Button>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
      
    </div>
  );
}