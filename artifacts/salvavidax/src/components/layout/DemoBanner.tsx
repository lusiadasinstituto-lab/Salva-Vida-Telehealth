import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";
import { useDemo } from "@/demo/DemoContext";

export function DemoBanner() {
  const [location, setLocation] = useLocation();
  const { logout } = useDemo();
  
  if (!location.startsWith("/demo")) return null;

  return (
    <div className="bg-destructive text-destructive-foreground px-4 py-2 flex items-center justify-between text-sm sticky top-0 z-50">
      <div className="flex items-center gap-2 font-medium">
        <ShieldAlert className="h-4 w-4" />
        <span>Modo Demo — Nenhuma ação é real</span>
      </div>
      <Button 
        variant="outline" 
        size="sm" 
        className="h-7 text-xs bg-destructive-foreground/10 border-destructive-foreground/20 hover:bg-destructive-foreground/20 text-white"
        onClick={() => {
          logout();
          setLocation("/");
        }}
      >
        Sair do Demo
      </Button>
    </div>
  );
}