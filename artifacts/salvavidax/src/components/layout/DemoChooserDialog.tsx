import { ReactNode } from "react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { User, Stethoscope, ShieldCheck, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const ROLES = [
  {
    key: "paciente",
    label: "Paciente",
    desc: "Triagem por IA, consultas, receitas e farmácia.",
    Icon: User,
    accent: "from-primary/15 to-primary/5",
    iconBg: "bg-primary/15 text-primary",
    border: "hover:border-primary/60",
  },
  {
    key: "medico",
    label: "Médico",
    desc: "Sala de consulta, prescrições e ganhos em tempo real.",
    Icon: Stethoscope,
    accent: "from-secondary/15 to-secondary/5",
    iconBg: "bg-secondary/15 text-secondary",
    border: "hover:border-secondary/60",
  },
  {
    key: "admin",
    label: "Administração",
    desc: "Gestão de médicos, pagamentos e farmácias.",
    Icon: ShieldCheck,
    accent: "from-accent/15 to-accent/5",
    iconBg: "bg-accent/15 text-accent",
    border: "hover:border-accent/60",
  },
] as const;

export function DemoChooserDialog({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden">
        <div className="bg-gradient-to-br from-foreground to-foreground/90 text-background px-6 py-8">
          <DialogHeader>
            <DialogTitle className="font-serif text-3xl text-background tracking-tight">Como quer experimentar?</DialogTitle>
            <DialogDescription className="text-background/70">
              Tudo é simulado. Pode interagir livremente — nenhuma ação é real, nenhum dado é guardado.
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="p-4 grid gap-3">
          {ROLES.map((r, i) => {
            const Icon = r.Icon;
            return (
              <motion.button
                key={r.key}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setLocation(`/demo/${r.key}`)}
                className={`text-left rounded-xl border bg-gradient-to-br ${r.accent} p-4 transition-all ${r.border} hover:shadow-md group`}
              >
                <div className="flex items-center gap-3">
                  <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${r.iconBg}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-serif text-lg font-semibold text-foreground">{r.label}</div>
                    <div className="text-sm text-muted-foreground truncate">{r.desc}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
