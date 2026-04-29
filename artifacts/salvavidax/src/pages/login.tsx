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
import { Activity } from "lucide-react";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/auth/AuthContext";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email({ message: "Email inválido" }),
  password: z.string().min(6, { message: "A palavra-passe deve ter pelo menos 6 caracteres" }),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { setUser, setToken } = useAuth();
  const loginMutation = useLogin();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(values: z.infer<typeof loginSchema>) {
    loginMutation.mutate({ data: values }, {
      onSuccess: (data) => {
        setUser(data.user);
        setToken(data.token);
        toast.success("Sessão iniciada com sucesso!");
        
        // Redirect based on role
        if (data.user.role === 'patient') setLocation("/app/paciente");
        else if (data.user.role === 'doctor') setLocation("/app/medico");
        else if (data.user.role === 'admin') setLocation("/app/admin");
        else setLocation("/app");
      },
      onError: (error) => {
        toast.error(error.message || "Erro ao iniciar sessão. Verifique as suas credenciais.");
      }
    });
  }

  return (
    <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-64px)] bg-muted/30 p-4">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl overflow-hidden border border-border">
        <div className="p-8">
          <div className="flex justify-center mb-8">
            <div className="bg-primary/10 p-3 rounded-xl text-primary">
              <Activity className="h-8 w-8" />
            </div>
          </div>
          
          <h1 className="font-serif text-3xl font-bold text-center mb-2">Bem-vindo de volta</h1>
          <p className="text-muted-foreground text-center mb-8">Aceda à sua conta SalvaVidaX</p>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="exemplo@email.com" {...field} className="h-12 bg-background" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Palavra-passe</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} className="h-12 bg-background" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "A iniciar sessão..." : "Entrar"}
              </Button>
            </form>
          </Form>
          
          <div className="mt-8 text-center text-sm">
            <span className="text-muted-foreground">Não tem uma conta? </span>
            <Link href="/register"><span className="text-primary font-semibold hover:underline cursor-pointer">Registe-se aqui</span></Link>
          </div>
        </div>
        
        {/* Decorative bottom bar */}
        <div className="h-2 bg-gradient-to-r from-primary via-accent to-secondary w-full" />
      </div>
    </div>
  );
}