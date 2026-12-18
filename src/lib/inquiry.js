import { STORE } from './nav';

// LINE Official inquiry: the customer builds a list on the LP, and we open the
// store's LINE chat with the whole message already typed in.
// https://developers.line.biz/en/docs/messaging-api/using-line-url-scheme/#sending-text-messages

export const GLABEL = { M: "Men's", W: "Women's", K: 'Kids' };

// No per-size stock data, so these are the EU sizes the store usually carries.
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
export const SIZES = {
  M: range(40, 46),
  W: range(36, 41),
  K: range(25, 38),
};

// Kids models are sized by age group, which is part of the model name.
const KIDS_SIZES = [
  [/PRESCHOOL/i, range(25, 29)],
  [/JUNIORS?/i, range(35, 38)],
  [/KIDS/i, range(30, 34)],
];

export function sizesFor(name, g) {
  if (g === 'K') return KIDS_SIZES.find(([re]) => re.test(name))?.[1] || SIZES.K;
  return SIZES[g] || [];
}
export const NOT_SURE = 'Not sure';

export const REQUESTS = ['Check stock', 'Reserve to try in store', 'Size advice', 'Price & promotion'];
export const VISITS = ['Today', 'This week', 'Not decided'];

// The opening line is in the customer's chosen language so staff can tell who
// they're talking to; the rest stays in English for the store.
export const LANGS = {
  English: "I'd like to ask about the following items.",
  'ไทย (Thai)': 'ขอสอบถามสินค้าค่ะ/ครับ',
};

export function buildMessage(items, { requests = [], visit = '', lang = '' } = {}) {
  const lines = LANGS[lang] ? [LANGS[lang], ''] : [];
  items.forEach((it, i) => {
    lines.push(`${i + 1}) ${it.name} — ${it.colour} (${GLABEL[it.g]})`);
    lines.push(`   Size: ${it.size ? (it.size === NOT_SURE ? NOT_SURE : `EU ${it.size}`) : NOT_SURE}`);
    if (it.stores?.length) lines.push(`   In stock at: ${it.stores.join(', ')}`);
    // LINE's prefilled message is text only, so the photo goes in as a link.
    if (it.img) lines.push(`   Photo: ${new URL(it.img, window.location.origin).href}`);
  });
  lines.push('');
  if (requests.length) lines.push(`Request: ${requests.join(', ')}`);
  if (visit) lines.push(`Visit: ${visit}`);
  lines.push('(sent from website)');
  return lines.join('\n');
}

export function lineMessageUrl(text) {
  return `https://line.me/R/oaMessage/${encodeURIComponent(STORE.line)}/?${encodeURIComponent(text)}`;
}
