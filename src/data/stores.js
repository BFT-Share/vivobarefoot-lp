// The two Barefootinc stores that carry VIVOBAREFOOT in Bangkok.
// `id` matches the per-store keys in data/stock.js.

export const CONTACT = {
  line: '@barefootinc.th',
  lineUrl: 'https://lin.ee/5iJqsKw',
  instagram: 'https://www.instagram.com/barefootinc.th/',
  facebook: 'https://www.facebook.com/barefootincthailand',
  shopUrl: 'https://barefootinc.jp',
};

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/**
 * Collapse a store's per-day hours into the runs a sign would show:
 * "Every day" when all seven match, else "Monday - Thursday" and so on.
 * The data stays per-day so the opening-hours schema keeps every day.
 */
export function hourRuns(hours) {
  const time = Object.fromEntries(hours.map((h) => [h.day, h.time]));
  const runs = [];
  for (const day of WEEK.filter((d) => time[d])) {
    const last = runs[runs.length - 1];
    if (last && last.time === time[day]) last.days.push(day);
    else runs.push({ time: time[day], days: [day] });
  }
  if (runs.length === 1) return [{ label: 'Every day', time: runs[0].time }];
  return runs.map((r) => ({
    label: r.days.length === 1 ? r.days[0] : `${r.days[0]} \u2013 ${r.days[r.days.length - 1]}`,
    time: r.time,
  }));
}

export const STORES = [
  {
    id: 'kv',
    name: 'K Village',
    label: 'K Village',
    short: 'K Village',
    full: 'Barefootinc Flagship Store',
    area: 'Sukhumvit 26',
    address:
      'K Village, Room 09 / 1st Floor, Building B, Sukhumvit 26, Khlong Tan, Khlong Toei, Bangkok 10110',
    access:
      'K Village is between Sukhumvit 26 and Rama 4 Road. By train, get off at BTS Phrom Phong (Exit 4) and take a bike taxi — about 1km.',
    phone: '088-984-2485',
    phoneHref: 'tel:+66889842485',
    maps: 'https://maps.app.goo.gl/QDGiLmfQCXt3Z2nM6',
    mapEmbed:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3875.9869622544525!2d100.5695848!3d13.7208242!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30e29f8ec5f3541b%3A0x42529edbca4748fa!2sBarefootinc%20Flagship%20Store%20(Official%20distributor%20of%20Vibram%20FiveFingers)!5e0!3m2!1sen!2sth!4v1714459820000!5m2!1sen!2sth',
    // Sunday first, as displayed in store
    hours: [
      { day: 'Sunday', time: '10:00 – 21:00' },
      { day: 'Monday', time: '11:00 – 20:00' },
      { day: 'Tuesday', time: '11:00 – 20:00' },
      { day: 'Wednesday', time: '11:00 – 20:00' },
      { day: 'Thursday', time: '11:00 – 20:00' },
      { day: 'Friday', time: '10:00 – 21:00' },
      { day: 'Saturday', time: '10:00 – 21:00' },
    ],
    photos: [
      {
        key: 'front',
        src: '/img/store-front.jpg',
        label: 'Store front',
        ratio: 1023 / 1364,
        alt: 'Our store front at K Village, Bangkok',
      },
      {
        key: 'map',
        src: '/img/store-map.jpg',
        label: 'Floor map',
        ratio: 1800 / 1044,
        alt: 'K Village floor plan showing our store on the 1st floor of Building B',
      },
    ],
  },
  {
    id: 'clp',
    name: 'Central Ladprao',
    label: 'Central Ladprao',
    short: 'Central LP',
    full: '3rd floor',
    area: 'Chatuchak',
    address:
      '3rd Floor, Central Ladprao (Department Store), 1693 Chatuchak, Bangkok 10900 — opposite the Central sign at the Department Store entrance, between the sports zone and the jewellery counters.',
    access:
      'Central Ladprao is connected to MRT Phahon Yothin and BTS Ha Yaek Lat Phrao. Take the lift to the 3rd floor and walk into the Department Store.',
    phone: '088-984-2485',
    phoneHref: 'tel:+66889842485',
    maps: 'https://maps.app.goo.gl/mKLEqB8ZZoYkF2t26',
    mapEmbed:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1938.4!2d100.5615141!3d13.8171346!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30e29dace32b2b33%3A0x32640ae08954c3fe!2sVIVOBAREFOOT%20Central%20Ladprao!5e0!3m2!1sen!2sth!4v1766000000000!5m2!1sen!2sth',
    hours: [
      { day: 'Sunday', time: '10:00 – 21:30' },
      { day: 'Monday', time: '10:00 – 21:30' },
      { day: 'Tuesday', time: '10:00 – 21:30' },
      { day: 'Wednesday', time: '10:00 – 21:30' },
      { day: 'Thursday', time: '10:00 – 21:30' },
      { day: 'Friday', time: '10:00 – 21:30' },
      { day: 'Saturday', time: '10:00 – 21:30' },
    ],
    photos: [
      {
        key: 'front',
        src: '/img/store-front-clp.jpg',
        label: 'Store front',
        ratio: 951 / 1233,
        alt: 'Our counter on the 3rd floor of Central Ladprao, Bangkok',
      },
      {
        key: 'map',
        src: '/img/store-map-clp.jpg',
        label: 'Floor map',
        ratio: 1536 / 1024,
        alt: 'Central Ladprao 3rd floor plan showing where we are, opposite the Central sign',
      },
    ],
  },
];

export const DEFAULT_STORE = STORES[0].id;

export function storeById(id) {
  return STORES.find((s) => s.id === id) || STORES[0];
}
