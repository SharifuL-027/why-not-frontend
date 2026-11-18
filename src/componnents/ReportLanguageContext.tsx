import { createContext, useContext, type Dispatch, type SetStateAction } from "react";

export type ReportLanguage = "en" | "bn";

export const ReportLanguageContext = createContext<{
  language: ReportLanguage;
  setLanguage: Dispatch<SetStateAction<ReportLanguage>>;
} | null>(null);

export function useReportLanguage() {
  return useContext(ReportLanguageContext);
}
