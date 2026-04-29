import { Switch, Route, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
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

// Real /app pages
import AppPatient from "@/pages/app/patient";
import AppPatientProfile from "@/pages/app/patient-profile";
import AppPatientConsultation from "@/pages/app/patient-consultation";
import AppPatientPharmacy from "@/pages/app/patient-pharmacy";
import AppDoctor from "@/pages/app/doctor";
import AppDoctorConsultation from "@/pages/app/doctor-consultation";
import AppAdmin from "@/pages/app/admin";
import AppNotifications from "@/pages/app/notifications";

function AppRedirect() {
  const { user } = useAuth();
  if (!user) return <Redirect to="/login" />;
  if (user.role === "patient") return <Redirect to="/app/paciente" />;
  if (user.role === "doctor") return <Redirect to="/app/medico" />;
  if (user.role === "admin") return <Redirect to="/app/admin" />;
  return <Redirect to="/" />;
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5_000, refetchOnWindowFocus: false, retry: 1 } },
});

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <DemoBanner />
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/contact" component={Contact} />

          {/* Demo */}
          <Route path="/demo" component={DemoIndex} />
          <Route path="/demo/paciente" component={DemoPatient} />
          <Route path="/demo/paciente/consulta/:id" component={DemoPatientConsultation} />
          <Route path="/demo/paciente/farmacia" component={DemoPharmacy} />
          <Route path="/demo/medico" component={DemoDoctor} />
          <Route path="/demo/medico/consulta/:id" component={DemoDoctorConsultation} />
          <Route path="/demo/admin" component={DemoAdmin} />

          {/* App (logged in) */}
          <Route path="/app" component={AppRedirect} />
          <Route path="/app/paciente" component={AppPatient} />
          <Route path="/app/paciente/perfil" component={AppPatientProfile} />
          <Route path="/app/paciente/farmacia" component={AppPatientPharmacy} />
          <Route path="/app/paciente/consulta/:id" component={AppPatientConsultation} />
          <Route path="/app/medico" component={AppDoctor} />
          <Route path="/app/medico/consulta/:id" component={AppDoctorConsultation} />
          <Route path="/app/admin" component={AppAdmin} />
          <Route path="/app/notificacoes" component={AppNotifications} />

          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <DemoProvider>
          <Router />
          <Toaster position="top-right" richColors />
        </DemoProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
