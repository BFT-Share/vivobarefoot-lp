import { useState } from 'react';
import { CONTACT, hourRuns, STORES } from '../data/stores';
import Modal from './Modal';

function StoreBlock({ store, onPhoto }) {
  const photos = store.photos || [];
  const map = photos.find((p) => p.key === 'map');

  return (
    <div className="store__block">
      <div className="store__name">
        <h3>{store.name}</h3>
        <p className="store__full">{store.full}</p>
      </div>

      <div className="store__grid">
        <div className="store__copy">
          <dl className="store__details">
            <div className="store__detail">
              <dt>Address</dt>
              <dd>
                {store.address}
                <p className="store__access">{store.access}</p>
                {map && (
                  <button className="store__maplink" onClick={() => onPhoto(map)}>
                    Floor map
                  </button>
                )}
              </dd>
            </div>

            <div className="store__detail">
              <dt>Opening hours</dt>
              <dd>
                <ul className="store__hours">
                  {hourRuns(store.hours).map((h) => (
                    <li key={h.label}>
                      <span>{h.label}</span>
                      <span>{h.time}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>

            <div className="store__detail">
              <dt>Phone</dt>
              <dd>
                <a href={store.phoneHref}>{store.phone}</a>
              </dd>
            </div>

            <div className="store__detail">
              <dt>Line official</dt>
              <dd>
                <a href={CONTACT.lineUrl} target="_blank" rel="noopener noreferrer">
                  {CONTACT.line}
                </a>
              </dd>
            </div>
          </dl>

          <div className="store__cta">
            <a className="btn btn--dark" href={store.maps} target="_blank" rel="noopener noreferrer">
              Check route on Google Maps
            </a>
            <a
              className="btn btn--outline"
              href={CONTACT.lineUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat on Line
            </a>
          </div>
        </div>

        <div className="store__photos">
          <div className="store__map">
            <iframe
              src={store.mapEmbed}
              title={`Our store at ${store.name}, Bangkok`}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          {photos.length > 0 && (
            <div className="store__tiles">
              {photos.map((p) => (
                <button
                  key={p.key}
                  className="store__tile"
                  style={{ '--ar': p.ratio }}
                  onClick={() => onPhoto(p)}
                  aria-label={`Enlarge ${p.label.toLowerCase()} for ${store.name}`}
                >
                  <img src={p.src} alt={p.alt} loading="lazy" />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Store() {
  const [shown, setShown] = useState(null);

  return (
    <section className="section store" id="visit">
      <div className="container">
        <div className="store__head">
          <h2 className="h-section">
            Try them on
            <span className="store__headBreak">@ two stores in Bangkok</span>
          </h2>
        </div>

        {STORES.map((s) => (
          <StoreBlock key={s.id} store={s} onPhoto={setShown} />
        ))}
      </div>

      <Modal open={!!shown} onClose={() => setShown(null)} label={shown ? shown.label : ''} wide image>
        {shown && <img className="modal__image" src={shown.src} alt={shown.alt} />}
      </Modal>
    </section>
  );
}
