import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  clearPendingCheckout,
  fetchPaymentStatus,
  readPendingCheckout,
  saveProof,
  type PaymentStatus,
} from "../api/payments";

/**
 * /payment/complete?tran_id=&outcome=
 * SSLCOMMERZ sends the buyer back here (via the backend). We confirm the
 * payment with our server; on success the questions unlock.
 */
type View = "checking" | "paid" | "failed" | "cancelled" | "unknown";

export default function PaymentComplete() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tranId = params.get("tran_id") || "";
  const outcome = params.get("outcome") || "";

  const [view, setView] = useState<View>("checking");
  const [payment, setPayment] = useState<PaymentStatus | null>(null);
  // Read once: the pending checkout is cleared after confirmation, and the
  // return path must survive that (otherwise the page fell back to /tests).
  const [pending] = useState(() => readPendingCheckout());
  const quizPathFor = (p: { productType: string; productSlug: string }) =>
    p.productType === "test"
      ? `/tests/${p.productSlug}/quiz`
      : p.productType === "selection"
      ? `/selection/${p.productSlug}/quiz`
      : p.productType === "custom"
      ? `/assessment/${p.productSlug}/quiz`
      : `/image-quiz/${p.productSlug}/quiz`;
  const returnPath = pending?.returnPath || (payment ? quizPathFor(payment) : "/tests");

  useEffect(() => {
    let stop = false;
    if (!pending || pending.tranId !== tranId) {
      setView("unknown");
      return;
    }
    (async () => {
      // The gateway's server notice can lag a few seconds behind the browser.
      for (let i = 0; i < 6 && !stop; i++) {
        try {
          const p = await fetchPaymentStatus(pending.tranId, pending.token);
          setPayment(p);
          if (p.status === "paid") {
            saveProof(pending.type, pending.slug, { tranId: pending.tranId, token: pending.token });
            clearPendingCheckout();
            setView("paid");
            return;
          }
          if (p.status === "failed" || p.status === "cancelled") {
            setView(p.status);
            return;
          }
        } catch {
          /* retry */
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (!stop) setView(outcome === "cancelled" ? "cancelled" : "failed");
    })();
    return () => {
      stop = true;
    };
  }, [tranId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Paid: go straight on to the questions
  useEffect(() => {
    if (view !== "paid") return;
    const t = setTimeout(() => navigate(returnPath, { replace: true }), 2500);
    return () => clearTimeout(t);
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  const Icon = ({ ok }: { ok: boolean }) => (
    <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${ok ? "bg-[#1E3A34] text-white" : "bg-red-50 text-red-500 border border-red-200"}`}>
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d={ok ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"} />
      </svg>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4 pt-28 pb-16">
      <div className="w-full max-w-lg bg-white border border-[#E8E4DC] rounded-2xl shadow-[0_24px_60px_rgba(40,30,20,0.08)] p-5 sm:p-10 text-center">
        {view === "checking" && (
          <>
            <div className="w-12 h-12 mx-auto border-[3px] border-[#A38771] border-t-transparent rounded-full animate-spin" />
            <h1 className="mt-6 text-2xl font-serif font-bold text-[#2C3338]">Confirming your payment…</h1>
            <p className="mt-2 text-sm text-[#596573]">পেমেন্ট যাচাই করা হচ্ছে, অনুগ্রহ করে এই পেজটি বন্ধ করবেন না।</p>
          </>
        )}

        {view === "paid" && (
          <>
            <Icon ok />
            <h1 className="mt-6 text-2xl font-serif font-bold text-[#2C3338]">Payment successful</h1>
            <p className="mt-1 text-sm text-[#596573]">পেমেন্ট সম্পন্ন হয়েছে। এখন প্রশ্নগুলো শুরু হবে।</p>
            {payment && (
              <dl className="mt-6 text-sm text-left bg-[#FAF7F2] border border-[#E8E4DC] rounded-lg divide-y divide-[#E8E4DC]">
                {[
                  ["Assessment", payment.productName],
                  ["Amount", `৳ ${payment.amount}`],
                  ["Transaction ID", payment.tranId],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
                    <dt className="text-[#7A8691]">{k}</dt>
                    <dd className="font-medium text-[#2C3338] text-right break-all">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            <button
              onClick={() => navigate(returnPath, { replace: true })}
              className="mt-7 w-full bg-[#2C3338] hover:bg-[#1E3A34] text-white text-sm font-bold uppercase tracking-[0.18em] py-3.5 rounded-md transition-colors cursor-pointer"
            >
              Start the questions
            </button>
            <p className="mt-3 text-xs text-[#A0AAB2]">Keep the transaction ID for your records.</p>
          </>
        )}

        {(view === "failed" || view === "cancelled") && (
          <>
            <Icon ok={false} />
            <h1 className="mt-6 text-2xl font-serif font-bold text-[#2C3338]">
              {view === "cancelled" ? "Payment cancelled" : "Payment not completed"}
            </h1>
            <p className="mt-2 text-sm text-[#596573]">
              {view === "cancelled"
                ? "আপনি পেমেন্ট বাতিল করেছেন। কোনো টাকা কাটা হয়নি।"
                : "পেমেন্ট সম্পন্ন হয়নি। টাকা কেটে থাকলে ট্রানজেকশন আইডিসহ আমাদের সাথে যোগাযোগ করুন।"}
            </p>
            {tranId && <p className="mt-3 text-xs font-mono text-[#7A8691]">Transaction ID: {tranId}</p>}
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => navigate(returnPath)}
                className="flex-1 bg-[#2C3338] hover:bg-[#1E3A34] text-white text-sm font-bold uppercase tracking-[0.16em] py-3.5 rounded-md transition-colors cursor-pointer"
              >
                Try again
              </button>
              <Link to="/tests" className="flex-1 border border-[#E8E4DC] text-[#596573] hover:border-[#A38771] text-sm font-bold uppercase tracking-[0.16em] py-3.5 rounded-md transition-colors">
                All assessments
              </Link>
            </div>
          </>
        )}

        {view === "unknown" && (
          <>
            <Icon ok={false} />
            <h1 className="mt-6 text-2xl font-serif font-bold text-[#2C3338]">We could not match this payment</h1>
            <p className="mt-2 text-sm text-[#596573]">
              Please open the payment from the same browser you started it in. If money was taken, contact us with the transaction ID.
            </p>
            {tranId && <p className="mt-3 text-xs font-mono text-[#7A8691]">Transaction ID: {tranId}</p>}
            <Link to="/tests" className="mt-7 inline-block w-full bg-[#2C3338] hover:bg-[#1E3A34] text-white text-sm font-bold uppercase tracking-[0.16em] py-3.5 rounded-md transition-colors">
              All assessments
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
