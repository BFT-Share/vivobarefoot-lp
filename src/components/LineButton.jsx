import { useEffect, useRef } from 'react';
import { STORE } from '../lib/nav';
import { useInquiry } from '../lib/inquiryStore';
import { InquirySheet } from './Inquiry';

const LineIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 3C6.48 3 2 6.62 2 11.08c0 4 3.55 7.35 8.35 7.98.33.07.77.22.88.5.1.25.07.65.03.9l-.14.85c-.04.25-.2.98.86.53 1.06-.45 5.73-3.37 7.82-5.78C21.24 14.5 22 12.88 22 11.08 22 6.62 17.52 3 12 3z"
    />
    <text x="12" y="13.4" textAnchor="middle" fontSize="5.6" fontWeight="700" fill="#06c755" fontFamily="Arial, sans-serif">
      LINE
    </text>
  </svg>
);

// Floating LINE icon, as on the K Village store LP. Once the customer has
// added items to the inquiry list it opens the "send on LINE" sheet instead,
// with the item count as a badge. It gives a little head shake whenever the
// page scrolls, to catch the eye without moving out of the corner.
function useScrollWiggle() {
  const ref = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (el && !el.classList.contains('is-wiggle')) el.classList.add('is-wiggle');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const onAnimationEnd = (e) => e.currentTarget.classList.remove('is-wiggle');
  return { ref, onAnimationEnd };
}

export default function LineButton() {
  const { items, setOpen } = useInquiry();
  const wiggle = useScrollWiggle();

  if (items.length) {
    return (
      <>
        <button
          type="button"
          className="line-float line-float--inquiry"
          onClick={() => setOpen(true)}
          aria-label={`Ask on LINE about ${items.length} item${items.length === 1 ? '' : 's'}`}
          {...wiggle}
        >
          <LineIcon />
          <span className="line-float__text">Send inquiry</span>
          <span className="line-float__count">{items.length}</span>
        </button>
        <InquirySheet />
      </>
    );
  }

  return (
    <a
      className="line-float"
      href={STORE.lineUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Add our K Village store on LINE"
      {...wiggle}
    >
      <LineIcon />
    </a>
  );
}
