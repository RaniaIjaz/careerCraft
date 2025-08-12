import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import Header from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";
import { light } from "@clerk/themes";
import { FaTwitter, FaFacebook, FaInstagram } from "react-icons/fa";
import Image from "next/image";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "AI Career Coach",
  description: "",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: light,
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="icon" href="/logo.png" sizes="any" />
        </head>
        <body className={`${inter.className}`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <Header />
            <main className="min-h-screen">{children}</main>
            <Toaster richColors />

            <footer className="bg-muted/50 py-12">
              <div className="container mx-auto mt-10 px-4 text-center text-gray-200">
                <div className="mb-8 max-w-2xl mx-auto text-center justify-center">
                  <Image
                    src="/logo2.png"
                    alt="Logo"
                    width={100} // you must define width and height
                    height={100}
                    className="mx-auto h-10 w-auto -mt-10"
                  />
                  <p className="text-white text-lg mt-4">
                    Empowering your journey to a brighter future.
                  </p>
                </div>
                <div className="flex justify-center space-x-4 mb-8">
                  <a href="#" className="text-blue-400 hover:text-blue-600">
                    <FaFacebook size={24} />
                  </a>
                  <a href="#" className="text-pink-400 hover:text-pink-600">
                    <FaInstagram size={24} />
                  </a>
                  <a href="#" className="text-white hover:text-gray-400">
                    <FaTwitter size={24} />
                  </a>
                </div>
                <div className="border-t border-gray-200 mt-8 pt-8">
                  <div className="flex flex-col md:flex-row justify-between items-center">
                    <p className="text-white text-sm">
                      © 2025 Career Craft. All rights reserved.
                    </p>
                    <div className="flex space-x-6 mt-4 md:mt-0">
                      <a
                        href="#"
                        className="text-white hover:text-blue-400 text-sm"
                      >
                        Privacy Policy
                      </a>
                      <a
                        href="#"
                        className="text-white hover:text-blue-400 text-sm"
                      >
                        Terms of Service
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </footer>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
