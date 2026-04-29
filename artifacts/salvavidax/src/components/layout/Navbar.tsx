import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Activity, LayoutDashboard, Bell, UserRound, LogOut } from "lucide-react";
import { useAuth } from "@/auth/AuthContext";
import { DemoChooserDialog } from "./DemoChooserDialog";
import { useListNotifications } from "@workspace/api-client-react";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();

  const isDemo = location.startsWith("/demo");
  const isApp = location.startsWith("/app");

  const { data: notifications } = useListNotifications(user?.id ?? "", {
    query: { enabled: !!user?.id, refetchInterval: 15000 } as any,
  });
  const unreadCount = notifications?.filter((n) => !n.read).length ?? 0;

  return (
    <header className="border-b bg-background/85 backdrop-blur-md sticky top-0 z-40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-sm shadow-primary/30">
            <Activity className="h-5 w-5" />
          </div>
          <span className="font-serif font-bold text-xl tracking-tight">SalvaVidaX</span>
        </Link>

        {!isApp && (
          <nav className="hidden md:flex items-center gap-7">
            <Link href="/"><span className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Início</span></Link>
            <a href="/#como-funciona" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Como funciona</a>
            <a href="/#planos" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Planos</a>
            <Link href="/contact"><span className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Contacto</span></Link>
          </nav>
        )}

        {isApp && user && (
          <nav className="hidden md:flex items-center gap-2">
            <Link href="/app">
              <Button variant={location === "/app" || location === `/app/${user.role === "patient" ? "paciente" : user.role === "doctor" ? "medico" : "admin"}` ? "secondary" : "ghost"} size="sm" className="gap-2">
                <LayoutDashboard className="h-4 w-4" /> Painel
              </Button>
            </Link>
            {user.role === "patient" && (
              <>
                <Link href="/app/paciente/farmacia">
                  <Button variant={location.startsWith("/app/paciente/farmacia") ? "secondary" : "ghost"} size="sm">Farmácia</Button>
                </Link>
                <Link href="/app/paciente/perfil">
                  <Button variant={location.startsWith("/app/paciente/perfil") ? "secondary" : "ghost"} size="sm" className="gap-2">
                    <UserRound className="h-4 w-4" /> Perfil
                  </Button>
                </Link>
              </>
            )}
            <Link href="/app/notificacoes">
              <Button variant={location.startsWith("/app/notificacoes") ? "secondary" : "ghost"} size="sm" className="gap-2 relative">
                <Bell className="h-4 w-4" />
                Notificações
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-[10px] h-4 min-w-4 px-1 rounded-full flex items-center justify-center font-bold">{unreadCount}</span>
                )}
              </Button>
            </Link>
          </nav>
        )}

        <div className="flex items-center gap-2">
          {user ? (
            <>
              {!isApp && (
                <Link href="/app">
                  <Button variant="ghost" size="sm">Painel</Button>
                </Link>
              )}
              <Button variant="outline" size="sm" className="gap-2" onClick={() => { logout(); setLocation("/"); }}>
                <LogOut className="h-4 w-4" /> Sair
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
              <DemoChooserDialog>
                <Button variant="secondary" size="sm" className="font-semibold">Experimentar Demo</Button>
              </DemoChooserDialog>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
