import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "DropIn by Bucketlistt — Don't Go Alone. Join a Live Adventure Squad.",
  description:
    "Friends flaked? Drop into a verified mini-squad of solo travelers going to the exact same Bucketlistt adventure at the same time. Pay 10% to lock your slot.",
  openGraph: {
    title: "DropIn by Bucketlistt — Join a Live Adventure Squad",
    description:
      "Going solo? Match with strangers heading to Rishikesh, Tehri, Mussoorie, or Jim Corbett on the same slot.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FFF8EE] text-[#141414] selection:bg-[#E63928] selection:text-white">
        {children}
      </body>
    </html>
  );
}
