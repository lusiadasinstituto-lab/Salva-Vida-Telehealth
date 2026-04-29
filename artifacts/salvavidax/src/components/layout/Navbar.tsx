import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Activity, User, Stethoscope, ShieldCheck } from "lucide-react";
import { useAuth } from "@/auth/AuthContext";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  
  const isDemo = location.startsWith("/demo");

  return (
    <header className="border-b bg-background/80 backdrop-blur-md sticky top-0 z-40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
            <Activity className="h-6 w-6" />
          </div>
          <span className="font-serif font-bold text-xl tracking-tight">SalvaVidaX</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/"><span className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Início</span></Link>
          <Link href="/sobre"><span className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Sobre</span></Link>
          <Link href="/contact"><span className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Contacto</span></Link>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link href="/app">
                <Button variant="ghost" size="sm">Dashboard</Button>
              </Link>
              <Button variant="outline" size="sm" onClick={() => {
                logout();
                setLocation("/");
              }}>
                Sair
              </Button>
            </>
          ) : isDemo ? null : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="hidden sm:inline-flex">Entrar</Button>
              </Link>
              <Link href="/register">
                <Button variant="default" size="sm" className="hidden sm:inline-flex">Registar</Button>
              </Link>
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary" size="sm" className="font-semibold">Experimentar Demo</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="font-serif text-2xl">Escolha a sua experiência</DialogTitle>
                    <DialogDescription>
                      Explore a plataforma SalvaVidaX sem criar conta. Nenhuma ação é real.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <Button 
                      variant="outline" 
                      className="h-auto p-4 flex flex-col items-start gap-2 justify-start text-left hover:border-primary hover:bg-primary/5"
                      onClick={() => setLocation("/demo/paciente")}
                    >
                      <div className="flex items-center gap-2">
                        <div className="bg-blue-100 text-blue-700 p-2 rounded-full dark:bg-blue-900/30 dark:text-blue-400">
                          <User className="h-5 w-5" />
                        </div>
                        <span className="font-semibold text-base">Demo Paciente</span>
                      </div>
                      <span className="text-sm text-muted-foreground font-normal">Agende consultas, fale com a IA, compre medicamentos.</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-auto p-4 flex flex-col items-start gap-2 justify-start text-left hover:border-secondary hover:bg-secondary/5"
                      onClick={() => setLocation("/demo/medico")}
                    >
                      <div className="flex items-center gap-2">
                        <div className="bg-green-100 text-green-700 p-2 rounded-full dark:bg-green-900/30 dark:text-green-400">
                          <Stethoscope className="h-5 w-5" />
                        </div>
                        <span className="font-semibold text-base">Demo Médico</span>
                      </div>
                      <span className="text-sm text-muted-foreground font-normal">Atenda pacientes, passe receitas, gira os seus ganhos.</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-auto p-4 flex flex-col items-start gap-2 justify-start text-left hover:border-accent hover:bg-accent/5"
                      onClick={() => setLocation("/demo/admin")}
                    >
                      <div className="flex items-center gap-2">
                        <div className="bg-orange-100 text-orange-700 p-2 rounded-full dark:bg-orange-900/30 dark:text-orange-400">
                          <ShieldCheck className="h-5 w-5" />
                        </div>
                        <span className="font-semibold text-base">Demo Administrador</span>
                      </div>
                      <span className="text-sm text-muted-foreground font-normal">Aprove médicos, gira farmácias, veja estatísticas.</span>
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </>
          )}
        </div>
      </div>
    </header>
  );
}