import { STORE } from './nav';

// LINE Official inquiry: the customer builds a list on the LP, and we open the
// store's LINE chat with the whole message already typed in.
// https://developers.line.biz/en/docs/messaging-api/using-line-url-scheme/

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

export const REQUESTS = ['Check stock', 'Buy & deliver', 'Reserve to try in store', 'Size advice'];
export const VISITS = ['Today', 'This week', 'Not decided'];

export const EN = 'English';
export const TH = 'ไทย (Thai)';
export const LANGS = [EN, TH];

// Nearly every visitor is in Thailand, so the message goes out in Thai unless
// the phone says otherwise. Staff read the language they are replied to in.
export function defaultLang() {
  try {
    const tags = navigator.languages?.length ? navigator.languages : [navigator.language || ''];
    return tags.some((t) => /^th\b/i.test(t)) ? TH : EN;
  } catch {
    return EN;
  }
}

// The whole message is written in the customer's language, not just its first
// line: a Thai customer sending an English body gets an English reply.
const COPY = {
  [EN]: {
    open: "I'd like to ask about the following items.",
    g: GLABEL,
    size: 'Size',
    notSure: NOT_SURE,
    at: 'In stock at',
    photo: 'Photo',
    price: 'Price',
    total: 'Total',
    request: 'Request',
    visit: 'Visit',
    from: '(sent from the website)',
    req: {},
    vis: {},
  },
  [TH]: {
    open: 'สนใจสินค้าตามรายการนี้ค่ะ/ครับ',
    g: { M: 'ผู้ชาย', W: 'ผู้หญิง', K: 'เด็ก' },
    size: 'ไซส์',
    notSure: 'ยังไม่แน่ใจ',
    at: 'มีสต็อกที่',
    photo: 'รูป',
    price: 'ราคา',
    total: 'รวม',
    request: 'ต้องการ',
    visit: 'จะเข้าร้าน',
    from: '(ส่งจากเว็บไซต์)',
    req: {
      'Check stock': 'เช็คสต็อก',
      'Buy & deliver': 'สั่งซื้อและจัดส่ง',
      'Reserve to try in store': 'จองไว้ลองที่ร้าน',
      'Size advice': 'ขอคำแนะนำเรื่องไซส์',
    },
    vis: { Today: 'วันนี้', 'This week': 'สัปดาห์นี้', 'Not decided': 'ยังไม่ระบุ' },
  },
};

const baht = (n) => `฿${n.toLocaleString('en-US')}`;

export function buildMessage(items, { requests = [], visit = '', lang = EN } = {}) {
  const t = COPY[lang] || COPY[EN];
  const lines = [t.open, ''];
  items.forEach((it, i) => {
    lines.push(`${i + 1}) ${it.name} — ${it.colour} (${t.g[it.g]})`);
    lines.push(`   ${t.size}: ${it.size && it.size !== NOT_SURE ? `EU ${it.size}` : t.notSure}`);
    // Staff quote the total, so the price the customer saw travels with the item.
    if (it.price != null) lines.push(`   ${t.price}: ${baht(it.price)}`);
    if (it.stores?.length) lines.push(`   ${t.at}: ${it.stores.join(', ')}`);
    // LINE's prefilled message is text only, so the photo goes in as a link.
    if (it.img) lines.push(`   ${t.photo}: ${new URL(it.img, window.location.origin).href}`);
  });
  const total = items.reduce((sum, it) => sum + (it.price || 0), 0);
  if (items.length > 1 && total) lines.push(`   ${t.total}: ${baht(total)}`);
  lines.push('');
  if (requests.length) lines.push(`${t.request}: ${requests.map((r) => t.req[r] || r).join(', ')}`);
  if (visit) lines.push(`${t.visit}: ${t.vis[visit] || visit}`);
  lines.push(t.from);
  return lines.join('\n');
}

export function lineMessageUrl(text) {
  return `https://line.me/R/oaMessage/${encodeURIComponent(STORE.line)}/?${encodeURIComponent(text)}`;
}
