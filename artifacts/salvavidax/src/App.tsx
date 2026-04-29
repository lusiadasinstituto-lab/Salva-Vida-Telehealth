import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/auth/AuthContext";
import { DemoProvider } from "@/demo/DemoContext";

import { Navbar } from "@/components/layout/Navbar";
import { DemoBanner } from "@/components/layout/DemoBanner";

import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Contact from "@/pages/contact";
import NotFound from "@/pages/not-found";

// Demo Pages
import DemoIndex from "@/pages/demo/index";
import DemoPatient from "@/pages/demo/patient";
import DemoDoctor from "@/pages/demo/doctor";
import DemoAdmin from "@/pages/demo/admin";
import DemoPatientConsultation from "@/pages/demo/patient-consultation";
import DemoDoctorConsultation from "@/pages/demo/doctor-consultation";
import DemoPharmacy from "@/pages/demo/pharmacy";

function AppRedirect() {
  const { user } = useAuth();
  if (!user) return <Redirect to="/login" />;
  if (user.role === "patient") return <Redirect to="/demo/paciente" />;
  if (user.role === "doctor") return <Redirect to="/demo/medico" />;
  if (user.role === "admin") return <Redirect to="/demo/admin" />;
  return <Redirect to="/" />;
}

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      <DemoBanner />
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/contact" component={Contact} />
          
          {/* Demo Routes */}
          <Route path="/demo" component={DemoIndex} />
          <Route path="/demo/paciente" component={DemoPatient} />
          <Route path="/demo/paciente/consulta/:id" component={DemoPatientConsultation} />
          <Route path="/demo/paciente/farmacia" component={DemoPharmacy} />
          
          <Route path="/demo/medico" component={DemoDoctor} />
          <Route path="/demo/medico/consulta/:id" component={DemoDoctorConsultation} />
          
          <Route path="/demo/admin" component={DemoAdmin} />
          
          {/* App Routes (logged in users) */}
          <Route path="/app" component={AppRedirect} />
          <Route path="/app/paciente" component={DemoPatient} />
          <Route path="/app/paciente/farmacia" component={DemoPharmacy} />
          <Route path="/app/paciente/consulta/:id" component={DemoPatientConsultation} />
          <Route path="/app/medico" component={DemoDoctor} />
          <Route path="/app/medico/consulta/:id" component={DemoDoctorConsultation} />
          <Route path="/app/admin" component={DemoAdmin} />
          
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <DemoProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </DemoProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;