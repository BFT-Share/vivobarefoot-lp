import { scrollToId } from '../lib/nav';

export default function Hero() {
  return (
    <section className="hero" id="top">
      <picture>
        <source media="(max-width: 767px)" srcSet="/img/hero-mobile.jpg" />
        <img className="hero__bg" src="/img/hero.jpg" alt="" fetchPriority="high" />
      </picture>

      <div className="hero__scrim" aria-hidden="true" />

      <div className="hero__inner container">
        <img
          className="hero__logo"
          src="/brand/vivo-wordmark-white.png"
          alt="VIVOBAREFOOT"
          width="300"
        />
        <p className="hero__badge">
          <span className="hero__badgeDot" aria-hidden="true" />
          Now in store · K Village &amp; Central Ladprao, Bangkok
        </p>
        <h1 className="hero__title">Free your feet</h1>
        <p className="hero__store">
          VIVOBAREFOOT is available at our <b>K Village</b> store on Sukhumvit soi 26 and at{' '}
          <b>Central Ladprao</b>, 3rd floor. Come in and try them on.
        </p>
        <div className="hero__cta">
          <a className="btn btn--light" href="#visit" onClick={(e) => scrollToId(e, 'visit')}>
            Find a store
          </a>
          <a className="btn btn--ghost" href="#lineup" onClick={(e) => scrollToId(e, 'lineup')}>
            See models in store
          </a>
        </div>
      </div>
    </section>
  );
}
