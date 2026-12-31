import { describe, expect, it } from 'vitest';
import { mockFetch } from '../test/mockFetch';
import { commonsThumbnail, fetchNasaPhotos } from './people';

describe('commonsThumbnail', () => {
  it('requests a 500px rendition of a Commons image', () => {
    expect(
      commonsThumbnail('https://upload.wikimedia.org/wikipedia/commons/8/87/Wu_Yi_%28taikonaut%29.png'),
    ).toBe(
      'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Wu_Yi_%28taikonaut%29.png/500px-Wu_Yi_%28taikonaut%29.png',
    );
  });

  it('leaves other URLs alone', () => {
    expect(commonsThumbnail('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
  });
});

describe('fetchNasaPhotos', () => {
  it('prefers medium renditions and drops photos that do not name the person', async () => {
    const fetch = mockFetch(() => ({
      body: {
        collection: {
          items: [
            {
              data: [{ title: 'Portrait of Jane Doe' }],
              links: [{ href: 'https://nasa.test/1~large.jpg' }, { href: 'https://nasa.test/1~medium.jpg' }],
            },
            { data: [{ title: 'Jane Doe' }], links: [{ href: 'https://nasa.test/2~small.jpg' }] },
            { data: [{ title: 'Somebody else' }], links: [{ href: 'https://nasa.test/3~medium.jpg' }] },
            { data: [{ title: 'Jane Doe without a file' }] },
          ],
        },
      },
    }));

    await expect(fetchNasaPhotos('Jane Doe', new AbortController().signal)).resolves.toEqual([
      'https://nasa.test/1~medium.jpg',
      'https://nasa.test/2~small.jpg',
    ]);
    expect(fetch.mock.calls[0]?.[0]).toContain('q=Jane+Doe');
  });
});
