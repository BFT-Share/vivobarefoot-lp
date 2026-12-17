import { useEffect, useMemo, useRef, useState } from 'react';
import { LINEUP, LINEUP_TEXT as L } from '../data/lineup';
import { STOCK_AS_OF, inStock, pairsOf, sizesAt, storesWith } from '../data/stock';
import { STORES, storeById } from '../data/stores';
import { AskButton } from './Inquiry';
import './Lineup.css';

// Ported from vivo-lineup-amber.vercel.app — the "In store" and "Coming soon" tabs
// merged into one in-stock list. Event-only colourways are not included.

const CATS = ['training', 'running', 'trail', 'everyday', 'kids'];
const CATNAME = { training: 'Training', running: 'Running', trail: 'Trail', everyday: 'Everyday', kids: 'Kids' };
const GLABEL = { M: "Men's", W: "Women's", K: 'Kids' };
const GENDERS = [
  { v: 'all', label: L.allG },
  { v: 'M', label: GLABEL.M },
  { v: 'W', label: GLABEL.W },
  { v: 'K', label: GLABEL.K },
];
const KIND = { stock: 'r' };
const NOTE =
  "Only what is on the shelf in Bangkok right now is listed. Each colour shows which store has it and the sizes left there. Colours are listed separately for men's and women's sizes — tap one to see it. Prices are list prices in Thai baht.";
const asOf = new Date(STOCK_AS_OF).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const fmt = (n) => n.toLocaleString('en-US');
const gMatch = (cg, g) => g === 'all' || cg === g || (cg === 'MW' && (g === 'W' || g === 'M'));
const fitText = (f) => (!f ? '' : /large/i.test(f) ? L.fitLarge : /true/i.test(f) ? L.fitTrue : f);
const weightText = (w) => `${w.grams}g` + (w.eu ? ` (${w.g === 'W' ? 'WOMENS' : 'MENS'} EU${w.eu})` : '');

// Product code of a colourway in a given gender size, or null if not stocked.
function codeFor(cw, g) {
  if (cw.g === 'MW') return g === 'W' ? cw.codes[0] : g === 'M' ? cw.codes[1] : null;
  return cw.g === g ? cw.codes[0] : null;
}

// Colourways split into one row per gender: [{ g, items: [{ cw, g, code }] }].
// `keep` drops the sizes a store does not have on the shelf.
function genderRows(cws, filter = 'all', keep = () => true) {
  return ['M', 'W', 'K']
    .filter((g) => filter === 'all' || filter === g)
    .map((g) => ({
      g,
      items: cws.flatMap((cw) => {
        const code = codeFor(cw, g);
        return code && keep(code) ? [{ cw, g, code }] : [];
      }),
    }))
    .filter((r) => r.items.length);
}

function pickItem(rows, s) {
  const all = rows.flatMap((r) => r.items);
  return (
    (s && all.find((i) => i.cw.code === s.code && i.g === s.g)) ||
    (s && all.find((i) => i.cw.code === s.code)) ||
    all[0]
  );
}

function SwatchRows({ rows, cur, onSelect }) {
  return (
    <div className="lu-rows">
      {rows.map((r) => (
        <div key={r.g} className="lu-row">
          <span className="lu-row__label">{GLABEL[r.g]}</span>
          <div className="lu-swatches" role="group" aria-label={`${GLABEL[r.g]} colours`}>
            {r.items.map((it) => (
              <button
                key={it.code}
                className="lu-sw"
                aria-pressed={it.code === cur.code}
                title={`${it.cw.colour} — ${GLABEL[it.g]}`}
                onClick={() => onSelect(it)}
              >
                <Img src={it.cw.imgs[0]} alt={`${it.cw.colour} ${GLABEL[it.g]}`} />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Selected({ item, dark }) {
  return (
    <div className={`lu-cwname${dark ? ' lu-cwname--dark' : ''}`}>
      <b>{item.cw.colour}</b>
      <span className="lu-gpill">{GLABEL[item.g]}</span>
    </div>
  );
}

function Img({ src, alt = '' }) {
  return src ? <img src={src} alt={alt} loading="lazy" /> : <span className="lu-ph">{L.noImg}</span>;
}

// Which of the two stores has this colourway, shown next to the list price.
function StoreTags({ code }) {
  const ids = storesWith(code);
  if (!ids.length) return null;
  return (
    <span className="lu-at" aria-label={`In stock at ${ids.map((id) => storeById(id).name).join(' and ')}`}>
      {ids.map((id) => (
        <span key={id} className={`lu-at__tag lu-at__tag--${id}`}>
          {storeById(id).short}
        </span>
      ))}
    </span>
  );
}

function Price({ cw, code }) {
  if (cw.price == null)
    return (
      <div className="lu-price">
        <span className="lu-now lu-tbd">{L.priceTBD}</span>
        {code && <StoreTags code={code} />}
      </div>
    );
  return (
    <div className="lu-price">
      <span className="lu-now">฿{fmt(cw.price)}</span>
      <span className="lu-unit">{L.listPrice}</span>
      {code && <StoreTags code={code} />}
    </div>
  );
}

// EU sizes still on the shelf, listed store by store.
function StoreSizes({ code }) {
  const ids = storesWith(code);
  if (!ids.length) return null;
  return (
    <ul className="lu-shelf">
      {ids.map((id) => (
        <li key={id} className={`lu-shelf__row lu-shelf__row--${id}`}>
          <span className="lu-shelf__store">{storeById(id).name}</span>
          <span className="lu-shelf__sizes">
            {sizesAt(code, id).map((v) => `EU ${v}`).join(' · ')}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Card({ m, rows, item, onSelect, onOpen }) {
  const cur = item.cw;
  return (
    <article className="lu-card">
      <button className="lu-photo" onClick={onOpen} aria-label={`${m.name} — details`}>
        <Img src={cur.imgs[0]} alt={`${m.name} ${cur.colour}`} />
      </button>
      <div className="lu-body">
        <h3 className="lu-name">{m.name}</h3>
        {m.tagline && <p className="lu-tag">{m.tagline}</p>}
        <SwatchRows rows={rows} cur={item} onSelect={onSelect} />
        <Selected item={item} />
        <Price cw={cur} code={item.code} />
        <StoreSizes code={item.code} />
        <div className="lu-actions">
          <button className="lu-more" onClick={onOpen}>
            {L.more}
          </button>
          <AskButton model={m} item={item} />
        </div>
      </div>
    </article>
  );
}

function RangeList({ rows, want }) {
  const GS = ['W', 'M', 'K'];
  if (!rows.length) return <p className="lu-muted">{L.none}</p>;
  return (
    <ul className="lu-range">
      {rows.map((r) => (
        <li key={r.name}>
          <span>{r.name}</span>
          <span className="lu-gps">
            {GS.filter((g) => g in r && want(r[g])).map((g) => (
              <span key={g} className={`lu-gp ${KIND[r[g]] || 'n'}`}>
                {GLABEL[g]}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Detail({ m, rows, item, onSelect, onClose }) {
  const cur = item.cw;
  const ref = useRef(null);
  const [img, setImg] = useState(0);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  useEffect(() => setImg(0), [item.code]);

  const close = () => {
    if (ref.current?.open) ref.current.close();
    onClose();
  };

  const en = m.en || {};
  const fit = en.fitW ? `Women's: ${fitText(en.fitW)} / Men's: ${fitText(en.fitM)}` : fitText(en.fit);
  const specs = [
    [L.sole, en.sole && `${en.sole}mm`],
    [L.tread, en.tread !== undefined && en.tread !== '' && `${en.tread}mm`],
    [L.weight, m.weight && weightText(m.weight)],
    [L.fit, fit],
  ].filter((s) => s[1]);
  const GS = ['W', 'M', 'K'];
  const carried = m.range.filter((r) => GS.some((g) => r[g]));
  const other = m.range.filter((r) => GS.some((g) => g in r && !r[g]));
  const links = [
    m.jp_url && { href: m.jp_url, label: L.jpSite },
    ...Object.entries(m.gl_url || {}).map(([g, u]) => ({
      href: u,
      label: `Global (${g === 'W' ? 'Women' : 'Men'})`,
    })),
  ].filter(Boolean);

  return (
    <dialog
      ref={ref}
      className="lu-dialog"
      aria-label={m.name}
      onClose={onClose}
      onCancel={onClose}
      onClick={(e) => e.target === ref.current && close()}
    >
      <div className="lu-dlg">
        <div className="lu-gal">
          <div className="lu-main">
            <Img src={cur.imgs[img]} alt={`${m.name} ${cur.colour}`} />
          </div>
          <div className="lu-thumbs">
            {cur.imgs.map((s, i) => (
              <button key={s} aria-pressed={i === img} aria-label={String(i + 1)} onClick={() => setImg(i)}>
                <img src={s} alt="" />
              </button>
            ))}
          </div>
          <SwatchRows rows={rows} cur={item} onSelect={onSelect} />
          <Selected item={item} dark />
        </div>

        <div className="lu-info">
          <button className="lu-close" onClick={close}>
            {L.close}
          </button>
          <div>
            <div className="lu-eyebrow">{CATNAME[m.cat]}</div>
            <h3>{m.name}</h3>
          </div>
          <Price cw={cur} code={item.code} />
          <StoreSizes code={item.code} />
          <p className="lu-muted lu-small">On the shelf as of {asOf}</p>
          <AskButton model={m} item={item} className="iq-ask--wide" />
          {m.tagline && (
            <p className="lu-lead">
              <b>{m.tagline}</b>
            </p>
          )}
          {m.intro && <p className="lu-lead">{m.intro}</p>}
          {m.note && <div className="lu-note">{L.sensusNote}</div>}
          {specs.length > 0 && (
            <div>
              <p className="lu-sec">{L.spec}</p>
              <dl className="lu-specs">
                {specs.map(([k, v]) => (
                  <div key={k} className={k === L.fit ? 'wide' : undefined}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {m.feats.length > 0 && (
            <div>
              <p className="lu-sec">{L.feats}</p>
              <ul className="lu-feats">
                {m.feats.map((f, i) => (
                  <li key={i}>
                    {f.t && <b>{f.t}</b>}
                    {f.d}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="lu-sec">{L.carried}</p>
            <RangeList rows={carried} want={(v) => !!v} />
          </div>
          <div>
            <p className="lu-sec">{L.notCarried}</p>
            <RangeList rows={other} want={(v) => !v} />
            <p className="lu-muted lu-small">
              {L.rangeNote}
              {m.range_note ? ` The official colours are those of its successor, ${m.range_note}.` : ''}
            </p>
          </div>
          {links.length > 0 && (
            <div className="lu-links">
              {links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function Lineup() {
  const [g, setG] = useState('all');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState({}); // model name -> selected colourway code
  const [openName, setOpenName] = useState(null);
  const listRef = useRef(null);

  // Filtering while scrolled down the list leaves the viewport on similar-looking
  // cards, so bring the top of the filtered list up under the sticky filter bar.
  const chooseGender = (v) => {
    setG(v);
    requestAnimationFrame(() => {
      const list = listRef.current;
      const bar = document.querySelector('.lu-bar');
      if (!list || !bar) return;
      const barBottom = bar.getBoundingClientRect().bottom;
      const top = list.getBoundingClientRect().top;
      if (top < barBottom) {
        window.scrollTo({ top: top + window.scrollY - barBottom - 8, behavior: 'smooth' });
      }
    });
  };

  // Models and colours actually on the shelf at one of the two stores.
  const carried = useMemo(
    () =>
      LINEUP.map((m) => ({
        ...m,
        cw: m.cw.filter((cw) => cw.codes.some(inStock)),
      })).filter((m) => m.cw.length),
    [],
  );

  const stats = useMemo(() => {
    const ps = carried.flatMap((m) => m.cw.map((c) => c.price)).filter((p) => p != null);
    const pairs = carried.reduce(
      (a, m) => a + m.cw.reduce((b, c) => b + c.codes.reduce((t, code) => t + pairsOf(code), 0), 0),
      0,
    );
    return {
      m: carried.length,
      c: carried.reduce((a, m) => a + m.cw.length, 0),
      pairs,
      lo: ps.length ? Math.min(...ps) : 0,
      hi: ps.length ? Math.max(...ps) : 0,
    };
  }, [carried]);

  const groups = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const match = (m, cw) => {
      if (!gMatch(cw.g, g)) return false;
      // The colour must exist in the gender the visitor asked for, in some store.
      const anyGender = ['M', 'W', 'K'].some((gg) => {
        if (g !== 'all' && g !== gg) return false;
        const code = codeFor(cw, gg);
        return !!code && inStock(code);
      });
      if (!anyGender) return false;
      if (!words.length) return true;
      const hay = [m.name, cw.colour, cw.code, cw.g === 'MW' ? "men women men's women's" : `${L.g[cw.g]} ${GLABEL[cw.g]}`]
        .join(' ')
        .toLowerCase();
      return words.every((w) => hay.includes(w));
    };
    return CATS.map((c) => ({
      cat: c,
      items: carried
        .filter((m) => m.cat === c)
        .map((m) => ({ m, cws: m.cw.filter((cw) => match(m, cw)) }))
        .filter((x) => x.cws.length),
    })).filter((x) => x.items.length);
  }, [carried, g, q]);

  const nM = groups.reduce((a, x) => a + x.items.length, 0);
  const nC = groups.reduce((a, x) => a + x.items.reduce((b, i) => b + i.cws.length, 0), 0);
  const pick = (name, it) => setSel((s) => ({ ...s, [name]: { code: it.cw.code, g: it.g } }));
  const openModel = openName && carried.find((m) => m.name === openName);
  const openRows = openModel && genderRows(openModel.cw, 'all', inStock);

  return (
    <section className="section lu" id="lineup">
      <div className="container">
        <header className="lu-top">
          <div>
            <p className="lu-eyebrow">
              In stock now · {STORES.map((s) => s.name).join(' & ')}, Bangkok
            </p>
            <h2 className="h-section">Lineup</h2>
            <p className="lu-tabnote">{NOTE}</p>
          </div>
          <div className="lu-stats">
            <div className="lu-stat">
              <b>{stats.m}</b>
              <span>{L.stModels}</span>
            </div>
            <div className="lu-stat">
              <b>{stats.c}</b>
              <span>{L.stColours}</span>
            </div>
            <div className="lu-stat">
              <b>{stats.pairs}</b>
              <span>pairs on the shelf</span>
            </div>
            <div className="lu-stat">
              <b>
                ฿{fmt(stats.lo)}–{fmt(stats.hi)}
              </b>
              <span>{L.stPrice}</span>
            </div>
          </div>
        </header>

        <p className="lu-asof">
          Shelf stock as of {asOf}. Each colour is tagged{' '}
          {STORES.map((s, i) => (
            <span key={s.id}>
              {i > 0 && ' or '}
              <span className={`lu-at__tag lu-at__tag--${s.id}`}>{s.short}</span>
            </span>
          ))}{' '}
          for the store that has it. Sizes move fast — message us on Line to check before you
          travel.
        </p>

        <div className="lu-bar" role="toolbar">
          <div className="lu-seg">
            {GENDERS.map((x) => (
              <button key={x.v} aria-pressed={g === x.v} onClick={() => chooseGender(x.v)}>
                {x.label}
              </button>
            ))}
          </div>
          <label className="lu-search">
            <input
              type="search"
              value={q}
              placeholder={L.search}
              aria-label={L.search}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <span className="lu-count">
            {nM} models / {nC} colours
          </span>
        </div>

        <div ref={listRef}>
        {groups.length ? (
          groups.map(({ cat: c, items }) => (
            <div className="lu-cat" key={c} id={`lineup-${c}`}>
              <h3 className="lu-cath">
                {CATNAME[c]}
                <small>
                  {L.cat[c]} · {items.length} model{items.length === 1 ? '' : 's'}
                </small>
              </h3>
              <div className="lu-grid">
                {items.map(({ m, cws }) => {
                  const rows = genderRows(cws, g, inStock);
                  return (
                    <Card
                      key={m.name}
                      m={m}
                      rows={rows}
                      item={pickItem(rows, sel[m.name])}
                      onSelect={(it) => pick(m.name, it)}
                      onOpen={() => setOpenName(m.name)}
                    />
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <p className="lu-empty">{L.empty}</p>
        )}
        </div>
      </div>

      {openModel && openRows.length > 0 && (
        <Detail
          m={openModel}
          rows={openRows}
          item={pickItem(openRows, sel[openModel.name])}
          onSelect={(it) => pick(openModel.name, it)}
          onClose={() => setOpenName(null)}
        />
      )}
    </section>
  );
}
