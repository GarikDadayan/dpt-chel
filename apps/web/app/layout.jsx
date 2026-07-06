import "./globals.css";
import SiteChrome from "../components/SiteChrome";

export const metadata = {
  title: "D&P Tools",
  description: "Локальная сборка каталога промышленного инструмента",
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
