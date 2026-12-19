import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

export type Work = CollectionEntry<'works'>;

const images = import.meta.glob<{ default: ImageMetadata }>('/src/assets/works/*/*.jpg', { eager: true });

/** 作品の画像。まだ取得していなければ undefined。 */
export const imageOf = (work: Work) => images[`/src/assets/works/${work.id}.jpg`]?.default;

export async function worksOf(artistId: string) {
  const works = await getCollection('works', ({ data }) => data.artist.id === artistId);
  return works.sort((a, b) => a.data.order - b.data.order);
}

/** サイト内リンク。GitHub Pages の /art-lines/ を付ける。 */
export const href = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

/** 画像の入手元ページ */
export function sourceOf({ data: { source } }: Work) {
  switch (source.type) {
    case 'met':
      return { label: 'The Met Open Access', url: `https://www.metmuseum.org/art/collection/search/${source.objectId}` };
    case 'nga':
      return { label: 'National Gallery of Art Open Access', url: `https://www.nga.gov/collection/art-object-page.${source.objectId}.html` };
    case 'commons':
      return {
        label: `Wikimedia Commons（${source.from}）`,
        url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(source.file.replaceAll(' ', '_'))}`,
      };
  }
}
