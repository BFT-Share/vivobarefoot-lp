// Vivo stock per store, read from the Zort-backed stock dashboard
// (https://bft-stock.vercel.app/#vivo) and frozen here as a snapshot.
// Keys are Vivobarefoot product codes (209xxx = women's, 309xxx = men's),
// values are EU size -> pairs on the shelf at that store.
// Refresh by re-reading the dashboard; see README.
export const STOCK_AS_OF = '2026-12-18';

export const STOCK = {
  '105099-01': { kv: { 30: 1, 31: 1, 32: 1, 33: 1, 34: 1 } },
  '115099-01': { kv: { 35: 1, 36: 1, 37: 1, 38: 1 } },
  '165459-05': { kv: { 25: 1, 26: 1, 27: 1, 28: 1, 29: 1 } },
  '209062-01': { kv: { 35: 1, 37: 1, 38: 1 } },
  '209123-01': { kv: { 36: 1, 37: 2, 38: 2, 39: 1, 40: 1 } },
  '209123-02': { kv: { 36: 1, 38: 1, 39: 2, 40: 1 } },
  '209253-01': { kv: { 36: 1, 37: 2, 39: 2 }, clp: { 36: 1, 37: 2, 38: 1, 39: 2 } },
  '209253-03': { kv: { 36: 2, 37: 1, 38: 1, 39: 1, 40: 1 }, clp: { 36: 1, 37: 1, 38: 1, 39: 1 } },
  '209253-04': { kv: { 36: 1, 37: 3, 38: 3, 39: 3 }, clp: { 37: 2, 38: 2, 39: 2 } },
  '209253-05': { kv: { 36: 1, 37: 2, 38: 2, 39: 2, 40: 1 }, clp: { 38: 1, 39: 1 } },
  '209253-07': { kv: { 37: 1, 40: 1 } },
  '209305-01': { kv: { 35: 1, 36: 1, 37: 1, 38: 1, 39: 1 } },
  '209548-05': { kv: { 40: 1, 41: 1 } },
  '209548-08': { kv: { 36: 1, 37: 1, 40: 2, 41: 1 }, clp: { 40: 1, 41: 1 } },
  '209548-14': { clp: { 38: 1, 39: 1 } },
  '209576-03': { kv: { 36: 1, 37: 2, 38: 3, 39: 2, 40: 1 } },
  '209600-06': { kv: { 36: 1 } },
  '305102-01': { kv: { 42: 2, 43: 1, 44: 1 } },
  '309062-01': { kv: { 40: 1, 42: 1, 43: 1, 44: 1 } },
  '309123-01': { kv: { 43: 1 } },
  '309123-02': { kv: { 40: 1, 41: 1, 43: 2, 46: 1 } },
  '309123-07': { kv: { 42: 1, 45: 1, 46: 1 } },
  '309253-01': { kv: { 41: 1, 42: 1, 43: 3, 44: 1, 45: 1, 47: 1 }, clp: { 41: 1, 42: 1, 43: 1, 44: 1, 45: 1 } },
  '309253-03': { kv: { 40: 1, 41: 1, 42: 1, 43: 1, 44: 1, 45: 1 } },
  '309253-04': { kv: { 41: 2, 42: 4, 43: 3, 44: 2 }, clp: { 41: 2, 42: 2, 43: 2, 44: 1 } },
  '309253-05': { kv: { 41: 1, 42: 1 } },
  '309305-01': { kv: { 45: 1 }, clp: { 40: 1, 45: 1 } },
  '309646-02': { kv: { 42: 2, 43: 2, 44: 1 }, clp: { 42: 1, 43: 1, 44: 1 } },
  '309553-01': { kv: { 40: 1, 43: 1, 45: 1 } },
  '309576-03': { kv: { 40: 1, 42: 2, 43: 1, 44: 1, 45: 1, 46: 1 }, clp: { 41: 1, 44: 1, 45: 1 } },
  '309600-01': { kv: { 43: 1 } },
  '309648-05': { kv: { 41: 1, 42: 1, 43: 1, 44: 1, 45: 1, 46: 1 }, clp: { 41: 1, 43: 1, 44: 1, 45: 1 } },
  '309648-15': { kv: { 43: 1 } },
};

/** Pairs of a given product code at a store, 0 when none. */
export function stockAt(code, store) {
  const sizes = STOCK[code]?.[store];
  if (!sizes) return 0;
  return Object.values(sizes).reduce((a, b) => a + b, 0);
}

/** EU sizes of a product code on the shelf at a store, low to high. */
export function sizesAt(code, store) {
  const sizes = STOCK[code]?.[store];
  return sizes ? Object.keys(sizes).sort((a, b) => Number(a) - Number(b)) : [];
}

/** Store ids that have the product code on the shelf, in STORES order. */
export function storesWith(code) {
  const at = STOCK[code];
  if (!at) return [];
  return ['kv', 'clp'].filter((id) => stockAt(code, id) > 0);
}

/** True when any store has the code on the shelf. */
export function inStock(code) {
  return storesWith(code).length > 0;
}

/** Total pairs of a code across every store. */
export function pairsOf(code) {
  return storesWith(code).reduce((a, id) => a + stockAt(code, id), 0);
}

/** EU sizes of a code on the shelf at any store, low to high, de-duplicated. */
export function sizesAnywhere(code) {
  const all = storesWith(code).flatMap((id) => sizesAt(code, id));
  return [...new Set(all)].sort((a, b) => Number(a) - Number(b));
}
