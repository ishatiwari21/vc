export type Stage = "Pre-Seed" | "Seed" | "Series A" | "Series B+";

export interface Company {
  id: string;
  name: string;
  domain: string;
  stage: Stage;
  sector: string;
  country: string;
  raised: string;
  employees: string;
  founded: number;
  score: number;
  tags: string[];
  description: string;
  signals: string[];
  website: string;
}

export interface EnrichmentResult {
  summary: string;
  whatTheyDo: string[];
  keywords: string[];
  signals: { icon: string; label: string; strength: "High" | "Medium" | "Low" }[];
  thesisScore: {
    total: number;
    breakdown: Record<string, number>;
  };
  sources: { url: string; scraped: string; label: string }[];
  cachedAt: string;
  fromCache?: boolean;
}

export interface SavedList {
  id: string;
  name: string;
  companies: Company[];
  created: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  sector: string;
  stage: string;
  tags: string;
  created: string;
  runCount: number;
  lastRun: string | null;
}

export const MOCK_COMPANIES: Company[] = [
  { id: "1", name: "Meridian AI", domain: "meridian.ai", stage: "Seed", sector: "AI Infrastructure", country: "USA", raised: "$4.2M", employees: "12-25", founded: 2023, score: 94, tags: ["LLM", "DevTools", "B2B"], description: "Unified observability layer for production LLM deployments. Tracks latency, cost, drift, and hallucination rates across model providers.", signals: ["Active hiring: ML Engineers", "Launched v2 last month", "YC W24 batch"], website: "https://meridian.ai" },
  { id: "2", name: "Synthos", domain: "synthos.io", stage: "Pre-Seed", sector: "BioTech", country: "UK", raised: "$1.8M", employees: "1-10", founded: 2024, score: 87, tags: ["Genomics", "Drug Discovery", "AI"], description: "AI-native platform for de novo protein synthesis prediction. Reduces wet-lab iteration cycles by 10x for pharma researchers.", signals: ["Published Nature paper", "Partnered with AstraZeneca"], website: "https://synthos.io" },
  { id: "3", name: "FluxGrid", domain: "fluxgrid.com", stage: "Series A", sector: "Climate Tech", country: "Germany", raised: "$18M", employees: "50-100", founded: 2021, score: 79, tags: ["Energy", "Grid", "SaaS"], description: "Real-time energy grid balancing software for distributed renewable assets. Deployed across 3 European TSOs.", signals: ["Series A led by Breakthrough Energy"], website: "https://fluxgrid.com" },
  { id: "4", name: "Nomi Health", domain: "nominhealth.com", stage: "Seed", sector: "HealthTech", country: "USA", raised: "$6.5M", employees: "25-50", founded: 2022, score: 82, tags: ["Healthcare", "AI", "Claims"], description: "AI-powered medical claims automation for self-insured employers. Reduces administrative overhead by 60%.", signals: ["100+ enterprise pilots", "Featured in Forbes 30u30"], website: "https://nominhealth.com" },
  { id: "5", name: "Stealth Robotics", domain: "stealthrobotics.dev", stage: "Pre-Seed", sector: "Robotics", country: "USA", raised: "$900K", employees: "1-10", founded: 2024, score: 91, tags: ["Robots", "Manufacturing", "Edge AI"], description: "Low-cost dexterous manipulation system for light industrial assembly. Hardware + embedded AI, no cloud dependency.", signals: ["Filed 2 patents", "Ex-DeepMind founders"], website: "https://stealthrobotics.dev" },
  { id: "6", name: "Carta Luna", domain: "cartaluna.com", stage: "Seed", sector: "FinTech", country: "Brazil", raised: "$3.1M", employees: "12-25", founded: 2023, score: 75, tags: ["Payments", "Latam", "SMB"], description: "Cross-border payment rails for SMBs across Latam. Settles in local currency, 2-hour clearing time.", signals: ["10k+ SMB signups", "Partnered with Nubank"], website: "https://cartaluna.com" },
  { id: "7", name: "Volant", domain: "volant.aero", stage: "Series A", sector: "Aerospace", country: "France", raised: "$22M", employees: "50-100", founded: 2020, score: 68, tags: ["eVTOL", "UAM", "Defense"], description: "Urban air mobility platform targeting cargo-first routes in EU. EASA certification expected Q3 2025.", signals: ["EASA phase 2 complete"], website: "https://volant.aero" },
  { id: "8", name: "Archon", domain: "archon.build", stage: "Pre-Seed", sector: "Dev Tools", country: "Canada", raised: "$750K", employees: "1-10", founded: 2024, score: 89, tags: ["DevTools", "AI", "Open Source"], description: "AI-native CI/CD pipeline that auto-diagnoses test failures and suggests fixes. OSS core, cloud hosted.", signals: ["2.4k GitHub stars in 3 weeks", "Active Discord (800+)"], website: "https://archon.build" },
  { id: "9", name: "Helion Data", domain: "heliondata.io", stage: "Seed", sector: "Data Infrastructure", country: "USA", raised: "$5.0M", employees: "12-25", founded: 2023, score: 85, tags: ["Data", "Privacy", "Enterprise"], description: "Federated data collaboration platform that enables joint analytics without raw data sharing. HIPAA + SOC2.", signals: ["3 Fortune 500 POCs", "Ex-Palantir, ex-Databricks team"], website: "https://heliondata.io" },
  { id: "10", name: "Prism Ops", domain: "prismops.ai", stage: "Pre-Seed", sector: "AI Infrastructure", country: "USA", raised: "$1.2M", employees: "1-10", founded: 2024, score: 77, tags: ["MLOps", "Inference", "B2B"], description: "Dynamic inference routing that reduces LLM API spend by 40% via smart model cascading and caching.", signals: ["In YC application process", "50 beta users"], website: "https://prismops.ai" },
  { id: "11", name: "Verdant", domain: "verdant.ag", stage: "Seed", sector: "AgTech", country: "India", raised: "$2.8M", employees: "25-50", founded: 2022, score: 72, tags: ["Agriculture", "IoT", "Satellite"], description: "Precision farming platform combining satellite imagery with IoT soil sensors for crop yield optimization.", signals: ["30k+ farmers onboarded", "Series A conversations started"], website: "https://verdant.ag" },
  { id: "12", name: "Phalanx Security", domain: "phalanx.io", stage: "Seed", sector: "CyberSecurity", country: "Israel", raised: "$7.0M", employees: "12-25", founded: 2023, score: 88, tags: ["Security", "AI", "Enterprise"], description: "AI red-teaming platform that continuously probes enterprise systems for novel attack vectors.", signals: ["SOC2 Type II", "First DoD contract signed"], website: "https://phalanx.io" },
];

export const SECTORS = [...new Set(MOCK_COMPANIES.map((c) => c.sector))];
export const STAGES: Stage[] = ["Pre-Seed", "Seed", "Series A", "Series B+"];
