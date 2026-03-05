import type { Metadata } from "next";
import { Heebo, Playfair_Display } from "next/font/google";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
  weight: ["300", "400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "PR Studio",
  description: "מערכת ניהול חכמה ליחסי ציבור",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} ${playfair.variable}`}>
      <body className="font-[var(--font-heebo)] bg-[#F5F0E8] text-[#1A1410]">
        {children}
      </body>
    </html>
  );
}