import { useState } from 'react';
import Modal from './Modal';
import { STORE } from '../lib/nav';
import { useInquiry } from '../lib/inquiryStore';
import { sizesAnywhere, storesWith } from '../data/stock';
import { storeById } from '../data/stores';
import { GLABEL, LANGS, NOT_SURE, REQUESTS, VISITS, buildMessage, lineMessageUrl, sizesFor } from '../lib/inquiry';

// Add / remove one colourway (in one gender's size) from the LINE inquiry list.
export function AskButton({ model, item, className = '' }) {
  const { has, toggle } = useInquiry();
  const added = has(item.code);
  return (
    <button
      type="button"
      className={`iq-ask${added ? ' is-added' : ''} ${className}`}
      aria-pressed={added}
      onClick={() =>
        toggle({
          code: item.code,
          name: model.name,
          colour: item.cw.colour,
          g: item.g,
          img: item.cw.imgs[0] || '',
          size: '',
        })
      }
    >
      {added ? '✓ Added to LINE inquiry' : '+ Ask on LINE'}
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

export function InquirySheet() {
  const { items, remove, setSize, clear, open, setOpen } = useInquiry();
  const [requests, setRequests] = useState(['Check stock']);
  const [visit, setVisit] = useState('');
  const [lang, setLang] = useState('');
  const close = () => setOpen(false);

  // Staff need to know which shop to look in, so each line carries its stores.
  const listed = items.map((it) => ({
    ...it,
    stores: storesWith(it.code).map((id) => storeById(id).name),
  }));
  const url = lineMessageUrl(buildMessage(listed, { requests, visit, lang }));

  return (
    <Modal open={open && items.length > 0} onClose={close} label="Ask on LINE">
      <div className="iq">
        <p className="iq-eyebrow">LINE {STORE.line}</p>
        <h3 className="iq-title">Ask about {items.length === 1 ? 'this item' : `${items.length} items`}</h3>
        <p className="iq-lead">Pick your size and what you'd like to know. We'll open LINE with the message ready — just tap send.</p>

        <ul className="iq-list">
          {items.map((it) => (
            <li key={it.code} className="iq-item">
              <div className="iq-item__head">
                {it.img ? <img src={it.img} alt="" /> : <span className="iq-noimg" />}
                <div>
                  <b>{it.name}</b>
                  <span>
                    {it.colour} · {GLABEL[it.g]}
                  </span>
                </div>
                <button type="button" className="iq-remove" onClick={() => remove(it.code)} aria-label={`Remove ${it.name}`}>
                  Remove
                </button>
              </div>
              <p className="iq-label">
                Size (EU)
                {sizesAnywhere(it.code).length > 0 && (
                  <span className="iq-optional"> on the shelf now</span>
                )}
              </p>
              <Chips
                label={`${it.name} size`}
                options={[
                  ...(sizesAnywhere(it.code).length
                    ? sizesAnywhere(it.code)
                    : sizesFor(it.name, it.g)),
                  NOT_SURE,
                ]}
                value={it.size}
                onChange={(v) => setSize(it.code, v)}
              />
            </li>
          ))}
        </ul>

        <p className="iq-label">I'd like to</p>
        <Chips label="Request" options={REQUESTS} value={requests} onChange={setRequests} multi />

        <p className="iq-label">
          Planning to visit <span className="iq-optional">(optional)</span>
        </p>
        <Chips label="Visit" options={VISITS} value={visit} onChange={setVisit} />

        <p className="iq-label">Message language</p>
        <Chips label="Message language" options={Object.keys(LANGS)} value={lang} onChange={setLang} />

        {lang ? (
          <a className="iq-send" href={url} target="_blank" rel="noopener noreferrer">
            Send on LINE
          </a>
        ) : (
          <button type="button" className="iq-send" disabled>
            Choose a language to send
          </button>
        )}
        <p className="iq-foot">
          LINE didn't open?{' '}
          <a href={STORE.lineUrl} target="_blank" rel="noopener noreferrer">
            Add us as a friend
          </a>{' '}
          ({STORE.line}) and try again.
          <button type="button" className="iq-clear" onClick={clear}>
            Clear list
          </button>
        </p>
      </div>
    </Modal>
  );
}
