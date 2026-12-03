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

/* ------------------------------------------------------------------ */
/* Sales & payments (SSLCOMMERZ)                                        */
/* ------------------------------------------------------------------ */

export type ProductType = "test" | "selection" | "iq" | "custom";
export type GatewayStatus = "initiated" | "paid" | "failed" | "cancelled";

export interface PaymentRow {
  _id: string;
  tranId: string;
  productType: ProductType;
  productSlug: string;
  productName: string;
  amount: number;
  currency: string;
  status: GatewayStatus;
  customer: { name: string; email: string; phone: string };
  bankTranId?: string;
  cardType?: string;
  cardBrand?: string;
  cardIssuer?: string;
  storeAmount?: number;
  riskLevel?: string;
  riskTitle?: string;
  failReason?: string;
  paidAt?: string;
  usedAt?: string;
  responseId?: string;
  createdAt: string;
}

export interface SalesSummary {
  range: { from: string; to: string };
  totals: {
    revenue: number;
    net: number;
    sales: number;
    buyers: number;
    average: number;
    paidNotUsed: number;
    checkoutsStarted: number;
    conversion: number;
    statusCounts: Record<GatewayStatus, number>;
  };
  byProduct: { type: ProductType; slug: string; name: string; sales: number; revenue: number }[];
  byType: { type: ProductType; sales: number; revenue: number }[];
  daily: { date: string; sales: number; revenue: number }[];
  topBuyers: { email: string; name: string; phone: string; purchases: number; spent: number; lastAt: string }[];
}

export const fetchSalesSummary = (p: { from?: string; to?: string }) =>
  unwrap<SalesSummary>(adminAxios.get("/admin/payments/summary", { params: p }));

export const fetchPayments = (p: { status?: string; type?: string; slug?: string; search?: string; from?: string; to?: string; page?: number; limit?: number }) =>
  unwrap<{ payments: PaymentRow[]; products: { type: ProductType; slug: string; name: string }[]; pagination: Pagination }>(
    adminAxios.get("/admin/payments", {
      params: Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined && v !== "" && v !== "all")),
    })
  );

/* ------------------------------------------------------------------ */
/* Cover image upload (Cloudinary)                                      */
/* ------------------------------------------------------------------ */

/** Uploads an image file and returns its public URL. */
export const uploadCoverImage = async (file: File): Promise<string> => {
  const form = new FormData();
  form.append("image", file);
  const data = await unwrap<{ url: string }>(adminAxios.post("/admin/uploads/cover", form));
  return data.url;
};
