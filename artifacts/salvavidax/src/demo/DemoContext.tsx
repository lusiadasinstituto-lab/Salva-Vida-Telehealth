import React, { createContext, useContext, useState } from "react";
import { toast } from "sonner";

const initialDoctors = [
  { id: "d1", name: "Dr. Lwando Costa", specialty: "Clínica Geral", rating: 4.8, isOnline: true, photoUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=2070&auto=format&fit=crop" },
  { id: "d2", name: "Dra. Nádia Silva", specialty: "Pediatria", rating: 4.9, isOnline: false, photoUrl: "https://images.unsplash.com/photo-1594824436951-7f12bc55627a?q=80&w=1965&auto=format&fit=crop" },
  { id: "d3", name: "Dr. Mateus João", specialty: "Cardiologia", rating: 4.7, isOnline: true, photoUrl: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=2070&auto=format&fit=crop" },
  { id: "d4", name: "Dra. Inês Semedo", specialty: "Dermatologia", rating: 5.0, isOnline: true, photoUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=2070&auto=format&fit=crop" },
];

const initialVitals = [
  { id: "v1", type: "weight", value: 75, unit: "kg", recordedAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: "v2", type: "pressure", value: 120, valueExtra: 80, unit: "mmHg", recordedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: "v3", type: "heart_rate", value: 72, unit: "bpm", recordedAt: new Date().toISOString() },
];

const initialMeds = [
  { id: "m1", name: "Paracetamol 500mg", price: 1500, pharmacyId: "p1", pharmacyName: "Farmácia Central Luanda", stock: 50 },
  { id: "m2", name: "Ibuprofeno 400mg", price: 2000, pharmacyId: "p2", pharmacyName: "Farmácia Esperança", stock: 30 },
  { id: "m3", name: "Amoxicilina 500mg", price: 3500, pharmacyId: "p1", pharmacyName: "Farmácia Central Luanda", stock: 10 },
];

const DemoContext = createContext<any>(undefined);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [userRole, setUserRole] = useState<"patient" | "doctor" | "admin" | null>(null);
  const [doctors, setDoctors] = useState(initialDoctors);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [vitals, setVitals] = useState<any[]>(initialVitals);
  const [credits, setCredits] = useState(12000);
  const [medications, setMedications] = useState(initialMeds);
  const [orders, setOrders] = useState<any[]>([]);
  
  const login = (role: "patient" | "doctor" | "admin") => {
    setUserRole(role);
    toast.success(`Sessão iniciada como ${role === 'patient' ? 'Paciente' : role === 'doctor' ? 'Médico' : 'Administrador'} (Demo)`);
  };

  const logout = () => {
    setUserRole(null);
    setConsultations([]);
    setMessages([]);
    setPrescriptions([]);
    setOrders([]);
    toast.info("Sessão terminada");
  };

  return (
    <DemoContext.Provider value={{
      userRole, login, logout,
      doctors, setDoctors,
      consultations, setConsultations,
      messages, setMessages,
      prescriptions, setPrescriptions,
      vitals, setVitals,
      credits, setCredits,
      medications, setMedications,
      orders, setOrders
    }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used within DemoProvider");
  return context;
}