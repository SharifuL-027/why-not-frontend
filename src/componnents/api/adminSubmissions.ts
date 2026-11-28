import adminAxios from "./adminAxios";

export type PaymentStatus = "free" | "pending" | "paid";
export type BookingStatus = "new" | "contacted" | "confirmed" | "completed" | "cancelled";

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SourceOption {
  slug: string;
  name: string;
  price?: number;
}

export interface SelectionRow {
  _id: string;
  batterySlug: string;
  assignedForm?: string;
  candidateInfo?: { name?: string; position?: string; organisation?: string; applicantId?: string; [k: string]: any };
  paymentStatus: PaymentStatus;
  consentAck?: boolean;
  consentVersion?: string;
  submittedAt?: string;
  createdAt: string;
  reportExpiresAt?: string;
  reportDeletedAt?: string;
  computedResult?: {
    fitStatement?: string;
    needsManualReview?: boolean;
    convergenceFlag?: string;
    domainResults?: Record<string, any>;
    strengths?: string[];
    developmentArea?: string | null;
    validityResults?: Record<string, string>;
  };
}

export interface IntelligenceRow {
  _id: string;
  quizSlug: string;
  candidateInfo?: { name?: string; email?: string; institution?: string; language?: string; paymentMethod?: string; [k: string]: any };
  paymentStatus: PaymentStatus;
  consentAck?: boolean;
  consentVersion?: string;
  submittedAt?: string;
  createdAt: string;
  reportExpiresAt?: string;
  reportDeletedAt?: string;
  computedResult?: { score?: number; total?: number; percentage?: number };
}

export interface BookingRow {
  _id: string;
  serviceType: "counselling" | "art_therapy";
  name: string;
  phone: string;
  specialist?: string;
  concern?: string;
  days: string[];
  times: string[];
  language: string[];
  status: BookingStatus;
  adminNote?: string;
  consentAck: boolean;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface ListParams {
  slug?: string;
  paymentStatus?: string;
  serviceType?: string;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

/** adminAxios resolves 4xx responses, so turn them into errors here. */
async function unwrap<T>(p: Promise<{ status: number; data: any }>): Promise<T> {
  const res = await p;
  if (res.status === 401 || res.status === 403) {
    throw new Error("Your admin session has expired. Please sign in again as an admin.");
  }
  if (res.status >= 400) throw new Error(res.data?.message || "Something went wrong.");
  return res.data as T;
}

const clean = (p: ListParams) =>
  Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined && v !== "" && v !== "all"));

export const fetchSelectionResponses = (p: ListParams) =>
  unwrap<{ responses: SelectionRow[]; sources: SourceOption[]; pagination: Pagination }>(
    adminAxios.get("/admin/selection/responses", { params: clean(p) })
  );
export const fetchSelectionResponse = (id: string) =>
  unwrap<{ response: SelectionRow; source: SourceOption | null }>(adminAxios.get(`/admin/selection/responses/${id}`));
export const setSelectionPayment = (id: string, paymentStatus: PaymentStatus) =>
  unwrap<{ response: SelectionRow }>(adminAxios.patch(`/admin/selection/responses/${id}/payment`, { paymentStatus }));

export const fetchIntelligenceResponses = (p: ListParams) =>
  unwrap<{ responses: IntelligenceRow[]; sources: SourceOption[]; pagination: Pagination }>(
    adminAxios.get("/admin/intelligence/responses", { params: clean(p) })
  );
export const fetchIntelligenceResponse = (id: string) =>
  unwrap<{ response: IntelligenceRow; source: SourceOption | null }>(adminAxios.get(`/admin/intelligence/responses/${id}`));
export const setIntelligencePayment = (id: string, paymentStatus: PaymentStatus) =>
  unwrap<{ response: IntelligenceRow }>(adminAxios.patch(`/admin/intelligence/responses/${id}/payment`, { paymentStatus }));

export const fetchBookings = (p: ListParams) =>
  unwrap<{ bookings: BookingRow[]; counts: Record<BookingStatus, number>; pagination: Pagination }>(
    adminAxios.get("/admin/bookings", { params: clean(p) })
  );
export const updateBooking = (id: string, patch: { status?: BookingStatus; adminNote?: string }) =>
  unwrap<{ booking: BookingRow }>(adminAxios.patch(`/admin/bookings/${id}`, patch));
export const deleteBooking = (id: string) => unwrap<{ success: true }>(adminAxios.delete(`/admin/bookings/${id}`));

export const fetchAdminOverview = () =>
  unwrap<{ newBookings: number; selectionWeek: number; intelligenceWeek: number }>(adminAxios.get("/admin/overview"));
