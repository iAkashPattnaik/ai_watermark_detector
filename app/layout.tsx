import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./providers";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ai-washer.akashpattnaik.dev"),
  title: {
    default: "AI Washer • AI Watermark Detector",
    template: "%s • AI Washer",
  },
  description:
    "Detect and clean AI watermarks and hidden characters from text.",
  keywords: [
    "AI watermark",
    "zero-width",
    "unicode",
    "detector",
    "normalization",
    "text cleaner",
  ],
  authors: [{ name: "Akash Pattnaik", url: "https://www.akashpattnaik.dev/" }],
  creator: "Akash Pattnaik",
  alternates: {
    canonical: "https://ai-washer.akashpattnaik.dev/",
  },
  openGraph: {
    type: "website",
    url: "https://ai-washer.akashpattnaik.dev/",
    title: "AI Washer • AI Watermark Detector",
    description:
      "Detect, highlight, normalize, and clean AI watermarks in your text.",
    siteName: "AI Washer",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Washer • AI Watermark Detector",
    description:
      "Detect, highlight, normalize, and clean AI watermarks in your text.",
    creator: "@iakashpattnaik",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${nunito.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
