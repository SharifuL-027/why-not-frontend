/** Red message under a form field that still needs an answer. */
export default function FieldError({ show, children }: { show: boolean; children: React.ReactNode }) {
  if (!show) return null;
  return (
    <p data-field-error className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-red-600" role="alert">
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
      {children}
    </p>
  );
}

/** Scrolls to the first field error on the page (call after showing errors). */
export function scrollToFirstError() {
  requestAnimationFrame(() => {
    const el = document.querySelector("[data-field-error]");
    el?.closest("div")?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
