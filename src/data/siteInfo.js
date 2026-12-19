export const SITE_INFO = {
  name: 'Sands and Soils',
  shortName: 'Sands & Soils',
  tagline: "Durham's Trusted Bulk Landscape Supply Yard",
  description:
    'Family-run bulk mulch, screened topsoil, masonry sand, compost, and decorative gravel delivered straight to homeowners and contractors across Durham, North Raleigh, Chapel Hill, Wake Forest, and Creedmoor.',
  phone: '(919) 596-8000',
  phoneHref: 'tel:+19195968000',
  email: 'orders@sandsandsoils.com',
  address: {
    street: '1414 Stallings Road',
    city: 'Durham',
    state: 'NC',
    zip: '27703',
    full: '1414 Stallings Road, Durham, NC 27703',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=1414+Stallings+Road+Durham+NC+27703',
  },
  hours: [
    { days: 'Monday – Friday', time: '8:00 AM – 5:00 PM', note: 'Sales yard, office & deliveries' },
    { days: 'Saturday', time: '8:00 AM – 3:00 PM', note: 'Sales yard pickup only (no deliveries)' },
    { days: 'Sunday', time: 'Closed', note: 'Online quotes & orders open 24/7' },
  ],
  serviceAreas: ['Durham', 'North Raleigh', 'Chapel Hill', 'Wake Forest', 'Creedmoor'],
  minDeliveryYards: 3,
  singleAxleCapacity: 10,
  tandemAxleCapacity: 18,
  stats: [
    { label: 'Bulk Materials', value: '41' },
    { label: 'Min. Delivery', value: '3 yd³' },
    { label: 'Service Cities', value: '5' },
    { label: 'Phone Quote Time Saved', value: '60%' },
  ],
};

export const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Catalog', path: '/catalog' },
  { label: 'Calculator', path: '/calculator' },
  { label: 'Delivery Zones', path: '/delivery' },
  { label: 'Wholesale', path: '/wholesale' },
];

export const TESTIMONIALS = [
  {
    quote:
      'Finally I can calculate exact mulch yardage and check the Durham delivery fee at 9 PM on a Sunday instead of leaving three voicemails Monday morning.',
    author: 'Marcus Vance',
    role: 'Homeowner • Hope Valley, Durham',
    material: '12 yd³ Triple Shredded Hardwood',
  },
  {
    quote:
      'Our crews haul 40+ yards a week out of Stallings Rd. Having the tandem-truck load calculator and special dumping notes saves my foremen hours every week.',
    author: 'Elena Castellanos',
    role: 'Owner • Triangle Oak Landscaping',
    material: 'Commercial Net-30 Partner',
  },
  {
    quote:
      'Screened topsoil and Garden Mix were rich, weed-free, and dumped right on the tarp by the back gate. Driver followed our overhead wire notes to the inch.',
    author: 'David & Priya Nair',
    role: 'Homeowners • North Raleigh',
    material: '6 yd³ Garden Mix + 4 yd³ Compost',
  },
];
