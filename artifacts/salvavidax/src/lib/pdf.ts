import jsPDF from "jspdf";

export function generatePrescriptionPdf(prescription: any): Blob {
  const doc = new jsPDF();
  
  doc.setFontSize(22);
  doc.text("SalvaVidaX — Receita Médica", 20, 20);
  
  doc.setFontSize(12);
  doc.text(`Data: ${new Date().toLocaleDateString()}`, 20, 30);
  
  doc.text(`Paciente: ${prescription.patientName}`, 20, 45);
  doc.text(`Médico: ${prescription.doctorName}`, 20, 55);
  
  doc.setFontSize(16);
  doc.text("Prescrição", 20, 75);
  
  doc.setFontSize(12);
  doc.text(`Medicamento: ${prescription.medication}`, 20, 90);
  doc.text(`Dosagem: ${prescription.dosage}`, 20, 100);
  doc.text(`Instruções: ${prescription.instructions}`, 20, 110);
  
  doc.text("___________________________", 20, 150);
  doc.text("Assinatura do Médico", 20, 160);
  
  return doc.output("blob");
}

export function downloadPrescriptionPdf(prescription: any) {
  const blob = generatePrescriptionPdf(prescription);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `receita-${prescription.id}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}