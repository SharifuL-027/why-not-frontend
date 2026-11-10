export type CfiBdLang = "en" | "bn";

export interface CfiBdOccupation {
  name: string;
  nameBn?: string;
  score: number;
  band: string;
  bandBn?: string;
  cluster: string;
}

export interface CfiBdCrossSkill {
  key: string;
  en?: string;
  bn?: string;
  label_en?: string;
  label_bn?: string;
}

export interface CfiBdResource {
  name: string;
  access: string;
  accessBn?: string;
  use: string;
  useBn?: string;
}

export interface CfiBdReportData {
  instrumentSlug: "cfi-bd";
  reportNumber: string;
  participantName: string;
  date: string;
  hollandCode: string[];
  typeLabels: Record<string, { en: string; bn: string }>;
  interest: Record<string, number>;
  confidence: Record<string, number>;
  values: Record<string, number>;
  occupations: CfiBdOccupation[];
  training: Array<{ title: string; titleBn?: string; provider: string; duration: string }>;
  crossCuttingSkills: CfiBdCrossSkill[];
  pathways: Array<{ step: string; stepBn?: string; route: string; routeBn?: string; institution: string; institutionBn?: string }>;
  subjects: Array<{ subject: string; subjectBn?: string; entry: string; entryBn?: string; leads: string; leadsBn?: string }>;
  resources: { courses: CfiBdResource[]; youtube: CfiBdResource[] };
  activities: Array<{ type: string; typeBn?: string; recommendation: string; recommendationBn?: string }>;
  preferences: Array<{ trait: string; traitBn?: string; tendency: string; tendencyBn?: string }>;
  international: Array<{ title: string; titleBn?: string; authority: string; scope: string; scopeBn?: string }>;
  scholarships: Array<{ name: string; nameBn?: string; where: string; whereBn?: string; note: string; noteBn?: string }>;
  gaps: Array<{ type: string; gap: number }>;
  clarity: number;
  consistency: number;
  clarityVerdict: string;
  strengthenNow: { en: string[]; bn: string[] };
  occupationCount: number;
  partAConfigured: number;
  partATotal: number;
  matchWeights: { interest: 45; confidence: 30; values: 25 };
}
