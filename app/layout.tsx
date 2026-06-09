import type { Metadata } from "next";
import "./globals.css";
import { RoomProvider } from "./components/RoomContext";

export const metadata: Metadata = {
  title: "durumari",
  description: "나만의 3D 방으로 취향을 표현하는 소셜 앱",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <body className="h-full">
        <RoomProvider>{children}</RoomProvider>
      </body>
    </html>
  );
}
