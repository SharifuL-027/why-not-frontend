import axios from "axios";

/**
 * SSLCOMMERZ checkout helpers.
 *
 * Flow: initCheckout() -> browser goes to the SSLCOMMERZ page -> gateway sends
 * the browser to /payment/complete -> that page confirms the payment and stores
 * a "proof" (tranId + secret token) -> the quiz page sends the proof to load
 * the questions and to submit. One payment unlocks one attempt.
 */

export type ProductType = "test" | "selection" | "iq" | "custom";

export interface PaymentProof {
  tranId: string;
  token: string;
}

interface PendingCheckout extends PaymentProof {
  type: ProductType;
  slug: string;
  returnPath: string;
  productName?: string;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE, withCredentials: true, validateStatus: () => true });

const PENDING_KEY = "wny_pending_checkout";
const proofKey = (type: ProductType, slug: string) => `wny_paid_${type}_${slug}`;

/** Starts a checkout and sends the browser to the SSLCOMMERZ payment page. */
export async function startCheckout(opts: {
  type: ProductType;
  slug: string;
  customer: { name: string; email: string; phone: string };
  returnPath: string;
  productName?: string;
  /** The buyer ticked the Terms / Privacy / Refund checkbox (CheckoutTerms). */
  termsAccepted: boolean;
}): Promise<never> {
  if (!opts.termsAccepted) {
    throw new Error("Please agree to the Terms of Service, Privacy Policy and Refund Policy before paying.");
  }
  const res = await api.post("/payments/init", {
    productType: opts.type,
    slug: opts.slug,
    customer: opts.customer,
  });
  if (res.status >= 400 || !res.data?.gatewayUrl) {
    throw new Error(res.data?.message || "Could not start the payment. Please try again.");
  }
  const pending: PendingCheckout = {
    type: opts.type,
    slug: opts.slug,
    tranId: res.data.tranId,
    token: res.data.token,
    returnPath: opts.returnPath,
    productName: opts.productName,
  };
  localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
  window.location.assign(res.data.gatewayUrl);
  return new Promise<never>(() => {});
}

export function readPendingCheckout(): PendingCheckout | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearPendingCheckout() {
  localStorage.removeItem(PENDING_KEY);
}

export interface PaymentStatus {
  tranId: string;
  status: "initiated" | "paid" | "failed" | "cancelled";
  used: boolean;
  productType: ProductType;
  productSlug: string;
  productName: string;
  amount: number;
  paidAt?: string;
}

export async function fetchPaymentStatus(tranId: string, token: string): Promise<PaymentStatus> {
  const res = await api.get(`/payments/${encodeURIComponent(tranId)}/status`, { params: { token } });
  if (res.status >= 400 || !res.data?.payment) throw new Error(res.data?.message || "Payment not found");
  return res.data.payment;
}

/** Proof of a paid, not-yet-used payment for this assessment (kept until the attempt is submitted). */
export function saveProof(type: ProductType, slug: string, proof: PaymentProof) {
  localStorage.setItem(proofKey(type, slug), JSON.stringify(proof));
}

export function getProof(type: ProductType, slug: string): PaymentProof | null {
  try {
    const raw = localStorage.getItem(proofKey(type, slug));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearProof(type: ProductType, slug: string) {
  localStorage.removeItem(proofKey(type, slug));
}

/** Headers that unlock the questions of a paid assessment. */
export const proofHeaders = (p: PaymentProof | null): Record<string, string> =>
  p ? { "x-payment-tran": p.tranId, "x-payment-token": p.token } : {};

/** Form state saved before leaving for the gateway, restored on return. */
export function saveIntake(type: ProductType, slug: string, data: unknown) {
  sessionStorage.setItem(`wny_intake_${type}_${slug}`, JSON.stringify(data));
  localStorage.setItem(`wny_intake_${type}_${slug}`, JSON.stringify(data));
}

export function readIntake<T>(type: ProductType, slug: string): T | null {
  try {
    const raw = sessionStorage.getItem(`wny_intake_${type}_${slug}`) || localStorage.getItem(`wny_intake_${type}_${slug}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function clearIntake(type: ProductType, slug: string) {
  sessionStorage.removeItem(`wny_intake_${type}_${slug}`);
  localStorage.removeItem(`wny_intake_${type}_${slug}`);
}
