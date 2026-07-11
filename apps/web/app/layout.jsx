import "./globals.css";
import SiteChrome from "../components/SiteChrome";

export const metadata = {
  metadataBase: new URL("https://dptc.website"),
  title: {
    default: "D&P Tools — металлорежущий инструмент и оснастка для ЧПУ",
    template: "%s — D&P Tools",
  },
  description:
    "D&P Tools — поставка металлорежущего инструмента и оснастки для станков с ЧПУ и универсального оборудования: пластины, фрезы, свёрла, державки. Подбор под задачу, доставка по всей России.",
  keywords: [
    "металлорежущий инструмент",
    "оснастка для станков",
    "инструмент для ЧПУ",
    "фрезы",
    "свёрла",
    "твердосплавные пластины",
    "державки",
    "D&P Tools",
    "Челябинск",
  ],
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "D&P Tools",
    url: "https://dptc.website",
    title: "D&P Tools — металлорежущий инструмент и оснастка",
    description:
      "Поставка инструмента и оснастки для металлообработки. Подбор под задачу, доставка по всей России.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
