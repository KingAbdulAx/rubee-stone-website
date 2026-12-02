import type { Metadata } from "next";
import { arabic, sans, script, serif } from "./fonts";
import { company } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${company.name} | Umrah and Hajj from Kaduna`,
    template: `%s | ${company.name}`,
  },
  description: company.summary,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${script.variable} ${arabic.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
