import axios from "axios";
import { CONSENT_STATEMENT_VERSION, POLICY_VERSIONS } from "../../config/legal";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export interface BookingRequest {
  serviceType: "counselling" | "art_therapy";
  name: string;
  phone: string;
  specialist?: string;
  concern?: string;
  days: string[];
  times: string[];
  language: string[];
  consentAck: boolean;
}

/** Sends a "Book a session" request; the server also records the consent. */
export async function createBooking(input: BookingRequest): Promise<{ bookingId: string }> {
  try {
    const res = await axios.post(
      `${API_BASE}/bookings`,
      {
        ...input,
        consentVersion: CONSENT_STATEMENT_VERSION,
        termsVersion: POLICY_VERSIONS.terms,
        privacyVersion: POLICY_VERSIONS.privacy,
        refundsVersion: POLICY_VERSIONS.refunds,
      },
      { withCredentials: true }
    );
    return res.data;
  } catch (err: any) {
    throw new Error(err?.response?.data?.message || "Could not send your request. Please try again.");
  }
}
