import type { Location } from './schemas';

/**
 * 8 seed locations.
 * cost_of_living_index: NYC = 100 baseline.
 * Sources: Numbeo / EIU estimates (approximate).
 */
export const LOCATIONS: Location[] = [
  {
    id: 'blr',
    city: 'Bengaluru',
    country: 'India',
    region: 'Bengaluru',
    geo: 'india',
    cost_of_living_index: 28,
  },
  {
    id: 'mum',
    city: 'Mumbai',
    country: 'India',
    region: 'Mumbai',
    geo: 'india',
    cost_of_living_index: 32,
  },
  {
    id: 'del',
    city: 'Delhi NCR',
    country: 'India',
    region: 'Delhi NCR',
    geo: 'india',
    cost_of_living_index: 27,
  },
  {
    id: 'hyd',
    city: 'Hyderabad',
    country: 'India',
    region: 'Hyderabad',
    geo: 'india',
    cost_of_living_index: 26,
  },
  {
    id: 'remote_in',
    city: 'Remote',
    country: 'India',
    region: 'Remote (India)',
    geo: 'remote_india',
    cost_of_living_index: 25,
  },
  {
    id: 'sfo',
    city: 'San Francisco',
    country: 'United States',
    region: 'San Francisco Bay Area',
    geo: 'us',
    cost_of_living_index: 95,
  },
  {
    id: 'sea',
    city: 'Seattle',
    country: 'United States',
    region: 'Seattle',
    geo: 'us',
    cost_of_living_index: 82,
  },
  {
    id: 'nyc',
    city: 'New York',
    country: 'United States',
    region: 'New York City',
    geo: 'us',
    cost_of_living_index: 100,
  },
];

export const LOCATION_BY_ID = Object.fromEntries(LOCATIONS.map((l) => [l.id, l])) as Record<string, Location>;
