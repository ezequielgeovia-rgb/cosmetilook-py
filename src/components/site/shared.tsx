import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MessageCircle, Menu, X, Instagram, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { whatsappUrl, generalMessage, WHATSAPP_DISPLAY, INSTAGRAM_USER, INSTAGRAM_URL, CONTACT_EMAIL } from "@/services/whatsapp";
import { categories, consultMessage, statusLabel, type Product } from "@/data/catalog";

export const nav = [
  ["Inicio", "/"], ["Productos", "/productos"], ["Categorías", "/categorias"], ["Nosotros", "/nosotros"],
  ["Catálogo", "/catalogo"], ["Distribuidores", "/distribuidores"], ["Contacto", "/contacto"],
] as const;
export function Brand({ light = false }: { light?: boolean }) {
  return <Link to="/" className={`brand ${light ? "brand-light" : ""}`} aria-label="IYOSEI PY, ir a inicio"><span>IYOSEI<span className="brand-dot">.</span>PY</span><small>HAIR CARE PARAGUAY</small></Link>;
}
export function WhatsAppLink({ message = generalMessage, children, className = "", variant = "default" }: { message?: string; children: React.ReactNode; className?: string; variant?: "default" | "outline" | "secondary" | "ghost" }) {
  return <Button asChild variant={variant} className={className}><a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" aria-label={typeof children === "string" ? children : "Consultar por WhatsApp"}><MessageCircle size={16}/>{children}</a></Button>;
}
export function Header() {
  const [open, setOpen] = useState(false);
  return <header className="site-header"><div className="header-inner"><Brand /><nav className="desktop-nav" aria-label="Navegación principal">{nav.map(([label, to]) => <Link key={to} to={to} activeProps={{ className: "active" }} activeOptions={{ exact: true }}>{label}</Link>)}</nav><div className="header-actions"><WhatsAppLink className="header-cta">Comprar / consultar <ArrowUpRight size={15}/></WhatsAppLink><a className="mobile-wa" href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label="Consultar por WhatsApp"><MessageCircle size={21}/></a><Button variant="ghost" size="icon" className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open}>{open ? <X/> : <Menu/>}</Button></div></div>{open && <nav className="mobile-nav" aria-label="Navegación móvil">{nav.map(([label, to]) => <Link key={to} to={to} onClick={() => setOpen(false)}>{label}<ArrowUpRight size={17}/></Link>)}<WhatsAppLink className="w-full mt-3" >Comprar / consultar</WhatsAppLink></nav>}</header>;
}
export function Footer() {
  return <footer className="site-footer"><div className="container footer-grid"><div><Brand light/><p className="footer-blurb">Cuidado profesional para tu cabello, en Paraguay.</p></div><div><h3>Explorá</h3>{nav.slice(1, 5).map(([label,to]) => <Link key={to} to={to}>{label}</Link>)}</div><div><h3>Conectemos</h3>{nav.slice(5).map(([label,to]) => <Link key={to} to={to}>{label}</Link>)}<a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">WhatsApp {WHATSAPP_DISPLAY}</a><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram @{INSTAGRAM_USER}</a><a href={`mailto:${CONTACT_EMAIL}`}>Email {CONTACT_EMAIL}</a></div><div className="footer-note"><span>Una nueva forma de cuidar tu cabello.</span><ArrowUpRight size={28}/></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} IYOSEI PY. Todos los derechos reservados.</span><div><Link to="/privacidad">Política de privacidad</Link><Link to="/terminos">Términos y condiciones</Link></div></div></footer>;
}
export function FloatWhatsApp() { return <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="floating-wa" aria-label="Abrir WhatsApp" title="Consultar por WhatsApp"><MessageCircle size={26}/></a>; }
export function SectionHeading({ eyebrow, title, to, action }: { eyebrow: string; title: string; to?: string; action?: string }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>{to && <Button asChild variant="link" className="text-link"><Link to={to as "/productos" | "/categorias"}>{action || "Ver todos"}<ArrowUpRight size={16}/></Link></Button>}</div>;
}
export function StatusBadge({ status, className = "" }: { status: Product["status"]; className?: string }) {
  return <span className={`status-badge ${status === "coming_soon" ? "status-soon" : "status-available"} ${className}`}>{statusLabel[status]}</span>;
}
export function ProductPhoto({ product, eager = false }: { product: Product; eager?: boolean }) {
  return product.image
    ? <img src={product.image} alt={`${product.name} ${product.presentation}`} loading={eager ? "eager" : "lazy"} />
    : <span className="photo-pending">Foto pendiente</span>;
}
export function ConsultButton({ product, className = "", variant = "default" }: { product: Product; className?: string; variant?: "default" | "outline" | "secondary" | "ghost" }) {
  return <WhatsAppLink variant={variant} className={className} message={consultMessage(product)}>{product.status === "coming_soon" ? "Consultar disponibilidad" : "Consultar por WhatsApp"}</WhatsAppLink>;
}
export function ProductCard({ product }: { product: Product }) {
  return <article className="product-card"><Link to="/productos/$slug" params={{ slug: product.slug }} className="product-image"><ProductPhoto product={product}/><StatusBadge status={product.status} className="card-status"/></Link><div className="product-info"><span className="product-kicker">{product.line} / {product.category}</span><Link to="/productos/$slug" params={{ slug: product.slug }}><h3>{product.name}</h3></Link><p>{product.description || "Información en preparación."}</p><span className="product-presentation">{product.presentation}</span><div className="product-actions"><Button asChild variant="link" className="text-link"><Link to="/productos/$slug" params={{ slug: product.slug }}>Ver producto <ArrowRight size={15}/></Link></Button><ConsultButton variant="ghost" className="consult-link" product={product}/></div></div></article>;
}
export function ProductGrid({ items }: { items: Product[] }) { return <div className="product-grid">{items.map(p => <ProductCard key={p.id} product={p}/>)}</div>; }
export function CategoryCard({ category }: { category: typeof categories[number] }) { return <Link to="/productos" search={{ categoria: category.name }} className="category-card category-card-product">{category.image && <img src={category.image} alt={`Productos de la categoría ${category.name}`} loading="lazy"/>}<span className="category-overlay"><span><small>{category.count} PRODUCTOS</small><strong>{category.name}</strong><em>{category.description}</em><span className="category-action">Ver productos <ArrowUpRight size={16}/></span></span></span></Link>; }
export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) { return <div className="page-intro container"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>; }
export function ContactDetails() { return <div className="contact-details"><div><MessageCircle size={18}/><span>WhatsApp <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer"><strong>{WHATSAPP_DISPLAY}</strong></a></span></div><div><Instagram size={18}/><span>Instagram <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"><strong>@{INSTAGRAM_USER}</strong></a></span></div><div><Mail size={18}/><span>Email <a href={`mailto:${CONTACT_EMAIL}`}><strong>{CONTACT_EMAIL}</strong></a></span></div></div>; }
