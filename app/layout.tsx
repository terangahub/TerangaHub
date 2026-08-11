import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import SiteShell from "@/components/layout/SiteShell";
import { AuthProvider } from "@/lib/auth-context";
import { ThemeProvider } from "@/lib/theme-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: {
    default: "Teranga Spot - Discover Dakar",
    template: "%s - Teranga Spot",
  },
  description: "The single trustworthy place to discover restaurants, hotels and activities in Dakar, Senegal.",
};

// Sets data-theme on <html> before hydration so the Premium theme never
// flashes as Light on first paint. Kept intentionally tiny/inline.
const THEME_INIT_SCRIPT = `
(function () {
  try {
    var t = localStorage.getItem("ts-theme");
    document.documentElement.setAttribute("data-theme", t === "premium" ? "dark" : "light");
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${fraunces.variable} h-full antialiased`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body
        style={{
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          background: "var(--c-bg)",
          color: "var(--c-text)",
          fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
        }}
        suppressHydrationWarning
      >
        <Script id="theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        <ThemeProvider>
          <AuthProvider>
            <SiteShell>{children}</SiteShell>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
