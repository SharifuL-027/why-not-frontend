import { AM_BANDS, AM_DOMAINS } from "../componnents/ADMIN/AmBattery/Aminstrumentmeta";
import results from "./sampleResults.json";

/** Demo data for the public sample reports. No real respondent is used. */

const SAMPLE_NAME = "নমুনা উত্তরদাতা (Sample)";
const SAMPLE_EMAIL = "sample@example.com";

/** FADSS and PCS-BD: made-up answers scored once with the server's own scoring rules. */
const response = (personalInfo: Record<string, string>) => ({
  submittedAt: new Date().toISOString(),
  personalInfo: { name: SAMPLE_NAME, email: SAMPLE_EMAIL, ...personalInfo },
});
export const SAMPLE_FADSS = { result: results.fadss, response: response({ age: "25–34", gender: "Female" }) };
export const SAMPLE_PCS = { result: results.pcs, response: response({ age: "35–44", gender: "Male" }) };

/** Selection & Recruitment: the standard eight domains. */
const DOMAIN_SCORES: Record<string, number> = { D1: 76, D2: 68, D3: 72, D4: 81, D5: 58, D6: 84, D7: 63, D8: 88 };

export const SAMPLE_SELECTION = {
  paymentRequired: false,
  assignedForm: "A",
  candidateInfo: { name: SAMPLE_NAME, position: "Assistant Manager", organisation: "Sample Organisation" },
  result: {
    fitStatement: "Well suited",
    convergenceFlag: "consistent",
    needsManualReview: false,
    domainResults: Object.fromEntries(
      AM_DOMAINS.map((d) => {
        const score = DOMAIN_SCORES[d.key] ?? 65;
        return [
          d.key,
          {
            key: d.key,
            name_bn: d.name_bn,
            name_en: d.name_en,
            cluster: d.cluster,
            scored: true,
            score,
            percentile: score,
            band: AM_BANDS.find((b) => score >= b.min && score <= b.max),
          },
        ];
      })
    ),
  },
};

/** Intelligence: 13 of 20 correct, shown under the chosen test's own name. */
export const sampleIq = (quizName: { bn?: string; en?: string }) => ({
  paymentRequired: false,
  quizName,
  candidateInfo: { name: SAMPLE_NAME, email: SAMPLE_EMAIL, institution: "Sample School" },
  result: { score: 13, total: 20, percentage: 65, details: [] },
});
