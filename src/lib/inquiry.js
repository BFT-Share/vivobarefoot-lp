import { STORE } from './nav';

// LINE Official inquiry: the customer builds a list on the LP, and we open the
// store's LINE chat with the whole message already typed in.
// https://developers.line.biz/en/docs/messaging-api/using-line-url-scheme/#sending-text-messages

export const GLABEL = { M: "Men's", W: "Women's", K: 'Kids' };

// No per-size stock data, so these are the general EU ranges per gender.
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
export const SIZES = {
  M: range(39, 47),
  W: range(35, 42),
  K: range(24, 35),
};
export const NOT_SURE = 'Not sure';

export const REQUESTS = ['Check stock', 'Reserve to try in store', 'Size advice', 'Price & promotion'];
export const VISITS = ['Today', 'This week', 'Not decided'];

export function buildMessage(items, { requests = [], visit = '' } = {}) {
  const lines = ["Hi Barefootinc! I'd like to ask about:", ''];
  items.forEach((it, i) => {
    lines.push(`${i + 1}) ${it.name} — ${it.colour} (${GLABEL[it.g]})`);
    lines.push(`   Size: ${it.size ? (it.size === NOT_SURE ? NOT_SURE : `EU ${it.size}`) : NOT_SURE}`);
    lines.push(`   Code: ${it.code}`);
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
