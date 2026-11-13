import type { Metadata } from "next";
import {
  Source_Sans_3 as SourceSansPro,
  Source_Serif_4 as SourceSerifPro,
} from "next/font/google";
import { messages } from "@/messages";
import "../styles/app.css";

const sourceSansPro = SourceSansPro({
  variable: "--font-source-sans-pro",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sourceSerifPro = SourceSerifPro({
  variable: "--font-source-serif-pro",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: messages.app.name,
  description: messages.app.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="nl"
      className={`${sourceSansPro.variable} ${sourceSerifPro.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
