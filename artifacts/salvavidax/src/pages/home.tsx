import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Phone, Clock, Video, FileText, Pill } from "lucide-react";

export default function Home() {
  return (
    <div className="flex-1 w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-foreground text-background">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/90 to-transparent z-10" />
          <img 
            src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2070&auto=format&fit=crop" 
            alt="Medical professional in an urban setting" 
            className="w-full h-full object-cover object-center opacity-40 mix-blend-overlay"
          />
        </div>
        
        <div className="container relative z-10 mx-auto px-4 py-24 md:py-32 lg:py-40">
          <div className="max-w-3xl">
            <span className="inline-block py-1 px-3 rounded-full bg-primary/20 text-primary-foreground border border-primary/30 text-sm font-medium mb-6">
              O seu hospital digital, em qualquer lugar.
            </span>
            <h1 className="font-serif text-5xl md:text-7xl font-bold leading-tight mb-6">
              A saúde não espera. <br/>
              <span className="text-primary">Nós também não.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted/80 mb-10 max-w-2xl leading-relaxed">
              Consultas médicas imediatas, receitas digitais e entrega de medicamentos. 
              Criado para a realidade africana, com médicos de excelência a um clique de distância.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/register">
                <Button size="lg" className="text-base h-14 px-8 rounded-xl shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
                  Começar Agora
                </Button>
              </Link>
              <Link href="/demo/paciente">
                <Button variant="outline" size="lg" className="text-base h-14 px-8 rounded-xl bg-background/10 border-background/20 hover:bg-background/20 text-white hover:scale-105 transition-transform">
                  Ver como funciona
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl font-bold mb-4">Simples, Rápido, Seguro.</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Em menos de 10 minutos, pode falar com um especialista, receber a sua receita e encomendar medicamentos.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-none shadow-lg shadow-black/5 bg-card/50 backdrop-blur">
              <CardContent className="pt-8">
                <div className="bg-primary/10 w-16 h-16 flex items-center justify-center rounded-2xl mb-6 text-primary">
                  <Activity className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">1. Triagem Inteligente</h3>
                <p className="text-muted-foreground">Descreva o que sente. A nossa inteligência artificial encaminha-o imediatamente para a especialidade certa.</p>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg shadow-black/5 bg-card/50 backdrop-blur">
              <CardContent className="pt-8">
                <div className="bg-secondary/10 w-16 h-16 flex items-center justify-center rounded-2xl mb-6 text-secondary">
                  <Video className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">2. Consulta ao Vivo</h3>
                <p className="text-muted-foreground">Fale com um médico por chat, áudio ou vídeo. Sem filas de espera, no conforto de sua casa.</p>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg shadow-black/5 bg-card/50 backdrop-blur">
              <CardContent className="pt-8">
                <div className="bg-accent/10 w-16 h-16 flex items-center justify-center rounded-2xl mb-6 text-accent">
                  <Pill className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">3. Receita e Farmácia</h3>
                <p className="text-muted-foreground">Receba a sua receita em PDF e encomende medicamentos diretamente na plataforma para entrega ao domicílio.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Emergency Section */}
      <section className="py-16 bg-destructive text-destructive-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl font-bold mb-8">Em caso de emergência grave, ligue:</h2>
          <div className="flex flex-wrap justify-center gap-6 md:gap-12">
            <div className="flex flex-col items-center gap-2">
              <span className="text-destructive-foreground/80 font-medium">Angola</span>
              <a href="tel:111" className="text-4xl font-bold font-serif hover:opacity-80 flex items-center gap-2">
                <Phone className="h-6 w-6" /> 111
              </a>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-destructive-foreground/80 font-medium">Moçambique</span>
              <a href="tel:198" className="text-4xl font-bold font-serif hover:opacity-80 flex items-center gap-2">
                <Phone className="h-6 w-6" /> 198
              </a>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-destructive-foreground/80 font-medium">Cabo Verde</span>
              <a href="tel:130" className="text-4xl font-bold font-serif hover:opacity-80 flex items-center gap-2">
                <Phone className="h-6 w-6" /> 130
              </a>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-destructive-foreground/80 font-medium">Guiné-Bissau</span>
              <a href="tel:1919" className="text-4xl font-bold font-serif hover:opacity-80 flex items-center gap-2">
                <Phone className="h-6 w-6" /> 1919
              </a>
            </div>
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
            <p className="text-sm opacity-70 mb-4">
              A transformar o acesso à saúde nos países lusófonos africanos.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Plataforma</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/login"><span className="hover:text-primary transition-colors cursor-pointer">Entrar</span></Link></li>
              <li><Link href="/register"><span className="hover:text-primary transition-colors cursor-pointer">Registar</span></Link></li>
              <li><Link href="/demo/paciente"><span className="hover:text-primary transition-colors cursor-pointer">Demo</span></Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="hover:text-primary transition-colors cursor-pointer">Termos e Condições</span></li>
              <li><span className="hover:text-primary transition-colors cursor-pointer">Privacidade</span></li>
              <li><span className="hover:text-primary transition-colors cursor-pointer">Política de Cookies</span></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Contacto</h4>
            <ul className="space-y-2 text-sm">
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