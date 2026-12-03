import axios from "axios";
import adminAxios from "./adminAxios";
import { proofHeaders, type PaymentProof } from "./payments";

/**
 * Admin-built ("custom") assessments. The API still lives under /coming-soon
 * because these replaced the old "Coming Soon" cards.
 */

export interface Bilingual {
  bn: string;
  en?: string;
}

export interface ResultBand {
  id?: string;
  min: number;
  max: number;
  label: Bilingual;
  description?: Bilingual;
}

export interface CustomQuestion {
  id?: string;
  text_bn: string;
  text_en?: string;
}

export interface CustomCategory {
  id?: string;
  name: Bilingual;
  description?: Bilingual;
  questions: CustomQuestion[];
  bands: ResultBand[];
}

export interface AuthorCredit {
  name?: string;
  title?: Bilingual;
  bio?: Bilingual;
}

export interface CustomAssessment {
  _id: string;
  slug: string;
  name: Bilingual;
  description?: Bilingual;
  coverImage?: string;
  price: number;
  status: "draft" | "published";
  author?: AuthorCredit;
  scaleLabels: Bilingual[];
  categories: CustomCategory[];
  totalBands: ResultBand[];
  /** What still stops publishing (empty = ready). */
  problems?: string[];
  questionCount?: number;
  responseCount?: number;
  createdAt?: string;
}

export interface CustomMeta {
  nameBn?: string;
  nameEn?: string;
  descBn?: string;
  descEn?: string;
  price?: number;
  authorName?: string;
  authorTitleBn?: string;
  authorTitleEn?: string;
  authorBioBn?: string;
  authorBioEn?: string;
  scaleLabels?: Bilingual[];
}

export interface CustomPublicItem {
  _id: string;
  slug: string;
  name: Bilingual;
  description?: Bilingual;
  coverImage?: string;
  price: number;
  questionCount: number;
  categoryCount: number;
}

export interface CustomDetails {
  slug: string;
  name: Bilingual;
  description?: Bilingual;
  coverImage?: string;
  price: number;
  author?: AuthorCredit;
  questionCount: number;
  categories: { id: string; name: Bilingual; description?: Bilingual; questionCount: number }[];
}

export interface CustomForTaking {
  slug: string;
  name: Bilingual;
  coverImage?: string;
  price: number;
  scaleLabels: Bilingual[];
  categories: { id: string; name: Bilingual; questions: { id: string; text_bn: string; text_en?: string }[] }[];
}

export interface ScoredBand {
  label: Bilingual;
  description?: Bilingual;
}

export interface CustomResult {
  responseId: string;
  slug: string;
  name: Bilingual;
  coverImage?: string;
  author?: AuthorCredit;
  lang: "bn" | "en";
  participant: { name?: string; age?: string; gender?: string };
  submittedAt?: string;
  result: {
    total: number;
    max: number;
    percentage: number;
    band?: ScoredBand | null;
    categories: {
      id: string;
      name: Bilingual;
      description?: Bilingual;
      score: number;
      max: number;
      percentage: number;
      questionCount: number;
      band?: ScoredBand | null;
    }[];
  };
}

export interface CustomResponseRow {
  _id: string;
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
    throw err;
  }
  return res.data;
}

function metaForm(meta: CustomMeta, cover?: File | null, removeCover?: boolean) {
  const form = new FormData();
  for (const [k, v] of Object.entries(meta)) {
    if (v === undefined) continue;
    form.append(k, k === "scaleLabels" ? JSON.stringify(v) : String(v));
  }
  if (cover) form.append("cover", cover);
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

export const fetchCustomDetails = (slug: string) =>
  unwrap<CustomDetails>(publicAxios.get(`/coming-soon/${encodeURIComponent(slug)}`));

/** A paid assessment needs a payment proof; without one the server answers 402. */
export const fetchCustomForTaking = (slug: string, proof?: PaymentProof | null) =>
  unwrap<CustomForTaking>(
    publicAxios.get(`/coming-soon/${encodeURIComponent(slug)}/take`, { headers: proofHeaders(proof || null) })
  );

export const submitCustomResponse = (
  slug: string,
  payload: {
    answers: Record<string, number>;
    participantInfo: Record<string, string>;
    consentAck: boolean;
    consentVersion?: string;
    lang: "bn" | "en";
    payment?: PaymentProof | null;
  }
) => unwrap<{ responseId: string }>(publicAxios.post(`/coming-soon/${encodeURIComponent(slug)}/submit`, payload));

export const fetchCustomResult = (responseId: string) =>
  unwrap<CustomResult>(publicAxios.get(`/coming-soon/result/${encodeURIComponent(responseId)}`));

/* ---------------- Admin ---------------- */

export const fetchCustomAdminList = () => unwrap<CustomAssessment[]>(adminAxios.get("/coming-soon/admin"));

export const fetchCustomAdmin = (slug: string) =>
  unwrap<CustomAssessment>(adminAxios.get(`/coming-soon/admin/${slug}`));

export const createCustom = (slug: string, meta: CustomMeta, cover?: File | null) => {
  const form = metaForm(meta, cover);
  form.append("slug", slug);
  return unwrap<CustomAssessment>(adminAxios.post("/coming-soon/admin", form));
};

export const updateCustomMeta = (slug: string, meta: CustomMeta, cover?: File | null, removeCover?: boolean) =>
  unwrap<CustomAssessment>(adminAxios.patch(`/coming-soon/admin/${slug}`, metaForm(meta, cover, removeCover)));

export const updateCustomContent = (slug: string, content: { categories: CustomCategory[]; totalBands: ResultBand[] }) =>
  unwrap<CustomAssessment>(adminAxios.put(`/coming-soon/admin/${slug}/content`, content));

export const setCustomStatus = (slug: string, status: "draft" | "published") =>
  unwrap<CustomAssessment>(adminAxios.patch(`/coming-soon/admin/${slug}/status`, { status }));

export const deleteCustom = (slug: string) => unwrap<any>(adminAxios.delete(`/coming-soon/admin/${slug}`));

export const fetchCustomResponses = (slug: string) =>
  unwrap<CustomResponseRow[]>(adminAxios.get(`/coming-soon/admin/${slug}/responses`));

export const resendCustomEmail = (responseId: string) =>
  unwrap<{ message: string }>(adminAxios.post(`/coming-soon/admin/responses/${responseId}/resend-email`));
