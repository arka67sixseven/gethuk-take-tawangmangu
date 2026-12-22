import { atom, computed } from 'nanostores';
import { getProductById, type Product } from '@/data/products';
import { StoredCartArraySchema, type CartItemInput } from './validation';

const SESSION_CART_KEY = 'gt_cart_v1';
const MIN_QTY = 1;
const MAX_QTY = 99;
const MAX_SKUS = 20;

export interface HydratedCartItem {
  readonly product: Product;
  readonly quantity: number;
  readonly lineTotal: number;
}

/**
 * Cross-island synchronized stores powered by Nanostores.
 * Strictly stores non-PII { productId, quantity } pairs only.
 * Zero PII is ever written to sessionStorage or localStorage.
 */
export const $rawCartItems = atom<readonly CartItemInput[]>([]);
export const $isCartOpen = atom<boolean>(false);
export const $activeModalProductId = atom<string | null>(null);
export const $cartToastMessage = atom<string | null>(null);

let hasHydrated = false;
let toastTimer: ReturnType<typeof setTimeout> | null = null;

function persistSessionCart(items: readonly CartItemInput[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (items.length === 0) {
      window.sessionStorage.removeItem(SESSION_CART_KEY);
      return;
    }
    window.sessionStorage.setItem(SESSION_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private-mode restriction safely
  }
}

function deduplicateAndClamp(items: readonly CartItemInput[]): CartItemInput[] {
  const merged = new Map<string, number>();
  for (const entry of items) {
    if (!getProductById(entry.productId) || !Number.isFinite(entry.quantity)) continue;
    const existing = merged.get(entry.productId) ?? 0;
    const clamped = Math.min(MAX_QTY, Math.max(MIN_QTY, existing + Math.trunc(entry.quantity)));
    merged.set(entry.productId, clamped);
    if (merged.size >= MAX_SKUS) break;
  }
  return Array.from(merged.entries()).map(([productId, quantity]) => ({ productId, quantity }));
}

export function hydrateCartFromSession(force: boolean = false): void {
  if ((hasHydrated && !force) || typeof window === 'undefined') return;
  hasHydrated = true;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CART_KEY);
    if (!raw) {
      if (force) $rawCartItems.set([]);
      return;
    }
    const json: unknown = JSON.parse(raw);
    const parsed = StoredCartArraySchema.safeParse(json);
    if (parsed.success) {
      const normalized = deduplicateAndClamp(parsed.data);
      $rawCartItems.set(normalized);
      persistSessionCart(normalized);
    } else {
      $rawCartItems.set([]);
      window.sessionStorage.removeItem(SESSION_CART_KEY);
    }
  } catch {
    $rawCartItems.set([]);
    try {
      window.sessionStorage.removeItem(SESSION_CART_KEY);
    } catch {
      // Ignore cleanup error
    }
  }
}

function showCartToast(message: string): void {
  $cartToastMessage.set(message);
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    $cartToastMessage.set(null);
  }, 2600);
}

export const $cartItems = computed($rawCartItems, (rawItems): readonly HydratedCartItem[] => {
  const hydrated: HydratedCartItem[] = [];
  for (const item of rawItems) {
    if (!Number.isFinite(item.quantity)) continue;
    const product = getProductById(item.productId);
    if (!product) continue;
    const clampedQty = Math.min(MAX_QTY, Math.max(MIN_QTY, Math.trunc(item.quantity)));
    hydrated.push({
      product,
      quantity: clampedQty,
      lineTotal: product.price * clampedQty,
    });
  }
  return hydrated;
});

export const $cartTotalCount = computed($cartItems, (items) =>
  items.reduce((acc, item) => acc + item.quantity, 0)
);

export const $cartSubtotal = computed($cartItems, (items) =>
  items.reduce((acc, item) => acc + item.lineTotal, 0)
);

export function addToCart(productId: string, delta: number = 1): void {
  if (!Number.isFinite(delta) || delta <= 0) return;
  const product = getProductById(productId);
  if (!product) return;

  const safeDelta = Math.max(1, Math.min(MAX_QTY, Math.trunc(delta)));
  const current = $rawCartItems.get();
  const existingIndex = current.findIndex((entry) => entry.productId === productId);

  let next: CartItemInput[];
  if (existingIndex >= 0) {
    next = current.map((entry, idx) =>
      idx === existingIndex
        ? { productId: entry.productId, quantity: Math.min(MAX_QTY, entry.quantity + safeDelta) }
        : entry
    );
  } else {
    if (current.length >= MAX_SKUS) {
      showCartToast('Keranjang sudah mencapai batas maksimal 20 jenis produk.');
      return;
    }
    next = [...current, { productId, quantity: Math.min(MAX_QTY, safeDelta) }];
  }

  $rawCartItems.set(next);
  persistSessionCart(next);
  showCartToast(`${product.name} ditambahkan ke keranjang.`);
}

export function setCartItemQuantity(productId: string, quantity: number): void {
  if (!Number.isFinite(quantity)) return;

  const current = $rawCartItems.get();
  if (quantity <= 0) {
    const next = current.filter((entry) => entry.productId !== productId);
    $rawCartItems.set(next);
    persistSessionCart(next);
    return;
  }

  if (!getProductById(productId)) return;
  const clamped = Math.min(MAX_QTY, Math.max(MIN_QTY, Math.trunc(quantity)));
  const exists = current.some((entry) => entry.productId === productId);

  const next = exists
    ? current.map((entry) =>
        entry.productId === productId ? { productId, quantity: clamped } : entry
      )
    : current.length < MAX_SKUS
      ? [...current, { productId, quantity: clamped }]
      : [...current];

  $rawCartItems.set(next);
  persistSessionCart(next);
}

export function removeFromCart(productId: string): void {
  const next = $rawCartItems.get().filter((entry) => entry.productId !== productId);
  $rawCartItems.set(next);
  persistSessionCart(next);
}

export function clearCart(): void {
  $rawCartItems.set([]);
  persistSessionCart([]);
}

export function openCartDrawer(): void {
  $activeModalProductId.set(null);
  $isCartOpen.set(true);
}

export function closeCartDrawer(): void {
  $isCartOpen.set(false);
}

export function openProductModal(productId: string): void {
  if (!getProductById(productId)) return;
  $activeModalProductId.set(productId);
}

export function closeProductModal(): void {
  $activeModalProductId.set(null);
}
