export type TransactionalSubtype =
  | "single-product"
  | "brand"
  | "product-type"
  | "top-ranking"
  | "vs-comparison";

export type SeoStatus = "indexed" | "vault";

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface ArticleProduct {
  name: string;
  badge?: string;
  bestFor: string;
  sizeOrFormat?: string;
  materialOrTech?: string;
  levelOrStandard?: string;
  priceRange?: string;
  keySpecs: string[];
  pros: string[];
  cons: string[];
  analysis: string;
  queryES: string;
  queryUS: string;
  asinES?: string;
  asinUS?: string;
}

export interface ArticleSection {
  id?: string;
  heading: string;
  level?: 2 | 3;
  paragraphs?: string[];
  bullets?: string[];
  callout?: {
    label: string;
    text: string;
  };
  table?: ArticleTable;
}

export interface ChessSpecBadge {
  boardOrSquareSize?: string;
  kingHeightOrStandard?: string;
  levelOrAudience?: string;
  techOrMaterial?: string;
  keyAlert?: string;
}

export interface ArticleData {
  id: number;
  slug: string;
  type: "transactional" | "informational";
  transactionalSubtype: TransactionalSubtype | null;
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  searchIntentSummary: string;
  amazonBrandsModels: string[];
  chessSpecBadge?: ChessSpecBadge;
  seoStatus: SeoStatus;
  releaseAt: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  wordCount: number;
  requiresImage: boolean;
  image: string | null;
  imageAlt: string | null;
  imageWidth?: number | null;
  imageHeight?: number | null;
  directAnswer: string;
  verdictBullets?: string[];
  comparisonTable?: ArticleTable;
  products: ArticleProduct[];
  sections: ArticleSection[];
  buyersGuide?: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  };
  faqs: ArticleFaq[];
  relatedSlugs: string[];
}

export interface ArticleCardDTO {
  slug: string;
  type: "transactional" | "informational";
  transactionalSubtype: TransactionalSubtype | null;
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  wordCount: number;
  requiresImage: boolean;
  image: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageAlt: string | null;
  readTime: string;
  seoStatus: SeoStatus;
  releaseAt: string;
  publishedAt: string;
  updatedAt: string;
}

export const SUBTYPE_LABELS: Record<TransactionalSubtype, string> = {
  "top-ranking": "Top / Ranking",
  "single-product": "Análisis de Modelo",
  "product-type": "Guía por Tipo",
  brand: "Guía de Marca",
  "vs-comparison": "Comparativa VS",
};
