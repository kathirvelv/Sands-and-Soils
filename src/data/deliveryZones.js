// Delivery zones centered on 1414 Stallings Road, Durham, NC 27703
// Estimated dump-truck delivery fee model based on distance & truck size

export const DELIVERY_ZONES = [
  {
    id: 'zone-1',
    name: 'Zone 1 — Durham Core & East Durham',
    distanceRange: '0 – 8 miles',
    cities: ['Durham (East/Downtown)', 'Brier Creek West'],
    singleAxleFee: 65,
    tandemAxleFee: 95,
    eta: 'Next business day',
    color: '#3F5B42',
    zips: ['27701', '27702', '27703', '27704', '27705', '27707'],
  },
  {
    id: 'zone-2',
    name: 'Zone 2 — Outer Durham, RTP & Creedmoor',
    distanceRange: '8 – 15 miles',
    cities: ['South Durham', 'North Durham', 'Research Triangle Park', 'Creedmoor'],
    singleAxleFee: 85,
    tandemAxleFee: 115,
    eta: '1 – 2 business days',
    color: '#B4532A',
    zips: ['27709', '27712', '27713', '27522', '27503', '27509'],
  },
  {
    id: 'zone-3',
    name: 'Zone 3 — North Raleigh & Chapel Hill',
    distanceRange: '15 – 22 miles',
    cities: ['North Raleigh', 'Chapel Hill', 'Carrboro', 'Morrisville'],
    singleAxleFee: 105,
    tandemAxleFee: 145,
    eta: '1 – 2 business days',
    color: '#8C6A43',
    zips: [
      '27612', '27613', '27614', '27615', '27616', '27617', '27609', '27607',
      '27514', '27515', '27516', '27517', '27510', '27560',
    ],
  },
  {
    id: 'zone-4',
    name: 'Zone 4 — Wake Forest & Greater Triangle',
    distanceRange: '22 – 30 miles',
    cities: ['Wake Forest', 'Rolesville', 'Central Raleigh', 'Hillsborough', 'Cary'],
    singleAxleFee: 130,
    tandemAxleFee: 175,
    eta: '2 – 3 business days',
    color: '#4F5D6B',
    zips: [
      '27587', '27588', '27571', '27545',
      '27601', '27603', '27604', '27605', '27606', '27608',
      '27278', '27511', '27513', '27519',
    ],
  },
];

// Friendly city name lookup per zip code
export const ZIP_CITY_MAP = {
  '27701': 'Downtown Durham',
  '27702': 'Durham',
  '27703': 'East Durham (Yard Hub)',
  '27704': 'Northgate / Durham',
  '27705': 'Duke / West Durham',
  '27707': 'Hope Valley / South Durham',
  '27709': 'RTP, Durham',
  '27712': 'North Durham',
  '27713': 'Southpoint / Durham',
  '27522': 'Creedmoor',
  '27503': 'Bahama / Durham',
  '27509': 'Butner',
  '27612': 'Crabtree / North Raleigh',
  '27613': 'North Raleigh / Leesville',
  '27614': 'North Raleigh / Falls Lake',
  '27615': 'North Raleigh',
  '27616': 'NE Raleigh / Capital Blvd',
  '27617': 'Brier Creek / NW Raleigh',
  '27609': 'Midtown / North Hills',
  '27607': 'West Raleigh',
  '27514': 'Chapel Hill',
  '27515': 'Chapel Hill',
  '27516': 'Chapel Hill / Chatham',
  '27517': 'Meadowmont / Chapel Hill',
  '27510': 'Carrboro',
  '27560': 'Morrisville',
  '27587': 'Wake Forest',
  '27588': 'Wake Forest',
  '27571': 'Rolesville',
  '27545': 'Knightdale',
  '27601': 'Downtown Raleigh',
  '27603': 'South Raleigh',
  '27604': 'East Raleigh',
  '27605': 'Five Points / Raleigh',
  '27606': 'SW Raleigh',
  '27608': 'Inside the Beltline / Raleigh',
  '27278': 'Hillsborough',
  '27511': 'Cary',
  '27513': 'Cary',
  '27519': 'West Cary',
};

export function lookupZipCode(rawZip) {
  const cleaned = String(rawZip || '').replace(/\D/g, '').slice(0, 5);
  if (cleaned.length !== 5) {
    return { status: 'incomplete', zip: cleaned, zone: null, city: null };
  }
  const zone = DELIVERY_ZONES.find((z) => z.zips.includes(cleaned));
  if (!zone) {
    return { status: 'out_of_range', zip: cleaned, zone: null, city: null };
  }
  return {
    status: 'matched',
    zip: cleaned,
    zone,
    city: ZIP_CITY_MAP[cleaned] || zone.cities[0],
  };
}

export function calculateDeliveryQuote({ zip, totalYards = 0, loadCount = 1 }) {
  const lookup = lookupZipCode(zip);
  if (lookup.status !== 'matched') {
    return {
      ...lookup,
      eligible: false,
      truckType: null,
      feePerLoad: 0,
      totalFee: 0,
      loads: loadCount,
      reason:
        lookup.status === 'out_of_range'
          ? 'Outside standard online Triangle zone — call (919) 596-8000 for custom freight quote.'
          : 'Enter a valid 5-digit NC zip code to calculate exact delivery fees.',
    };
  }

  const effectiveLoads = Math.max(1, loadCount);
  const yardsPerLoad = totalYards > 0 ? totalYards / effectiveLoads : 5;
  const isTandem = yardsPerLoad > 10;
  const feePerLoad = isTandem ? lookup.zone.tandemAxleFee : lookup.zone.singleAxleFee;
  const truckLabel = isTandem ? 'Tandem-Axle Dump (11–18 yd³)' : 'Single-Axle Dump (3–10 yd³)';

  return {
    ...lookup,
    eligible: true,
    truckType: truckLabel,
    isTandem,
    feePerLoad,
    loads: effectiveLoads,
    totalFee: feePerLoad * effectiveLoads,
    note:
      effectiveLoads > 1
        ? `${effectiveLoads} separate dump truck loads required (distinct materials cannot be mixed in one bed).`
        : 'Standard curbside or driveway dump included.',
  };
}

export const DELIVERY_POLICIES = [
  {
    title: '3-Cubic-Yard Minimum',
    detail:
      'Dump truck delivery is available on orders of 3 cubic yards or greater. Smaller half-yard and 1-yard loads are welcome for pickup at 1414 Stallings Rd.',
  },
  {
    title: 'One Material Per Truck Bed',
    detail:
      'Different bulk materials cannot be separated inside a dump truck bed without blending. Ordering soil and gravel together requires separate loads.',
  },
  {
    title: 'Weekday Deliveries Only',
    detail:
      'Deliveries run Monday through Friday. Saturday hours (8:00 AM – 3:00 PM) are sales yard pickup only; Sunday is closed.',
  },
  {
    title: 'Driveway & Lawn Safety',
    detail:
      'Loaded dump trucks are extremely heavy and may crack concrete/asphalt or leave ruts in soft lawns. Drivers reserve the right to decline unsafe drop spots.',
  },
  {
    title: 'Flexible Payment Options',
    detail:
      'Pay online quote confirmation by phone via credit card, or pay the driver directly by cash or check at the time of delivery.',
  },
  {
    title: 'Clear Dumping Instructions',
    detail:
      'Include gate codes, overhead tree or power-line clearance notes, and exact drop markers (cones or chalk) so drivers nail your spot.',
  },
];
