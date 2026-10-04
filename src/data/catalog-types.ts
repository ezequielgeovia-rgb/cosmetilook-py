export type ProductStatus = "available" | "coming_soon";

export type Product = {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  line: string;
  description: string;
  benefits: string[];
  activeIngredients: string[];
  presentation: string;
  hairType: string[];
  properties: string[];
  howToUse: string;
  image: string | null;
  status: ProductStatus;
  featured: boolean;
};

export const statusLabel: Record<ProductStatus, string> = {
  available: "Disponible",
  coming_soon: "Próximamente",
};
