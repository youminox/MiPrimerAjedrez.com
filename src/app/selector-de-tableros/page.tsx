import type { Metadata } from "next";
import ChessBoardSelector from "@/components/ChessBoardSelector";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Selector Inteligente de Tableros de Ajedrez por Edad, Espacio y Nivel",
  description: `Descubre qué tamaño de tablero Staunton y modelo de ajedrez comprar en Amazon según tu experiencia, edad, presupuesto y espacio disponible en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/selector-de-tableros/` },
};

export default function SelectorDeTablerosPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return <ChessBoardSelector publishedSlugs={publishedSlugs} standalone />;
}
