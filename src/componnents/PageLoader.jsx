/** Shown while the code of a page is being downloaded. The report mailer waits for `.animate-spin` to go away. */
export default function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center" role="status" aria-label="Loading">
      <div className="w-10 h-10 border-2 border-[#A38771] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
