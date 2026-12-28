import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./uniqlo.css";

const title = "Pakaian & Aksesoris Wanita | UNIQLO ID";
const description =
  "Belanja outfit stylish dan nyaman untuk wanita, pria, anak-anak, dan bayi secara online dari UNIQLO ID. Modis dan sempurna untuk setiap musim dengan teknologi termal yang inovatif.";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "Pakaian Wanita, Pria dan Anak & Aksesoris | UNIQLO ID",
  icons: {
    icon: [{ url: "/sites/uniqlo-id/images/uniqlo-favicon.png", sizes: "64x64", type: "image/png" }],
  },
  openGraph: {
    title,
    description,
    siteName: "UNIQLO",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary",
    title,
    description,
    site: "@uniqloindonesia",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
