import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anatomica — Interactive Human Physiology Lab",
  description: "Explore interactive 3D human organs and understand how the body works.",
  applicationName: "Anatomica"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}