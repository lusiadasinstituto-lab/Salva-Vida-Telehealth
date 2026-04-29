import { useState } from "react";
import { Link, useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Activity, User, Stethoscope, Upload } from "lucide-react";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/auth/AuthContext";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const patientSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres" }),
  email: z.string().email({ message: "Email inválido" }),
  password: z.string().min(6, { message: "A palavra-passe deve ter pelo menos 6 caracteres" }),
  phone: z.string().min(9, { message: "Número de telemóvel inválido" }),
});

const doctorSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres" }),
  email: z.string().email({ message: "Email inválido" }),
  password: z.string().min(6, { message: "A palavra-passe deve ter pelo menos 6 caracteres" }),
  phone: z.string().min(9, { message: "Número de telemóvel inválido" }),
  specialty: z.string().min(2, { message: "Especialidade obrigatória" }),
  experience: z.string().min(1, { message: "Anos de experiência obrigatório" }),
  iban: z.string().min(15, { message: "IBAN inválido" }),
  address: z.string().min(5, { message: "Morada obrigatória" }),
});

export default function Register() {
  const [, setLocation] = useLocation();
  const { setUser, setToken } = useAuth();
  const registerMutation = useRegister();
  const [role, setRole] = useState<"patient" | "doctor">("patient");

  const patientForm = useForm<z.infer<typeof patientSchema>>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
    },
  });

  const doctorForm = useForm<z.infer<typeof doctorSchema>>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      specialty: "",
      experience: "",
      iban: "",
      address: "",
    },
  });

  function onSubmit(values: any) {
    const data = {
      ...values,
      role: role,
    };
    
    registerMutation.mutate({ data }, {
      onSuccess: (res) => {
        setUser(res.user);
        setToken(res.token);
        toast.success("Conta criada com sucesso!");
        
        if (res.user.role === 'patient') setLocation("/app/paciente");
        else if (res.user.role === 'doctor') setLocation("/app/medico");
        else setLocation("/app");
      },
      onError: (error) => {
        toast.error(error.message || "Erro ao criar conta. Tente novamente.");
      }
    });
  }

  return (
    <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-64px)] bg-muted/30 py-12 px-4">
      <div className="w-full max-w-xl bg-card rounded-2xl shadow-xl overflow-hidden border border-border">
        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="bg-primary/10 p-3 rounded-xl text-primary">
              <Activity className="h-8 w-8" />
            </div>
          </div>
          
          <h1 className="font-serif text-3xl font-bold text-center mb-2">Crie a sua conta</h1>
          <p className="text-muted-foreground text-center mb-8">Junte-se à maior rede de saúde lusófona</p>
          
          <Tabs defaultValue="patient" className="w-full" onValueChange={(v) => setRole(v as "patient" | "doctor")}>
            <TabsList className="grid w-full grid-cols-2 mb-8 h-12">
              <TabsTrigger value="patient" className="text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <User className="h-4 w-4 mr-2" /> Para Pacientes
              </TabsTrigger>
              <TabsTrigger value="doctor" className="text-base data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground">
                <Stethoscope className="h-4 w-4 mr-2" /> Para Médicos
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="patient">
              <Form {...patientForm}>
                <form onSubmit={patientForm.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={patientForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome Completo</FormLabel>
                        <FormControl>
                          <Input placeholder="O seu nome" {...field} className="bg-background" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={patientForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input placeholder="exemplo@email.com" {...field} className="bg-background" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={patientForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Telemóvel</FormLabel>
                          <FormControl>
                            <Input placeholder="+244 9..." {...field} className="bg-background" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={patientForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Palavra-passe</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" {...field} className="bg-background" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full h-12 text-base font-semibold mt-4" disabled={registerMutation.isPending}>
                    {registerMutation.isPending ? "A registar..." : "Registar Paciente"}
                  </Button>
                </form>
              </Form>
            </TabsContent>
            
            <TabsContent value="doctor">
              <Form {...doctorForm}>
                <form onSubmit={doctorForm.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={doctorForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome Completo com Título</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Dr. João Silva" {...field} className="bg-background" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={doctorForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Profissional</FormLabel>
                          <FormControl>
                            <Input placeholder="doutor@email.com" {...field} className="bg-background" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={doctorForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Telemóvel</FormLabel>
                          <FormControl>
                            <Input placeholder="+244 9..." {...field} className="bg-background" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={doctorForm.control}
                      name="specialty"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Especialidade</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: Clínica Geral" {...field} className="bg-background" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={doctorForm.control}
                      name="experience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Anos de Experiência</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Ex: 5" {...field} className="bg-background" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={doctorForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Morada Profissional / Clínica Base</FormLabel>
                        <FormControl>
                          <Input placeholder="Onde exerce presencialmente?" {...field} className="bg-background" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={doctorForm.control}
                    name="iban"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>IBAN (Obrigatório para pagamentos)</FormLabel>
                        <FormControl>
                          <Input placeholder="AO06..." {...field} className="bg-background" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="border border-dashed border-muted-foreground/30 p-4 rounded-lg bg-muted/10">
                    <p className="text-sm font-medium mb-2 flex items-center gap-2">
                      <Upload className="h-4 w-4" /> Upload de Diploma / Cédula
                    </p>
                    <p className="text-xs text-muted-foreground mb-3">Apenas para efeitos de demonstração visual no form. Nenhuma ação real será feita.</p>
                    <Input type="file" accept=".pdf,.jpg,.jpeg,.png" className="bg-background text-xs cursor-pointer h-9" />
                  </div>
                  
                  <FormField
                    control={doctorForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Palavra-passe</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" {...field} className="bg-background" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full h-12 text-base font-semibold mt-4" variant="secondary" disabled={registerMutation.isPending}>
                    {registerMutation.isPending ? "A registar..." : "Registar Médico"}
                  </Button>
                </form>
              </Form>
            </TabsContent>
          </Tabs>
          
          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Já tem uma conta? </span>
            <Link href="/login"><span className="text-primary font-semibold hover:underline cursor-pointer">Inicie sessão</span></Link>
          </div>
        </div>
      </div>
    </div>
  );
}