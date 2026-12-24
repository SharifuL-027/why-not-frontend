import axios from "axios";
import adminAxios from "./adminAxios";
import type {
  InstrumentListItem,
  InstrumentDetails,
  QuizInstrument,
  SubmitResponseResult,
} from "../types/instrument";
import { proofHeaders, type PaymentProof } from "./payments";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_BASE });

/**
 * Covers replaced by a file in public/covers. Keyed by the old stored URL, so
 * a cover set later from the admin panel still wins.
 */
const REPLACED_COVERS: Record<string, string> = {
  // PCS-BD (Parenting Capability Scale)
  "https://res.cloudinary.com/dpwuivub7/image/upload/v1796459931/fc1df6ae-b837-48c1-b4ed-b71c9a62e4b2_t8tq2t.jpg":
    "/covers/pcs-bd.jpg",
};

function withCover<T extends { coverImage?: string }>(inst: T): T {
  const cover = inst?.coverImage && REPLACED_COVERS[inst.coverImage];
  return cover ? { ...inst, coverImage: cover } : inst;
}

export async function fetchInstrumentList(): Promise<InstrumentListItem[]> {
  const res = await api.get("/instruments");
  return res.data.instruments.map(withCover);
}

export async function fetchInstrumentDetails(slug: string): Promise<InstrumentDetails> {
  const res = await api.get(`/instruments/${slug}/details`);
  return withCover(res.data.instrument);
}

/** With a payment proof, a paid test comes back unlocked (questions included). */
export async function fetchQuizConfig(slug: string, proof?: PaymentProof | null): Promise<QuizInstrument> {
  const res = await api.get(`/instruments/${slug}/quiz`, { headers: proofHeaders(proof || null) });
  return { ...res.data.instrument, locked: !!res.data.locked };
}

export async function submitAnswers(
  slug: string,
  answers: Record<string, any>,
  consentAck?: boolean,
  consentVersion?: string,
  personalInfo?: Record<string, any>,
  extra?: { researchConsent?: boolean; parentGuardianName?: string; payment?: PaymentProof | null }
): Promise<SubmitResponseResult> {
  const res = await api.post(`/instruments/${slug}/submit`, {
    answers,
    consentAck,
    consentVersion,
    personalInfo,
    researchConsent: !!extra?.researchConsent,
    parentGuardianName: extra?.parentGuardianName,
    payment: extra?.payment || undefined,
  });
  return res.data;
}

export async function fetchResult(responseId: string) {
  const res = await api.get(`/instruments/response/${responseId}`);
  return res.data;
}

// ==========================================
// Admin Dashboard API
// ==========================================
/** Sends the login cookie; a refused request becomes an error with `response`, like axios does by default. */
async function admin(request: Promise<{ data: any; status: number }>) {
  const res = await request;
  if (res.status >= 400) {
    throw Object.assign(new Error(res.data?.message || "Request failed"), { response: res });
  }
  return res.data;
}

export async function fetchAdminStats() {
  return admin(adminAxios.get("/admin/dashboard/stats"));
}

export async function fetchAdminResponses(params?: {
  slug?: string;
  paymentStatus?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  return admin(adminAxios.get("/admin/dashboard/responses", { params }));
}

/** One submission with its full report. */
export async function fetchAdminResponse(id: string) {
  return admin(adminAxios.get(`/admin/dashboard/responses/${id}`));
}

export async function updateResponsePayment(id: string, paymentStatus: string) {
  return admin(adminAxios.patch(`/admin/dashboard/responses/${id}/payment`, { paymentStatus }));
}

export async function fetchAdminInstruments() {
  return admin(adminAxios.get("/admin/dashboard/instruments"));
}

export async function updateInstrumentAdmin(slug: string, data: { price?: number; isActive?: boolean; coverImage?: string }) {
  return admin(adminAxios.patch(`/admin/dashboard/instruments/${slug}`, data));
}

export default api;