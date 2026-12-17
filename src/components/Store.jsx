import { useState } from 'react';
import { CONTACT } from '../data/stores';
import { StoreSwitch, useStore } from '../lib/currentStore';
import Modal from './Modal';

export default function Store() {
  const [photo, setPhoto] = useState(null);
  const { store } = useStore();
  const photos = store.photos || [];
  const shown = photos.find((p) => p.key === photo);

  return (
    <section className="section store" id="visit">
      <div className="container">
        <div className="store__head">
          <h2 className="h-section">
            Try them on
            <span className="store__headBreak">@ {store.name}</span>
          </h2>
          <StoreSwitch className="storesw--light" onPick={() => setPhoto(null)} />
        </div>

        <div className="store__grid">
          <div className="store__copy">
            <p className="store__full">{store.full}</p>

            <dl className="store__details">
              <div className="store__detail">
                <dt>Address</dt>
                <dd>
                  {store.address}
                  <p className="store__access">{store.access}</p>
                  {photos.some((p) => p.key === 'map') && (
                    <button className="store__maplink" onClick={() => setPhoto('map')}>
                      Floor map
                    </button>
                  )}
                </dd>
              </div>

              <div className="store__detail">
                <dt>Opening hours</dt>
                <dd>
                  <ul className="store__hours">
                    {store.hours.map((h) => (
                      <li key={h.day}>
                        <span>{h.day}</span>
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
              <a
                className="btn btn--dark"
                href={store.maps}
                target="_blank"
                rel="noopener noreferrer"
              >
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
                key={store.id}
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
                    onClick={() => setPhoto(p.key)}
                    aria-label={`Enlarge ${p.label.toLowerCase()}`}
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

      <Modal
        open={!!shown}
        onClose={() => setPhoto(null)}
        label={shown ? shown.label : ''}
        wide
        image
      >
        {shown && <img className="modal__image" src={shown.src} alt={shown.alt} />}
      </Modal>
    </section>
  );
}
