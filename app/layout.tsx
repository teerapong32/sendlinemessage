import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LINE OA Chat Sender",
  description: "จัดชุดข้อความและรูปภาพสำหรับส่งในห้องแชท LINE OA"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}