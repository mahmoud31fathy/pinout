import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Masthead } from "@/components/masthead";

export const metadata: Metadata = {
  title: { default: "Pinout, electronics parts by the piece", template: "%s | Pinout" },
  description: "Boards, sensors, radios, displays and relays, sold by the piece.",
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="btn absolute left-4 top-2 z-20 -translate-y-20 focus:translate-y-0">Skip to content</a>
        <Masthead />
        <main id="main" className="flex-1">{children}</main>
        <footer className="mt-20 border-t-2 border-ink">
          <p className="page max-w-none py-6 text-soft">Pinout is a demo store. The parts are real kinds of parts, but prices and stock are samples and nothing ships.</p>
        </footer>
      </body>
    </html>
  );
}
