import { getJson } from './http';

const PEOPLE_URL =
  'https://corquaid.github.io/international-space-station-APIs/JSON/people-in-space.json';
const NASA_IMAGES_URL = 'https://images-api.nasa.gov/search';
const MAX_NASA_PHOTOS = 10;

export interface Person {
  id: number;
  name: string;
  agency: string;
  position: string;
  spacecraft: string;
  /** Unix time in seconds. */
  launched: number;
  /** True when aboard the ISS. */
  iss: boolean;
  /** Wikipedia article. */
  url: string;
  /** Full-size portrait on Wikimedia Commons. */
  image: string;
}

interface NasaSearch {
  collection: {
    items: {
      data: { title?: string; description?: string }[];
      links?: { href: string }[];
    }[];
  };
}

export async function fetchPeople(signal: AbortSignal): Promise<Person[]> {
  const data = await getJson<{ people: Person[] }>(PEOPLE_URL, signal);
  if (!Array.isArray(data.people)) {
    throw new Error('The crew response was not in the expected format');
  }
  return data.people;
}

/** Photos from NASA's library that mention the person by name. */
export async function fetchNasaPhotos(name: string, signal: AbortSignal): Promise<string[]> {
  const query = new URLSearchParams({ q: name, media_type: 'image', description: 'portrait' });
  const data = await getJson<NasaSearch>(`${NASA_IMAGES_URL}?${query}`, signal);

  return data.collection.items
    .filter(({ data: [info] }) => `${info?.title} ${info?.description}`.includes(name))
    .map(({ links = [] }) => (links.find(({ href }) => href.includes('~medium')) ?? links[0])?.href)
    .filter((href) => href !== undefined)
    .slice(0, MAX_NASA_PHOTOS);
}

/** Commons originals can be several megabytes, so ask for a 500px rendition. */
export function commonsThumbnail(url: string): string {
  const match = /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/(\w\/\w\w\/([^/]+))$/.exec(url);
  return match ? `${match[1]}/thumb/${match[2]}/500px-${match[3]}` : url;
}

export function describeLocation({ iss, spacecraft }: Person): string {
  if (iss) return 'International Space Station';
  // The API only flags the ISS; Shenzhou crews are bound for China's station.
  return spacecraft.startsWith('Shenzhou') ? 'Tiangong space station' : 'In orbit';
}
