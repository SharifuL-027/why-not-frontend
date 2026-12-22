import axios from "axios";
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
export async function fetchAdminStats() {
  const res = await api.get("/admin/dashboard/stats");
  return res.data;
}

export async function fetchAdminResponses(params?: {
  slug?: string;
  paymentStatus?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const res = await api.get("/admin/dashboard/responses", { params });
  return res.data;
}

export async function updateResponsePayment(id: string, paymentStatus: string) {
  const res = await api.patch(`/admin/dashboard/responses/${id}/payment`, { paymentStatus });
  return res.data;
}

export async function fetchAdminInstruments() {
  const res = await api.get("/admin/dashboard/instruments");
  return res.data;
}

export async function updateInstrumentAdmin(slug: string, data: { price?: number; isActive?: boolean; coverImage?: string }) {
  const res = await api.patch(`/admin/dashboard/instruments/${slug}`, data);
  return res.data;
}

export default api;