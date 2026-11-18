export type ReportLanguage = "en" | "bn";
export type GraphType = "hexagon" | "donut-4" | "donut-6" | "donut-7" | "venn";

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface ReportConfig {
  id: string;
  graph: {
    type: GraphType;
    centerText: LocalizedText;
    segments: LocalizedText[];
    colors: string[];
  };
  coverPage: {
    subtitle: LocalizedText;
    title: LocalizedText;
    region?: LocalizedText;
    tagline?: LocalizedText;
    infoBox: {
      labels: LocalizedText[];
      values: string[];
    };
  };
  aboutPage: {
    title: LocalizedText;
    quote: LocalizedText;
    paragraphs: LocalizedText[];
    sidebar: {
      title: LocalizedText;
      items: LocalizedText[];
    };
    infoCard: {
      title: LocalizedText;
      items: LocalizedText[];
    };
    usageCard: {
      title: LocalizedText;
      description: LocalizedText;
    };
  };
}

export interface ReportDynamicData {
  name?: string;
  date?: string;
  reportId?: string;
  reference?: string;
  infoValues?: string[];
}
