import { API_BASE_URL } from "@/lib/config";
import type { Product } from "@/lib/types";

/**
 * Product list for display-only sections. Next keeps the last good response and
 * refreshes it at most once a minute, so a failed request does not empty the
 * page. Only 200 responses are stored. Stock is checked again by the cart.
 */
export async function getCatalogForDisplay(): Promise<Product[]> {
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        next: { revalidate: 60 },
      });
      if (response.ok) return (await response.json()) as Product[];
      lastError = new Error(`Product list returned ${response.status}`);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
}
