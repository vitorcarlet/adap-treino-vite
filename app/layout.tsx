import { AppMaxWidthContainer } from '@/components/layout/AppMaxWidthContainer'
import { auth } from '@/lib/auth'
import EmotionCacheProvider from '@/providers/EmotionCacheProvider'
import PWAProvider from '@/providers/PWAProvider'
import QueryProvider from '@/providers/QueryProvider'
import ThemeMuiProvider from '@/providers/ThemeMuiProvider'
import '@/styles/vaul.css'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter'
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'
import type { Metadata } from 'next'
import { SessionProvider } from 'next-auth/react'
import { Roboto } from 'next/font/google'
import { Toaster } from 'sonner'
import { SerwistProvider } from './$lib/client'

const APP_NAME = 'AdapTreino'
const APP_DEFAULT_TITLE = 'AdapTreino'
const APP_TITLE_TEMPLATE = '%s - AdapTreino'
const APP_DESCRIPTION = 'AdapTreino'

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: APP_DEFAULT_TITLE,
    template: APP_TITLE_TEMPLATE,
  },
  description: APP_DESCRIPTION,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: APP_DEFAULT_TITLE,
    // startUpImage: [],
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: 'website',
    siteName: APP_NAME,
    title: {
      default: APP_DEFAULT_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
    description: APP_DESCRIPTION,
  },
  twitter: {
    card: 'summary',
    title: {
      default: APP_DEFAULT_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
    description: APP_DESCRIPTION,
  },
}

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'], // You can pick any weights you use
  variable: '--font-roboto',
  style: ['normal', 'italic'], // Optional
  display: 'swap', // Recommended to avoid FOIT
})

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await auth()

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={roboto.variable}>
        <SerwistProvider swUrl="/sw.js" /* disable={process.env.NODE_ENV === "development"} */>
          <SessionProvider session={session}>
            <PWAProvider />
            <EmotionCacheProvider>
              <InitColorSchemeScript attribute="class" />
              <AppRouterCacheProvider options={{ enableCssLayer: true, key: 'mui' }}>
                <ThemeMuiProvider>
                  <QueryProvider>
                    <AppMaxWidthContainer maxWidth="md">{children}</AppMaxWidthContainer>
                    <Toaster position="bottom-center" richColors closeButton />
                  </QueryProvider>
                </ThemeMuiProvider>
              </AppRouterCacheProvider>
            </EmotionCacheProvider>
          </SessionProvider>
        </SerwistProvider>
      </body>
    </html>
  )
}
