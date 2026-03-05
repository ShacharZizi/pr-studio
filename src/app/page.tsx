import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F5F0E8] text-[#1A1410] flex items-center justify-center px-6">

      <div className="max-w-3xl text-center">

        <p className="text-sm tracking-[0.3em] uppercase text-[#C9896A] mb-6">
          מערכת ניהול יחסי ציבור
        </p>

        <h1 className="text-5xl font-bold leading-tight mb-6">
          PR Studio
        </h1>

        <p className="text-lg text-gray-600 mb-10 leading-relaxed">
          מערכת לניהול לקוחות, פגישות, קמפיינים ורעיונות בתחום הלייף סטייל.
          כל המידע שלך במקום אחד.
        </p>

        <Link
          href="/app"
          className="inline-block bg-[#C9896A] text-white px-8 py-4 rounded-xl font-medium hover:opacity-90 transition"
        >
          כניסה למערכת
        </Link>

      </div>

    </main>
  );
}