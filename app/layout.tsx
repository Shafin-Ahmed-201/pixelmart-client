import { Syne, Manrope, JetBrains_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import AskAI from "@/components/ask-ai"
import { CartProvider } from "@/components/cart-context"
import { Toaster } from "react-hot-toast"

// Design system fonts (from Figma): Syne for headings, Manrope for body,
// JetBrains Mono for labels, codes and numbers.
const syne = Syne({ subsets: ["latin"], variable: "--font-syne" })
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" })
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" })

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        syne.variable,
        manrope.variable,
        jetbrains.variable,
        "font-sans"
      )}
    >
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            {/* Floating AI recommendation popup — available on every page. */}
            <AskAI />
          </CartProvider>
          {/* Single toast host for the whole app (public pages + dashboards).
              The colours are CSS variables, so toasts follow the active theme. */}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "var(--card)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
                borderRadius: "4px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.16)",
              },
              success: { iconTheme: { primary: "#61d345", secondary: "var(--card)" } },
              error: { iconTheme: { primary: "#ff4b4b", secondary: "var(--card)" } },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  )
}
