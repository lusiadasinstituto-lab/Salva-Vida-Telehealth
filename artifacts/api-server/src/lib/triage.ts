type Match = { specialty: string; advice: string };

const RULES: Array<{ keywords: string[]; specialty: string; advice: string }> =
  [
    {
      keywords: ["cabeça", "enxaqueca", "tontura", "tonturas", "vertigem", "neuro"],
      specialty: "Neurologia",
      advice:
        "Os sintomas que descreveu sugerem uma avaliação neurológica. Repouse num ambiente calmo enquanto aguarda a consulta.",
    },
    {
      keywords: ["coração", "peito", "pressão", "palpitação", "palpitações", "cardio"],
      specialty: "Cardiologia",
      advice:
        "Sintomas no peito devem ser avaliados com brevidade. Evite esforço físico até falar com o médico.",
    },
    {
      keywords: ["estômago", "barriga", "vómito", "diarreia", "náusea", "gastro"],
      specialty: "Gastroenterologia",
      advice:
        "Mantenha-se hidratado com pequenos goles de água. Evite alimentos pesados.",
    },
    {
      keywords: ["pele", "borbulha", "alergia", "comichão", "erupção", "dermato"],
      specialty: "Dermatologia",
      advice:
        "Não aplique cremes sem orientação. Tire fotografias da área afetada para mostrar ao médico.",
    },
    {
      keywords: ["criança", "filho", "filha", "bebé", "pediatra"],
      specialty: "Pediatria",
      advice:
        "Verifique a temperatura e hidratação da criança. Mantenha-a confortável.",
    },
    {
      keywords: ["mulher", "menstrua", "gravid", "ginec", "ovário"],
      specialty: "Ginecologia",
      advice:
        "Anote a data do último ciclo e quaisquer sintomas associados antes da consulta.",
    },
    {
      keywords: ["urina", "rim", "bexiga", "uro"],
      specialty: "Urologia",
      advice: "Aumente a ingestão de água e evite reter urina.",
    },
    {
      keywords: ["respira", "tosse", "asma", "pulmão", "pneumo"],
      specialty: "Pneumologia",
      advice:
        "Procure um espaço arejado. Se tiver inalador prescrito, mantenha-o por perto.",
    },
    {
      keywords: ["ansiedade", "depressão", "stress", "psic", "triste"],
      specialty: "Psicologia",
      advice:
        "Respire profundamente. A consulta vai ajudar a estruturar o que está a sentir.",
    },
    {
      keywords: ["dente", "boca", "gengiva", "denta"],
      specialty: "Odontologia",
      advice: "Evite alimentos muito quentes ou frios até à consulta.",
    },
    {
      keywords: ["olho", "visão", "oftalmo"],
      specialty: "Oftalmologia",
      advice: "Evite ecrãs e luz forte enquanto aguarda.",
    },
    {
      keywords: ["osso", "fratura", "articula", "ortop", "joelho", "tornozelo"],
      specialty: "Ortopedia",
      advice: "Imobilize a área afetada e evite carga até à avaliação.",
    },
  ];

export function triageSymptom(text: string): Match {
  const lower = text.toLowerCase();
  for (const rule of RULES) {
    if (rule.keywords.some((k) => lower.includes(k))) {
      return { specialty: rule.specialty, advice: rule.advice };
    }
  }
  return {
    specialty: "Clínica Geral",
    advice:
      "Vamos começar por uma avaliação geral. Descreva ao médico tudo o que sente, mesmo o que pareça pouco importante.",
  };
}
