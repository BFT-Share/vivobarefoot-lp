import { track as vercelTrack } from '@vercel/analytics';

// Funnel events for the LINE inquiry. Without these we can only see that the
// page was viewed, never where someone stopped. Never let analytics throw.
export function track(name, props) {
  try {
    vercelTrack(name, props);
  } catch {
    /* analytics unavailable: the page must still work */
  }
}
