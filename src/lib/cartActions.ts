import { $cartToastMessage, addToCart } from './cartStore';

/** Adds one of each product, then replaces the per-product toasts with a single summary. */
export function addProductsToCart(productIds: readonly string[], message: string): void {
  for (const productId of productIds) addToCart(productId);
  $cartToastMessage.set(message);
}
