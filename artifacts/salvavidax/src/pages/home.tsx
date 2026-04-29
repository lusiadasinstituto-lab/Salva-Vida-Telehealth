import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Phone, Video, Pill, Stethoscope, ShieldCheck, Star, ArrowRight, CreditCard, FileText, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { DemoChooserDialog } from "@/components/layout/DemoChooserDialog";

export default function Home() {
  return (
    <div className="flex-1 w-full">
      {/* Hero */}
      <section className="relative overflow-hidden bg-foreground text-background">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/95 to-foreground/40 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-transparent z-10" />
          <img
            src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2070&auto=format&fit=crop"
            alt="Médica em ambiente urbano"
            className="w-full h-full object-cover object-center opacity-50"
          />
        </div>

        <div className="container relative z-10 mx-auto px-4 py-24 md:py-36 lg:py-44">
          <div className="max-w-3xl">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 py-1.5 px-3 rounded-full bg-primary/15 text-primary border border-primary/30 text-xs uppercase tracking-widest font-semibold mb-6"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              O seu hospital digital — em qualquer lugar
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="font-serif text-5xl md:text-7xl font-bold leading-[1.05] mb-6 tracking-tight"
            >
              A saúde não espera. <br />
              <span className="text-primary italic">Nós também não.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg md:text-xl text-background/75 mb-10 max-w-2xl leading-relaxed"
            >
              Triagem por IA, consultas por vídeo, receitas em PDF e entrega de medicamentos —
              feito para a realidade de Angola, Moçambique, Cabo Verde e Guiné-Bissau.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="flex flex-wrap gap-4"
            >
              <Link href="/register">
                <Button size="lg" className="text-base h-14 px-8 rounded-xl shadow-xl shadow-primary/30 hover:scale-[1.02] transition-transform gap-2">
                  Começar Agora <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <DemoChooserDialog>
                <Button variant="outline" size="lg" className="text-base h-14 px-8 rounded-xl bg-background/10 border-background/30 hover:bg-background/20 text-white hover:scale-[1.02] transition-transform">
                  Experimentar Demo
                </Button>
              </DemoChooserDialog>
            </motion.div>
            <div className="mt-10 flex items-center gap-6 text-sm text-background/60">
              <div className="flex items-center gap-2"><Star className="h-4 w-4 fill-accent text-accent" /> 4.9 média</div>
              <div className="hidden sm:flex items-center gap-2"><Stethoscope className="h-4 w-4" /> +50 médicos certificados</div>
              <div className="hidden md:flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Encriptação ponta-a-ponta</div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mb-14">
            <span className="text-xs uppercase tracking-widest text-primary font-semibold">Como funciona</span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mt-2 mb-4 leading-tight">Simples. Rápido. Seguro.</h2>
            <p className="text-muted-foreground text-lg">Em menos de 10 minutos, descreve o que sente, fala com um especialista e recebe a receita em PDF.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { Icon: Activity, title: "1. Triagem por IA", desc: "Conta o que sente, a intensidade e a duração. A IA encaminha-o para a especialidade certa em segundos.", color: "primary" },
              { Icon: Video, title: "2. Consulta ao vivo", desc: "Fale com um médico por chat, áudio ou vídeo. Sem filas, sem deslocações.", color: "secondary" },
              { Icon: Pill, title: "3. Receita e farmácia", desc: "Receba a receita em PDF e encomende medicamentos com entrega ao domicílio.", color: "accent" },
            ].map((c, i) => {
              const Icon = c.Icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className="border-border/60 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all bg-card h-full">
                    <CardContent className="pt-8 pb-8">
                      <div className={`bg-${c.color}/12 w-14 h-14 flex items-center justify-center rounded-2xl mb-6 text-${c.color}`}>
                        <Icon className="h-7 w-7" />
                      </div>
                      <h3 className="font-serif text-2xl font-semibold mb-3">{c.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">{c.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section id="planos" className="py-24 bg-muted/30 border-y">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mb-12">
            <span className="text-xs uppercase tracking-widest text-secondary font-semibold">Planos</span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mt-2 mb-4 leading-tight">Pague apenas pelo que precisar.</h2>
            <p className="text-muted-foreground text-lg">Sem fidelização. A primeira consulta é gratuita.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: "Avulso", price: "3.000", unit: "Kz por crédito", desc: "Pague à medida. Ideal para uso pontual.", credits: "1 crédito = 1 consulta geral", highlight: false },
              { name: "Mensal", price: "9.000", unit: "Kz por mês", desc: "4 créditos todos os meses, sem renovação automática.", credits: "4 créditos / mês", highlight: true },
              { name: "Anual", price: "90.000", unit: "Kz por ano", desc: "Poupe 22% comparado ao mensal. 4 créditos por mês.", credits: "48 créditos / ano", highlight: false },
            ].map((p, i) => (
              <Card key={i} className={`relative ${p.highlight ? "border-primary shadow-xl shadow-primary/10 scale-[1.02] z-10" : "border-border/60"}`}>
                {p.highlight && <div className="absolute -top-3 left-6 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">Mais popular</div>}
                <CardContent className="pt-8 pb-8">
                  <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">{p.name}</div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="font-serif text-5xl font-bold">{p.price}</span>
                    <span className="text-muted-foreground text-sm">{p.unit}</span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-6">{p.desc}</p>
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground/90 mb-6">
                    <CreditCard className="h-4 w-4 text-secondary" /> {p.credits}
                  </div>
                  <Link href="/register">
                    <Button variant={p.highlight ? "default" : "outline"} className="w-full">Escolher {p.name}</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center mt-8">
            Especialistas custam 2 créditos. Médicos generalistas 1 crédito. Pagamentos via Multicaixa Express ou transferência (IBAN).
          </p>
        </div>
      </section>

      {/* Mid CTA */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="rounded-3xl bg-foreground text-background p-10 md:p-14 grid md:grid-cols-[1fr_auto] items-center gap-8 shadow-2xl shadow-foreground/10">
            <div>
              <span className="text-xs uppercase tracking-widest text-primary font-semibold">Antes de criar conta</span>
              <h3 className="font-serif text-3xl md:text-4xl font-bold mt-2 mb-3 leading-tight">Quer experimentar primeiro?</h3>
              <p className="text-background/70 max-w-xl">Entre no modo demonstração e veja a plataforma do lado do paciente, do médico ou do administrador. Tudo é simulado.</p>
            </div>
            <DemoChooserDialog>
              <Button size="lg" className="h-14 px-8 rounded-xl text-base whitespace-nowrap gap-2">
                Experimentar Demo <ArrowRight className="h-5 w-5" />
              </Button>
            </DemoChooserDialog>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { Icon: FileText, title: "Receitas em PDF", desc: "Receba e descarregue receitas com assinatura digital do médico." },
              { Icon: MapPin, title: "Farmácia ao domicílio", desc: "Encomende medicamentos com localização obrigatória e siga a entrega." },
              { Icon: ShieldCheck, title: "Médicos validados", desc: "Todos os médicos passam por validação manual da equipa SalvaVidaX." },
            ].map((f, i) => {
              const Icon = f.Icon;
              return (
                <div key={i} className="rounded-2xl border bg-card p-6 hover:shadow-md transition-all">
                  <Icon className="h-6 w-6 text-primary mb-4" />
                  <h4 className="font-semibold text-lg mb-2">{f.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Emergency */}
      <section className="py-16 bg-destructive text-destructive-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl font-bold mb-2">Em caso de emergência grave, ligue:</h2>
          <p className="text-destructive-foreground/80 mb-8 text-sm">SalvaVidaX não substitui o atendimento de urgência presencial.</p>
          <div className="flex flex-wrap justify-center gap-6 md:gap-12">
            {[
              { country: "Angola", number: "111" },
              { country: "Moçambique", number: "198" },
              { country: "Cabo Verde", number: "130" },
              { country: "Guiné-Bissau", number: "1919" },
            ].map((e) => (
              <div key={e.country} className="flex flex-col items-center gap-1">
                <span className="text-destructive-foreground/70 text-xs uppercase tracking-widest font-medium">{e.country}</span>
                <a href={`tel:${e.number}`} className="text-4xl font-bold font-serif hover:opacity-80 flex items-center gap-2">
                  <Phone className="h-6 w-6" /> {e.number}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-muted py-12 border-t border-white/10">
        <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white mb-6">
              <Activity className="h-6 w-6 text-primary" />
              <span className="font-serif font-bold text-xl">SalvaVidaX</span>
            </div>
            <p className="text-sm opacity-70 mb-4">A transformar o acesso à saúde nos países lusófonos africanos.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Plataforma</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/login"><span className="hover:text-primary cursor-pointer">Entrar</span></Link></li>
              <li><Link href="/register"><span className="hover:text-primary cursor-pointer">Registar</span></Link></li>
              <li><Link href="/demo"><span className="hover:text-primary cursor-pointer">Demo</span></Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li>Termos e Condições</li>
              <li>Privacidade</li>
              <li>Política de Cookies</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Contacto</h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li>salvavida@gmail.com</li>
              <li>+244 932 998 220</li>
              <li>Luanda, Angola</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-white/10 text-sm opacity-50 text-center">
          © {new Date().getFullYear()} SalvaVidaX. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}
