import axios from "axios";
import adminAxios from "./adminAxios";

export interface ComingSoonQuestion {
  id: string;
  text_bn: string;
  text_en?: string;
  options: string[];
}

export interface ComingSoonAssessment {
  _id: string;
  slug: string;
  name: { bn: string; en?: string };
  description?: { bn?: string; en?: string };
  coverImage?: string;
  status: "draft" | "active";
  questions: ComingSoonQuestion[];
  createdAt?: string;
}

export interface ComingSoonPublicItem {
  _id: string;
  slug: string;
  name: { bn: string; en?: string };
  description?: { bn?: string; en?: string };
  coverImage?: string;
}

export interface ComingSoonMeta {
  nameBn: string;
  nameEn?: string;
  descBn?: string;
  descEn?: string;
}

async function unwrap<T>(promise: Promise<{ data: any; status: number }>): Promise<T> {
  const res = await promise;
  if (res.status >= 400) {
    throw new Error(res.data?.message || "কিছু একটা সমস্যা হয়েছে।");
  }
  return res.data;
}

function metaForm(meta: Partial<ComingSoonMeta>, cover?: File | null, removeCover?: boolean) {
  const form = new FormData();
  if (meta.nameBn !== undefined) form.append("nameBn", meta.nameBn);
  if (meta.nameEn !== undefined) form.append("nameEn", meta.nameEn);
  if (meta.descBn !== undefined) form.append("descBn", meta.descBn);
  if (meta.descEn !== undefined) form.append("descEn", meta.descEn);
  if (cover) form.append("cover", cover);
  if (removeCover) form.append("removeCover", "true");
  return form;
}

/* ---------------- Public ---------------- */

const publicAxios = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
});

export async function fetchComingSoonPublic(): Promise<ComingSoonPublicItem[]> {
  const res = await publicAxios.get("/coming-soon");
  return res.data?.items || [];
}

/* ---------------- Admin ---------------- */

export const fetchComingSoonAdminList = () =>
  unwrap<ComingSoonAssessment[]>(adminAxios.get("/coming-soon/admin"));

export const fetchComingSoonAdmin = (slug: string) =>
  unwrap<ComingSoonAssessment>(adminAxios.get(`/coming-soon/admin/${slug}`));

export const createComingSoon = (slug: string, meta: ComingSoonMeta, cover?: File | null) => {
  const form = metaForm(meta, cover);
  form.append("slug", slug);
  return unwrap<ComingSoonAssessment>(adminAxios.post("/coming-soon/admin", form));
};

export const updateComingSoonMeta = (
  slug: string,
  meta: Partial<ComingSoonMeta>,
  cover?: File | null,
  removeCover?: boolean
) =>
  unwrap<ComingSoonAssessment>(
    adminAxios.patch(`/coming-soon/admin/${slug}`, metaForm(meta, cover, removeCover))
  );

export const setComingSoonStatus = (slug: string, status: "draft" | "active") =>
  unwrap<ComingSoonAssessment>(adminAxios.patch(`/coming-soon/admin/${slug}/status`, { status }));

export const deleteComingSoon = (slug: string) =>
  unwrap<any>(adminAxios.delete(`/coming-soon/admin/${slug}`));

export const addComingSoonQuestion = (
  slug: string,
  q: { text_bn: string; text_en?: string; options: string[] }
) => unwrap<ComingSoonAssessment>(adminAxios.post(`/coming-soon/admin/${slug}/questions`, q));

export const updateComingSoonQuestion = (
  slug: string,
  questionId: string,
  q: { text_bn: string; text_en?: string; options: string[] }
) =>
  unwrap<ComingSoonAssessment>(
    adminAxios.put(`/coming-soon/admin/${slug}/questions/${questionId}`, q)
  );

export const deleteComingSoonQuestion = (slug: string, questionId: string) =>
  unwrap<ComingSoonAssessment>(adminAxios.delete(`/coming-soon/admin/${slug}/questions/${questionId}`));
