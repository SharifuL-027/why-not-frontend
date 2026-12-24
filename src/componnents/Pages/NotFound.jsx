import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 text-center bg-[#FAF7F2]">
      <div>
        <p className="text-5xl font-serif font-bold text-[#A38771]">404</p>
        <h1 className="mt-3 text-2xl font-serif font-bold text-[#2C3338]">পেজটি পাওয়া যায়নি</h1>
        <p className="mt-2 text-[#596573]">This page does not exist or has moved.</p>
        <Link to="/" className="mt-6 inline-block bg-[#2C3338] text-white font-bold px-6 py-3 rounded-sm">Home</Link>
      </div>
    </div>
  );
}
