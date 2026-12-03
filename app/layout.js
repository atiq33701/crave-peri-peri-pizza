import { Lato } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import AdminFloatButton from "@/components/AdminFloatButton";
import { site } from "@/app/site";
import { CartProvider } from "@/components/CartProvider";

// Lato is the typeface the reference site uses.
const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-lato",
  display: "swap",
});

export const metadata = {
  title: {
    default: `${site.name} | Peri Peri, Pizza, Grill & Kebab in Mansfield`,
    template: `%s | ${site.name}`,
  },
  description: `${site.name} serves halal peri peri chicken, pizza, charcoal grill, shawarma, kebabs, burgers and wraps in Mansfield. See our menu, opening hours and how to contact us.`,
  icons: {
    icon: "/images/logo.svg",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-GB">
      <body className={`${lato.variable} font-sans antialiased pb-16 md:pb-0`}>
        <CartProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <BottomNav />
          <AdminFloatButton />
        </CartProvider>
      </body>
    </html>
  );
}
