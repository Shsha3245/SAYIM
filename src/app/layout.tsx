import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
    title: "Sayım Sistemi",
    description: "Ürün sayım ve raporlama sistemi",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="tr">
            <body className="antialiased">
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            background: "#1e293b",
                            color: "#f8fafc",
                            borderRadius: "12px",
                            border: "1px solid rgba(255,255,255,0.1)",
                            fontSize: "14px",
                            fontWeight: "500",
                            padding: "12px 16px",
                        },
                        success: {
                            iconTheme: {
                                primary: "#4ade80",
                                secondary: "#1e293b",
                            },
                        },
                        error: {
                            iconTheme: {
                                primary: "#f87171",
                                secondary: "#1e293b",
                            },
                        },
                    }}
                />
                {children}
            </body>
        </html>
    );
}
