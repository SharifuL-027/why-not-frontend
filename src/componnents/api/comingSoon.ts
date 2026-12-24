import axios from "axios";
import adminAxios from "./adminAxios";
import { proofHeaders, type PaymentProof } from "./payments";
import { compressImage } from "./compressImage";

/**
 * Admin-built ("custom") assessments. The API still lives under /coming-soon
 * because these replaced the old "Coming Soon" cards.
 */

export interface Bilingual {
  bn: string;
  en?: string;
}

export type LevelColour = "green" | "yellow" | "red";
export type ScoreMethod = "sum" | "average";
export type ScoreDisplay = "raw" | "percentage";
export type CustomStatus = "draft" | "published" | "inactive";

/** A result level: a score range with its texts. `description` is the interpretation. */
export interface ResultBand {
  id?: string;
  min: number;
  max: number;
  label: Bilingual;
  description?: Bilingual;
  suggestions?: Bilingual;
  colour?: LevelColour;
}

export interface CustomQuestion {
  id?: string;
  number: number;
  text_bn: string;
  text_en?: string;
  reverse?: boolean;
}

export interface CustomCategory {
  id?: string;
  name: Bilingual;
  description?: Bilingual;
  questions: CustomQuestion[];
  bands: ResultBand[];
  includeInTotal?: boolean;
}

export interface AuthorCredit {
  name?: string;
  title?: Bilingual;
  bio?: Bilingual;
}

export interface ScoringSettings {
  subscaleMethod: ScoreMethod;
  showTotal: boolean;
  totalMethod: ScoreMethod;
  display: ScoreDisplay;
}

export interface RangeCheckCard {
  key: string;
  name: Bilingual;
  min: number;
  max: number;
  problems: string[];
}

export interface RangeCheck {
  ok: boolean;
  cards: RangeCheckCard[];
}

export interface CustomAssessment {
  _id: string;
  slug: string;
  name: Bilingual;
  shortDescription: Bilingual;
  description: Bilingual;
  instructions: Bilingual;
  consentRequired: boolean;
  timeMinutes: number;
  coverImage?: string;
  price: number;
  status: CustomStatus;
  author?: AuthorCredit;
  scalePoints: 4 | 5;
  scaleLabels: Bilingual[];
  hasSubscales: boolean;
  categories: CustomCategory[];
  scoring: ScoringSettings;
  totalBands: ResultBand[];
  version: number;
  publishedAt?: string;
  testRunAt?: string;
  rangeCheck: RangeCheck;
  /** What still stops publishing (empty = ready). */
  problems: string[];
  /** Set when a save moved a published scale back to draft. */
  notice?: string;
  questionCount?: number;
  responseCount?: number;
  createdAt?: string;
}

export type CustomListRow = Pick<CustomAssessment, "_id" | "slug" | "name" | "coverImage" | "price" | "status" | "version" | "scalePoints" | "questionCount" | "responseCount" | "createdAt">;

export interface CustomMeta {
  nameBn?: string;
  nameEn?: string;
  shortBn?: string;
  shortEn?: string;
  descBn?: string;
  descEn?: string;
  instrBn?: string;
  instrEn?: string;
  consentRequired?: boolean;
  timeMinutes?: number;
  price?: number;
  authorName?: string;
  authorTitleBn?: string;
  authorTitleEn?: string;
  authorBioBn?: string;
  authorBioEn?: string;
  scalePoints?: number;
  scaleLabels?: Bilingual[];
}

export interface CustomPublicItem {
  _id: string;
  slug: string;
  name: Bilingual;
  shortDescription?: Bilingual;
  description?: Bilingual;
  coverImage?: string;
  price: number;
  timeMinutes?: number;
  questionCount: number;
  categoryCount: number;
}

export interface CustomDetails {
  slug: string;
  name: Bilingual;
  shortDescription?: Bilingual;
  description?: Bilingual;
  instructions?: Bilingual;
  consentRequired: boolean;
  timeMinutes: number;
  coverImage?: string;
  price: number;
  author?: AuthorCredit;
  scalePoints: number;
  hasSubscales: boolean;
  questionCount: number;
  isTest?: boolean;
  categories: { id: string; name: Bilingual; description?: Bilingual; questionCount: number }[];
}

export interface CustomForTaking {
  slug: string;
  name: Bilingual;
  coverImage?: string;
  price: number;
  isTest?: boolean;
  scalePoints: number;
  scaleLabels: Bilingual[];
  /** Sorted by question number. */
  questions: { id: string; number: number; text_bn: string; text_en?: string; category?: Bilingual }[];
}

export interface ScoredBand {
  label: Bilingual;
  description?: Bilingual;
  suggestions?: Bilingual;
  colour?: LevelColour;
}

export interface CustomResultCategory {
  id: string;
  name: Bilingual;
  description?: Bilingual;
  includeInTotal?: boolean;
  score: number;
  min?: number;
  max: number;
  percentage: number;
  questionCount: number;
  band?: ScoredBand | null;
}

export interface CustomResult {
  responseId: string;
  slug: string;
  name: Bilingual;
  introduction?: Bilingual;
  reportNo?: string;
  isTest?: boolean;
  coverImage?: string;
  author?: AuthorCredit;
  lang: "bn" | "en";
  participant: { name?: string; age?: string; gender?: string };
  submittedAt?: string;
  result: {
    /** 2 = scored by the 5-page panel; older reports have only the plain fields. */
    format?: 2;
    scalePoints?: number;
    hasSubscales?: boolean;
    display?: ScoreDisplay;
    showTotal?: boolean;
    totalScore?: { score: number; min: number; max: number; percentage: number; questionCount: number; band?: ScoredBand | null } | null;
    total: number;
    max: number;
    percentage: number;
    band?: ScoredBand | null;
    categories: CustomResultCategory[];
  };
}

export interface CustomResponseRow {
  _id: string;
  reportNo?: string;
  isTest?: boolean;
  version?: number;
  participant: Record<string, string>;
  total?: number;
  max?: number;
  band?: Bilingual;
  paymentStatus: "free" | "paid";
  paymentTranId?: string;
  submittedAt: string;
  reportDeletedAt?: string;
  reportPath: string;
}

/** Text in the chosen language, falling back to the other one. */
export const tr = (b: Bilingual | undefined, lang: "bn" | "en") =>
  (lang === "en" ? b?.en || b?.bn : b?.bn || b?.en) || "";

async function unwrap<T>(promise: Promise<{ data: any; status: number }>): Promise<T> {
  const res = await promise;
  if (res.status >= 400) {
    const err: any = new Error(res.data?.message || "কিছু একটা সমস্যা হয়েছে।");
    err.status = res.status;
    err.paymentRequired = !!res.data?.paymentRequired;
    err.data = res.data;
    throw err;
  }
  return res.data;
}

async function metaForm(meta: CustomMeta, cover?: File | null, removeCover?: boolean) {
  const form = new FormData();
  for (const [k, v] of Object.entries(meta)) {
    if (v === undefined) continue;
    form.append(k, Array.isArray(v) ? JSON.stringify(v) : String(v));
  }
  if (cover) form.append("cover", await compressImage(cover));
  if (removeCover) form.append("removeCover", "true");
  return form;
}

/* ---------------- Public ---------------- */

const publicAxios = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  withCredentials: true,
  validateStatus: (s) => s >= 200 && s < 500,
});

export async function fetchCustomPublicList(): Promise<CustomPublicItem[]> {
  const data = await unwrap<{ items: CustomPublicItem[] }>(publicAxios.get("/coming-soon"));
  return data?.items || [];
}

const testQuery = (test?: boolean) => (test ? "?test=1" : "");

/** `test`: an admin's free test run (works on drafts; kept apart from real answers). */
export const fetchCustomDetails = (slug: string, test?: boolean) =>
  unwrap<CustomDetails>(publicAxios.get(`/coming-soon/${encodeURIComponent(slug)}${testQuery(test)}`));

/** A paid assessment needs a payment proof; without one the server answers 402. */
export const fetchCustomForTaking = (slug: string, proof?: PaymentProof | null, test?: boolean) =>
  unwrap<CustomForTaking>(
    publicAxios.get(`/coming-soon/${encodeURIComponent(slug)}/take${testQuery(test)}`, { headers: proofHeaders(proof || null) })
  );

export const submitCustomResponse = (
  slug: string,
  payload: {
    answers: Record<string, number>;
    participantInfo: Record<string, string>;
    consentAck: boolean;
    consentVersion?: string;
    scaleConsent?: boolean;
    lang: "bn" | "en";
    payment?: PaymentProof | null;
  },
  test?: boolean
) => unwrap<{ responseId: string }>(publicAxios.post(`/coming-soon/${encodeURIComponent(slug)}/submit${testQuery(test)}`, payload));

export const fetchCustomResult = (responseId: string) =>
  unwrap<CustomResult>(publicAxios.get(`/coming-soon/result/${encodeURIComponent(responseId)}`));

/** Demo report: made-up answers scored with this scale's own rules and texts. Nothing is saved. */
export const fetchCustomSample = (slug: string) =>
  unwrap<CustomResult>(publicAxios.get(`/coming-soon/${encodeURIComponent(slug)}/sample`));

/* ---------------- Admin ---------------- */

export const fetchCustomAdminList = () => unwrap<CustomListRow[]>(adminAxios.get("/coming-soon/admin"));

export const fetchCustomAdmin = (slug: string) =>
  unwrap<CustomAssessment>(adminAxios.get(`/coming-soon/admin/${slug}`));

export const createCustom = async (slug: string, meta: CustomMeta, cover?: File | null) => {
  const form = await metaForm(meta, cover);
  form.append("slug", slug);
  return unwrap<CustomAssessment>(adminAxios.post("/coming-soon/admin", form));
};

/** Page 1 · Details */
export const updateCustomMeta = async (slug: string, meta: CustomMeta, cover?: File | null, removeCover?: boolean) =>
  unwrap<CustomAssessment>(adminAxios.patch(`/coming-soon/admin/${slug}`, await metaForm(meta, cover, removeCover)));

/** Page 2 · Subscales & questions */
export const updateCustomQuestions = (slug: string, body: { hasSubscales: boolean; categories: CustomCategory[] }) =>
  unwrap<CustomAssessment>(adminAxios.put(`/coming-soon/admin/${slug}/questions`, body));

/** Page 3 · Scoring */
export const updateCustomScoring = (slug: string, body: ScoringSettings & { includeInTotal: Record<string, boolean> }) =>
  unwrap<CustomAssessment>(adminAxios.put(`/coming-soon/admin/${slug}/scoring`, body));

/** Page 4 · Results. Refused (400, with `data.rangeCheck`) unless every card passes the range check. */
export const updateCustomResults = (slug: string, body: { totalBands: ResultBand[]; subscaleBands: Record<string, ResultBand[]> }) =>
  unwrap<CustomAssessment>(adminAxios.put(`/coming-soon/admin/${slug}/results`, body));

export const setCustomStatus = (slug: string, status: CustomStatus) =>
  unwrap<CustomAssessment>(adminAxios.patch(`/coming-soon/admin/${slug}/status`, { status }));

export const duplicateCustom = (slug: string, newSlug: string) =>
  unwrap<CustomAssessment>(adminAxios.post(`/coming-soon/admin/${slug}/duplicate`, { slug: newSlug }));

export const deleteCustom = (slug: string) => unwrap<any>(adminAxios.delete(`/coming-soon/admin/${slug}`));

export const fetchCustomResponses = (slug: string, includeTests = false) =>
  unwrap<CustomResponseRow[]>(adminAxios.get(`/coming-soon/admin/${slug}/responses${includeTests ? "?tests=1" : ""}`));

export const resendCustomEmail = (responseId: string) =>
  unwrap<{ message: string }>(adminAxios.post(`/coming-soon/admin/responses/${responseId}/resend-email`));
