import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Placar de estudos", template: "%s · Placar de estudos" },
  description: "Quanto você estudou de cada matéria na semana, comparado com a sua meta",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header>
          <nav aria-label="Páginas">
            <Link href="/">Placar</Link>
            <Link href="/materias">Matérias</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
