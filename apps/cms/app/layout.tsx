import "./style.css";
import localFont from "next/font/local";
import StudioProvider from "./studio-provider";
import StudioShell from "./studio-shell";

const myanmar = localFont({
  src: [
    {
      path: "./fonts/noto-sans-myanmar-myanmar-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/noto-sans-myanmar-myanmar-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-myanmar",
  display: "swap",
  preload: true,
  adjustFontFallback: false,
  fallback: ["Myanmar Text", "Padauk", "Arial", "Helvetica", "sans-serif"],
});

export const metadata = { title: "HyperLine Content Studio" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={myanmar.variable}>
        <StudioProvider>
          <StudioShell>{children}</StudioShell>
        </StudioProvider>
      </body>
    </html>
  );
}
