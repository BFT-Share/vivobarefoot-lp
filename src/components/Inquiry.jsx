import { useEffect, useState } from 'react';
import Modal from './Modal';
import { STORE } from '../lib/nav';
import { track } from '../lib/track';
import { useInquiry } from '../lib/inquiryStore';
import { sizesAnywhere, storesWith } from '../data/stock';
import { storeById } from '../data/stores';
import {
  EN,
  GLABEL,
  LANGS,
  NOT_SURE,
  REQUESTS,
  TH,
  VISITS,
  buildMessage,
  defaultLang,
  lineMessageUrl,
  sizesFor,
} from '../lib/inquiry';

// Add one colourway to the LINE list and open the sheet on the spot. Adding
// used to only relabel this button, which left people waiting for a screen
// that never came.
export function AskButton({ model, item, className = '' }) {
  const { has, toggle, setOpen } = useInquiry();
  const added = has(item.code);
  return (
    <button
      type="button"
      className={`iq-ask${added ? ' is-added' : ''} ${className}`}
      aria-pressed={added}
      onClick={() => {
        toggle({
          code: item.code,
          name: model.name,
          colour: item.cw.colour,
          g: item.g,
          price: item.cw.price ?? null,
          img: item.cw.imgs[0] || '',
          size: '',
        });
        if (!added) {
          track('inquiry_add', { model: model.name, colour: item.cw.colour });
          setOpen(true);
        }
      }}
    >
      {added ? '✓ In your LINE message' : 'Buy / ask on LINE'}
    </button>
  );
}

function Chips({ options, value, onChange, multi = false, label }) {
  const on = (o) => (multi ? value.includes(o) : value === o);
  const pick = (o) => {
    if (multi) onChange(on(o) ? value.filter((x) => x !== o) : [...value, o]);
    else onChange(on(o) ? '' : o);
  };
  return (
    <div className="iq-chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={on(o)} onClick={() => pick(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

// Most visitors arrive inside the Facebook in-app browser, which does not
// always hand a line.me link over to the LINE app. Copying the message is the
// way out of that: paste it into the chat and send.
function CopyFallback({ text }) {
  const [done, setDone] = useState(false);
  useEffect(() => setDone(false), [text]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        /* nothing else to try: the ID below is still there to type */
      }
      ta.remove();
    }
    setDone(true);
    track('inquiry_copy');
  };
  return (
    <div className="iq-alt">
      <p className="iq-alt__q">LINE didn&apos;t open?</p>
      <div className="iq-alt__row">
        <button type="button" className="iq-copy" onClick={copy}>
          {done ? '✓ Message copied' : 'Copy the message'}
        </button>
        <a className="iq-friend" href={STORE.lineUrl} target="_blank" rel="noopener noreferrer">
          Add {STORE.line}
        </a>
      </div>
      <p className="iq-alt__hint">
        {done
          ? `Open LINE, add ${STORE.line}, paste and send.`
          : `Copy it, then add ${STORE.line} on LINE and paste it into the chat.`}
      </p>
    </div>
  );
}

export function InquirySheet() {
  const { items, remove, setSize, clear, open, setOpen } = useInquiry();
  const [requests, setRequests] = useState(['Check stock']);
  const [visit, setVisit] = useState('');
  const [lang, setLang] = useState(defaultLang);
  const [details, setDetails] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (open && items.length) track('inquiry_open', { items: items.length });
  }, [open, items.length]);

  // Staff need to know which shop to look in, so each line carries its stores.
  const listed = items.map((it) => ({
    ...it,
    stores: storesWith(it.code).map((id) => storeById(id).name),
  }));
  const text = buildMessage(listed, { requests, visit, lang });
  const url = lineMessageUrl(text);
  const unsized = items.filter((it) => !it.size).length;

  return (
    <Modal open={open && items.length > 0} onClose={close} label="Send on LINE">
      <div className="iq">
        <p className="iq-eyebrow">LINE {STORE.line}</p>
        <h3 className="iq-title">
          {items.length === 1 ? 'Send this to the store' : `Send ${items.length} items to the store`}
        </h3>
        <p className="iq-lead">
          We reply with stock, your size and delivery. Pick a size if you know it — the message is
          written for you, so you only tap send.
        </p>

        <ul className="iq-list">
          {items.map((it) => (
            <li key={it.code} className="iq-item">
              <div className="iq-item__head">
                {it.img ? <img src={it.img} alt="" /> : <span className="iq-noimg" />}
                <div>
                  <b>{it.name}</b>
                  <span>
                    {it.colour} · {GLABEL[it.g]}
                    {it.price != null && ` · ฿${it.price.toLocaleString('en-US')}`}
                  </span>
                </div>
                <button
                  type="button"
                  className="iq-remove"
                  onClick={() => remove(it.code)}
                  aria-label={`Remove ${it.name}`}
                >
                  Remove
                </button>
              </div>
              <p className="iq-label">
                Size (EU)
                {sizesAnywhere(it.code).length > 0 && <span className="iq-optional"> on the shelf now</span>}
              </p>
              <Chips
                label={`${it.name} size`}
                options={[
                  ...(sizesAnywhere(it.code).length ? sizesAnywhere(it.code) : sizesFor(it.name, it.g)),
                  NOT_SURE,
                ]}
                value={it.size}
                onChange={(v) => setSize(it.code, v)}
              />
            </li>
          ))}
        </ul>

        {/* Everything below is optional, so it starts out of the way: the old
            sheet asked four questions before it would let anyone send. */}
        <button
          type="button"
          className="iq-toggle"
          aria-expanded={details}
          onClick={() => setDetails((v) => !v)}
        >
          {details ? '− ' : '+ '}
          What to ask, when you&apos;re coming
          <span className="iq-optional"> (optional)</span>
        </button>
        {details && (
          <div className="iq-more">
            <p className="iq-label">I&apos;d like to</p>
            <Chips label="Request" options={REQUESTS} value={requests} onChange={setRequests} multi />
            <p className="iq-label">Planning to visit</p>
            <Chips label="Visit" options={VISITS} value={visit} onChange={setVisit} />
          </div>
        )}

        <a
          className="iq-send"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            track('inquiry_send', { items: items.length, lang: lang === TH ? 'th' : 'en', unsized })
          }
        >
          Send on LINE
        </a>
        <p className="iq-langline">
          Message language:
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              className="iq-lang"
              aria-pressed={lang === l}
              onClick={() => setLang(l)}
            >
              {l === EN ? 'EN' : 'ไทย'}
            </button>
          ))}
        </p>

        <CopyFallback text={text} />

        <p className="iq-foot">
          <button type="button" className="iq-clear" onClick={clear}>
            Clear list
          </button>
        </p>
      </div>
    </Modal>
  );
}
