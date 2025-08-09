import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "מעקב דוחות כספיים שבועי",
  description: "מעקב אחר דוחות כספיים של חברות עם שווי שוק מעל מיליארד דולר",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body className="antialiased bg-gray-50">
        {children}
      </body>
    </html>
  );
}
