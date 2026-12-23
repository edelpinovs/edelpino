import type { Locale } from "@/i18n/config";

// Professional profile shown on the home and experience pages.
// Content, not interface text: each language has its own version.

export interface Job {
  period: string;
  role: string;
  org: string;
  detail?: string;
}

export interface Study {
  period: string;
  title: string;
  org: string;
  detail?: string;
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export interface OtherProject {
  name: string;
  summary: string;
  demo?: string;
  repo?: string;
}

export interface Profile {
  headline: string;
  about: string[];
  location: string;
  lookingFor: string;
  jobs: Job[];
  studies: Study[];
  certifications: string[];
  skills: SkillGroup[];
  languages: string[];
  otherProjects: OtherProject[];
}

const skillItems = {
  languages: ["TypeScript", "JavaScript", "SQL", "C# / .NET", "Swift"],
  apps: ["Next.js", "React", "NestJS", "SwiftUI + MapKit", ".NET"],
  data: ["PostgreSQL", "Prisma", "Supabase"],
  devops: ["Vercel", "GitHub Actions", "CI/CD", "Docker", "Azure"],
  quality: ["SDET", "Playwright", "Vitest", "ISO/IEC 25010"],
  ai: ["Claude Code", "Agent skills", "MCP"],
  management: ["Scrum", "BPMS", "CRM", "CXM"],
};

export const profiles: Record<Locale, Profile> = {
  es: {
    headline: "Ingeniero de software · Líder técnico y DevOps",
    about: [
      "Soy ingeniero informático y maestro en servicios telemáticos, con más de 20 años en tecnologías de la información.",
      "Hoy lidero un equipo Scrum de 8 personas en CUValles (Universidad de Guadalajara), donde también soy responsable de DevOps. Mi enfoque actual es la ingeniería de IA, los sistemas agénticos y la tecnología aplicada al negocio.",
    ],
    location: "Guadalajara, México (UTC−6)",
    lookingFor:
      "Busco un rol remoto con horario flexible en ingeniería de software, DevOps, automatización de pruebas o ingeniería de IA.",
    jobs: [
      {
        period: "2026 – hoy",
        role: "Líder técnico y DevOps",
        org: "CUValles, Universidad de Guadalajara",
        detail: "Plataforma de Gestión de la Producción Científica, equipo Scrum de 8 personas.",
      },
      {
        period: "Hoy",
        role: "Desarrollador full-stack independiente",
        org: "Proyectos propios y para clientes",
      },
      {
        period: "2021 – 2025",
        role: "Gerente de Ventas y Marketing Digital",
        org: "Suchel Proquimia S.A.",
        detail: "IA aplicada a la analítica predictiva de ventas.",
      },
      {
        period: "2019 – 2020",
        role: "Especialista de soporte de TI y desarrollador backend .NET",
        org: "General Software Inc. (EE. UU.)",
      },
      {
        period: "2016 – 2019",
        role: "Consultor tecnológico y SDET (remoto)",
        org: "Liberty Power (EE. UU.)",
      },
      {
        period: "2007 – 2021",
        role: "Director creativo y desarrollador full-stack",
        org: "AS Design Group",
      },
      {
        period: "2006 – 2012",
        role: "Director de TI y profesor",
        org: "Instituto Superior de Diseño, La Habana",
      },
    ],
    studies: [
      {
        period: "2026 – 2028",
        title: "Maestría en Ingeniería de Software (en curso)",
        org: "CUValles, Universidad de Guadalajara",
        detail: "Beca SECIHTI.",
      },
      { period: "2012", title: "Maestría en Servicios Telemáticos", org: "CUJAE, La Habana" },
      { period: "2006", title: "Ingeniería Informática", org: "CUJAE, La Habana" },
    ],
    certifications: [
      "Anthropic (2026): Claude Code 101, Claude 101, Claude Code in Action e Introduction to Agent Skills.",
      "CPFIA (ATDT, INFOTEC, SECIHTI): curso propedéutico de IA aprobado en 2026.",
      "Revisor de artículos en CIARP 2026, 29.º Congreso Iberoamericano de Reconocimiento de Patrones.",
    ],
    skills: [
      { name: "Lenguajes", items: skillItems.languages },
      { name: "Frontend y backend", items: skillItems.apps },
      { name: "Datos", items: skillItems.data },
      { name: "DevOps y nube", items: skillItems.devops },
      { name: "Calidad", items: skillItems.quality },
      { name: "IA", items: [...skillItems.ai, "Analítica predictiva"] },
      { name: "Gestión", items: skillItems.management },
    ],
    languages: ["Español (nativo)", "Inglés (profesional)"],
    otherProjects: [
      {
        name: "SSAT",
        summary:
          "Simulador del portal del SAT para estudiantes de contaduría, con motor de reglas, calculadoras de ISR e IVA y acuses en PDF.",
        demo: "https://ssat-cuvalles.vercel.app",
        repo: "https://github.com/edelpinovs/ssat",
      },
      {
        name: "MacroBús GDL",
        summary:
          "App iOS para la red SITEUR/Macrobús de Guadalajara, con GPS, alertas de proximidad y notificaciones.",
      },
    ],
  },
  en: {
    headline: "Software engineer · Tech lead and DevOps",
    about: [
      "I am a computer engineer with a master's in telematics services and more than 20 years in information technology.",
      "Today I lead an 8-person Scrum team at CUValles (University of Guadalajara), where I also own DevOps. My current focus is AI engineering, agentic systems and technology applied to business.",
    ],
    location: "Guadalajara, Mexico (UTC−6)",
    lookingFor:
      "I am looking for a remote role with flexible hours in software engineering, DevOps, test automation or AI engineering.",
    jobs: [
      {
        period: "2026 – now",
        role: "Tech lead and DevOps",
        org: "CUValles, University of Guadalajara",
        detail: "Scientific Output Management Platform, 8-person Scrum team.",
      },
      { period: "Now", role: "Independent full-stack developer", org: "Own and client projects" },
      {
        period: "2021 – 2025",
        role: "Sales and Digital Marketing Manager",
        org: "Suchel Proquimia S.A.",
        detail: "AI applied to predictive sales analytics.",
      },
      {
        period: "2019 – 2020",
        role: "IT support specialist and .NET backend developer",
        org: "General Software Inc. (USA)",
      },
      {
        period: "2016 – 2019",
        role: "Technology consultant and SDET (remote)",
        org: "Liberty Power (USA)",
      },
      {
        period: "2007 – 2021",
        role: "Creative director and full-stack developer",
        org: "AS Design Group",
      },
      {
        period: "2006 – 2012",
        role: "IT director and lecturer",
        org: "Higher Institute of Design, Havana",
      },
    ],
    studies: [
      {
        period: "2026 – 2028",
        title: "Master's in Software Engineering (in progress)",
        org: "CUValles, University of Guadalajara",
        detail: "SECIHTI scholarship.",
      },
      { period: "2012", title: "Master's in Telematics Services", org: "CUJAE, Havana" },
      { period: "2006", title: "Computer Engineering", org: "CUJAE, Havana" },
    ],
    certifications: [
      "Anthropic (2026): Claude Code 101, Claude 101, Claude Code in Action and Introduction to Agent Skills.",
      "CPFIA (ATDT, INFOTEC, SECIHTI): AI preparatory course passed in 2026.",
      "Paper reviewer at CIARP 2026, 29th Iberoamerican Congress on Pattern Recognition.",
    ],
    skills: [
      { name: "Languages", items: skillItems.languages },
      { name: "Frontend and backend", items: skillItems.apps },
      { name: "Data", items: skillItems.data },
      { name: "DevOps and cloud", items: skillItems.devops },
      { name: "Quality", items: skillItems.quality },
      { name: "AI", items: [...skillItems.ai, "Predictive analytics"] },
      { name: "Management", items: skillItems.management },
    ],
    languages: ["Spanish (native)", "English (professional)"],
    otherProjects: [
      {
        name: "SSAT",
        summary:
          "Simulator of Mexico's SAT tax portal for accounting students, with a rules engine, income tax and VAT calculators and PDF receipts.",
        demo: "https://ssat-cuvalles.vercel.app",
        repo: "https://github.com/edelpinovs/ssat",
      },
      {
        name: "MacroBús GDL",
        summary:
          "iOS app for Guadalajara's SITEUR/Macrobús transit network, with GPS, proximity alerts and notifications.",
      },
    ],
  },
};
