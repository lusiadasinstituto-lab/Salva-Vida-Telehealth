import { Link } from "wouter";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Stethoscope, UserRound, ShieldCheck, ArrowRight } from "lucide-react";

const ROLES = [
  {
    to: "/demo/paciente",
    icon: UserRound,
    title: "Paciente",
    sub: "Triagem por IA, consultas, receitas e farmácia.",
    accent: "from-[#c0532b] to-[#8a3a1f]",
  },
  {
    to: "/demo/medico",
    icon: Stethoscope,
    title: "Médico",
    sub: "Sala de consulta, prescrições e ganhos em tempo real.",
    accent: "from-[#365247] to-[#1f3329]",
  },
  {
    to: "/demo/admin",
    icon: ShieldCheck,
    title: "Administração",
    sub: "Gestão de médicos, salários e operação completa.",
    accent: "from-[#1d2a4a] to-[#0f172a]",
  },
];

export default function DemoIndex() {
  return (
    <div className="min-h-[calc(100vh-7rem)] flex flex-col items-center justify-center px-6 py-16 bg-gradient-to-b from-background to-muted/30">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl w-full text-center mb-14"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-4">
          Modo Demonstração
        </p>
        <h1 className="font-serif text-4xl md:text-6xl leading-tight">
          Escolha como quer{" "}
          <span className="italic text-primary">experimentar</span>.
        </h1>
        <p className="mt-5 text-base md:text-lg text-muted-foreground max-w-xl mx-auto">
          Tudo aqui é simulado. Pode interagir livremente — nenhuma acção é
          real, nenhum dado é guardado.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-5xl">
        {ROLES.map((r, i) => (
          <motion.div
            key={r.to}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 + i * 0.08 }}
          >
            <Link href={r.to}>
              <Card className="group cursor-pointer overflow-hidden border-border/60 hover:border-primary/40 transition-all hover:-translate-y-1 hover:shadow-xl h-full">
                <div className={`bg-gradient-to-br ${r.accent} p-8 text-white`}>
                  <r.icon className="w-10 h-10 mb-6 opacity-90" />
                  <h3 className="font-serif text-2xl mb-2">{r.title}</h3>
                  <p className="text-sm text-white/80 leading-relaxed">
                    {r.sub}
                  </p>
                </div>
                <div className="px-6 py-4 flex items-center justify-between text-sm font-medium">
                  <span>Entrar como {r.title.toLowerCase()}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
