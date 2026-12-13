import type { AppProps } from "next/app";
import { Hanken_Grotesk } from "next/font/google";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "@/lib/theme";
import { CurrencyProvider } from "@/lib/currency";
import { I18nProvider } from "@/lib/i18n";
import "@/styles/globals.css";
import "@/components/GlassIcons/GlassIcons.css";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function App({ Component, pageProps, router }: AppProps) {
  return (
    <div className={hanken.variable}>
      <ThemeProvider>
        <CurrencyProvider>
          <I18nProvider>
            <AnimatePresence mode="wait" initial={false}>
              <Component {...pageProps} key={router.asPath} />
            </AnimatePresence>
          </I18nProvider>
        </CurrencyProvider>
      </ThemeProvider>
    </div>
  );
}
