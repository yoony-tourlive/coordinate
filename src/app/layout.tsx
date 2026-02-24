import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Image Coordinate Extractor",
    description: "정밀한 픽셀 분석 도구",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="ko">
            <body>{children}</body>
        </html>
    );
}
