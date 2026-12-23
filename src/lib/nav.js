import { CONTACT, STORES } from '../data/stores';

export const NAV = [
  { id: 'why', label: 'Why Barefoot' },
  { id: 'lineup', label: 'Lineup' },
  { id: 'visit', label: 'Visit Us' },
  { id: 'faq', label: 'FAQ' },
];

// Kept for the parts of the page that only ever speak about the flagship store
// and for the shared contact details. The full list lives in data/stores.js.
export const STORE = { ...STORES[0], ...CONTACT };

export const HOURS = STORES[0].hours;

export const HEADER_OFFSET = 92; // announcement bar + header

export function scrollToId(e, id) {
  if (e) e.preventDefault();
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
  window.scrollTo({ top: y, behavior: 'smooth' });
}
