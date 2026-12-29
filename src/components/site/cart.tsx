import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { MessageCircle, Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatGs, useCatalog, useSettings, type Product } from "@/data/catalog";
import { CART_KEY, orderItems, orderMessage, orderTotal, parseLines, setQty as setLineQty, type CartLines } from "@/data/cart";
import { useT } from "@/data/site-content";
import { whatsappUrl } from "@/services/whatsapp";

type CartApi = {
  lines: CartLines;
  qtyOf: (id: string) => number;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
};
const none: CartApi = { lines: {}, qtyOf: () => 0, setQty: () => {}, clear: () => {}, open: false, setOpen: () => {} };
const CartContext = createContext<CartApi>(none);
export const useCart = () => useContext(CartContext);

/** Guarda el pedido en el teléfono de la clienta para que no se pierda al cerrar la página. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLines>({});
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { setLines(parseLines(JSON.parse(localStorage.getItem(CART_KEY) ?? "{}"))); } catch { /* sin almacenamiento disponible */ }
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== CART_KEY) return;
      try { setLines(parseLines(JSON.parse(e.newValue ?? "{}"))); } catch { /* ignorar */ }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(CART_KEY, JSON.stringify(lines)); } catch { /* ignorar */ }
  }, [lines, ready]);
  const setQty = useCallback((id: string, qty: number) => setLines((l) => setLineQty(l, id, qty)), []);
  const clear = useCallback(() => setLines({}), []);
  const api = useMemo<CartApi>(() => ({ lines, qtyOf: (id) => lines[id] ?? 0, setQty, clear, open, setOpen }), [lines, setQty, clear, open]);
  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

function useOrder() {
  const { lines } = useCart();
  const { products } = useCatalog();
  const s = useSettings();
  const t = useT();
  const items = useMemo(() => orderItems(lines, products), [lines, products]);
  const totals = orderTotal(items);
  const href = whatsappUrl(s.whatsapp_number, orderMessage(items, t("order.intro"), t("order.outro")));
  return { items, ...totals, href };
}

export function QtyStepper({ qty, name, onChange, compact = false, plusRef, className = "" }: {
  qty: number; name: string; onChange: (qty: number) => void; compact?: boolean; plusRef?: React.Ref<HTMLButtonElement>; className?: string;
}) {
  return (
    <div className={`qty-stepper${compact ? " is-compact" : ""} ${className}`} role="group" aria-label={`Cantidad de ${name}`}>
      <button type="button" aria-label="Quitar uno" onClick={() => onChange(qty - 1)}><Minus size={16} /></button>
      <output aria-live="polite">{qty}</output>
      <button ref={plusRef} type="button" aria-label="Agregar uno" onClick={() => onChange(qty + 1)}><Plus size={16} /></button>
    </div>
  );
}

/** Botón "Agregar al pedido" que se convierte en selector de cantidad. Solo para productos disponibles. */
export function AddToCart({ product, className = "" }: { product: Product; className?: string }) {
  const { qtyOf, setQty } = useCart();
  const qty = qtyOf(product.id);
  const addRef = useRef<HTMLButtonElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<"plus" | "add" | null>(null);
  // Al cambiar de botón a selector (y al revés) se mantiene el foco para quien navega con teclado.
  useEffect(() => {
    if (focusNext.current === "plus" && qty > 0) plusRef.current?.focus();
    if (focusNext.current === "add" && qty === 0) addRef.current?.focus();
    focusNext.current = null;
  }, [qty]);
  if (product.status !== "available") return null;
  if (qty === 0) {
    return (
      <button ref={addRef} type="button" aria-label={`Agregar al pedido: ${product.name}`} className={`add-btn ${className}`} onClick={() => { focusNext.current = "plus"; setQty(product.id, 1); }}>
        <Plus size={16} /> <span>Agregar<span className="label-extra"> al pedido</span></span>
      </button>
    );
  }
  return <QtyStepper qty={qty} name={product.name} className={className} plusRef={plusRef} onChange={(q) => { if (q <= 0) focusNext.current = "add"; setQty(product.id, q); }} />;
}

export function CartButton() {
  const { setOpen } = useCart();
  const { units } = useOrder();
  return (
    <button type="button" className="cart-button" onClick={() => setOpen(true)} aria-label={units ? `Tu pedido, ${units} ${units === 1 ? "producto" : "productos"}` : "Tu pedido"}>
      <ShoppingBag size={21} />
      {units > 0 && <span key={units} className="cart-count" aria-hidden="true">{units}</span>}
    </button>
  );
}

function OrderButton({ className }: { className: string }) {
  const { setOpen } = useCart();
  const { units, total, priced } = useOrder();
  if (units === 0) return null;
  return (
    <button type="button" className={className} onClick={() => setOpen(true)}>
      <span><ShoppingBag size={18} /> Ver pedido ({units})</span>
      {priced > 0 && <strong>{formatGs(total)}</strong>}
    </button>
  );
}

/** Barra fija "Ver pedido" que aparece cuando ya hay productos agregados. */
export function CartBar() {
  const { open } = useCart();
  return open ? null : <OrderButton className="cart-bar" />;
}

/** "Ver pedido" dentro de la barra de compra de la ficha, en celular. */
export function ViewOrderButton() {
  return <OrderButton className="buy-bar-order" />;
}

export function CartSheet() {
  const { open, setOpen, setQty, clear } = useCart();
  const { items, total, priced, unpriced, href } = useOrder();
  const [confirmClear, setConfirmClear] = useState(false);
  useEffect(() => { if (!open) setConfirmClear(false); }, [open]);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="cart-sheet">
        <SheetHeader className="cart-head">
          <SheetTitle>Tu pedido</SheetTitle>
          <SheetDescription>Revisá las cantidades y enviá el pedido por WhatsApp.</SheetDescription>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Todavía no agregaste productos.</p>
            <Button asChild variant="outline"><Link to="/productos" onClick={() => setOpen(false)}>Ver productos</Link></Button>
          </div>
        ) : (
          <>
            <ul className="cart-list">
              {items.map(({ product: p, qty }) => (
                <li key={p.id} className="cart-item">
                  <Link to="/productos/$slug" params={{ slug: p.slug }} className="cart-thumb" onClick={() => setOpen(false)} aria-hidden="true" tabIndex={-1}>
                    {p.image ? <img src={p.image} alt="" /> : null}
                  </Link>
                  <div className="cart-info">
                    <Link to="/productos/$slug" params={{ slug: p.slug }} className="cart-name" onClick={() => setOpen(false)}>{p.name}</Link>
                    {p.presentation && <span className="cart-meta">{p.presentation}</span>}
                    <span className="cart-price">{p.price == null ? "Consultar precio" : formatGs(p.price * qty)}</span>
                    <div className="cart-controls">
                      <QtyStepper compact qty={qty} name={p.name} onChange={(q) => setQty(p.id, q)} />
                      <button type="button" className="cart-remove" onClick={() => setQty(p.id, 0)}>Quitar</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="cart-foot">
              <div className="cart-total"><span>Total estimado</span><strong>{priced > 0 ? formatGs(total) : "A consultar"}</strong></div>
              <p className="cart-note">
                {unpriced > 0 && `${unpriced} ${unpriced === 1 ? "producto sin precio" : "productos sin precio"}. `}
                Confirmamos precios, disponibilidad y entrega por WhatsApp.
              </p>
              <a className="cart-send" href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> Enviar pedido por WhatsApp</a>
              <button type="button" className="cart-clear" onClick={() => { if (confirmClear) { clear(); setConfirmClear(false); } else setConfirmClear(true); }}>
                {confirmClear ? "Tocá de nuevo para vaciar" : "Vaciar pedido"}
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
