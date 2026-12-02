export const dynamic = 'force-dynamic';
import { Inter } from "next/font/google";
//@ts-ignore
import "./globals.css";
import { AuthProvider } from "@/features/auth/provider";
import { QueryProvider } from "../providers/query-provider";
import { getServerUser } from "@/lib/server";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user = null;
  
  try {
    user = await getServerUser();
  } catch (error) {
    console.error('Failed to get user in layout:', error);
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <QueryProvider>
          <AuthProvider initialUser={user}>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              {children}
              <Toaster richColors position="top-right" />
            </ThemeProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}