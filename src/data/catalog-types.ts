export type ProductStatus = "available" | "coming_soon" | "out_of_stock";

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
  gallery: string[];
  status: ProductStatus;
  featured: boolean;
  featuredOrder: number;
  price: number | null;
  compareAtPrice: number | null;
  isOffer: boolean;
  discountPercent: number | null;
};

export type Combo = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  status: ProductStatus;
  comboPrice: number | null;
  normalPrice: number | null;
  items: { product: Product; quantity: number }[];
};

export type SiteSettings = {
  company_name: string; trade_name: string; whatsapp_number: string; whatsapp_display: string;
  instagram_user: string; email: string; address: string; city: string; department: string; about_text: string;
  general_message: string; product_message: string; soon_message: string; combo_message: string;
  logo_url: string | null; favicon_url: string | null; catalog_pdf_url: string | null;
};

export const statusLabel: Record<ProductStatus, string> = {
  available: "Disponible",
  coming_soon: "Próximamente",
  out_of_stock: "Sin stock",
};

export const formatGs = (n: number) => `Gs. ${Math.round(n).toLocaleString("es-PY")}`;
