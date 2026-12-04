/**
 * Videos and podcasts with Iva, shown under "Watch and listen" on the Retreats & Speaking page.
 * Add new ones in the order Iva wants them. `id` is the YouTube video id (the part after
 * youtu.be/ or watch?v=). Save its preview picture as src/assets/videos/<id>.jpg
 * (https://i.ytimg.com/vi/<id>/maxresdefault.jpg) and import it here, so the page shows it
 * without contacting YouTube until someone presses play.
 */
import type { ImageMetadata } from 'astro';
import station7 from '../assets/videos/2faupc5YiHc.jpg';
// a frame showing only Iva (YouTube's own preview picture also shows another person)
import station11 from '../assets/videos/qm5S34EF3sQ.jpg';

export type Video = {
  id: string;
  title: string;
  source: string;
  poster: ImageMetadata;
  /** Views on YouTube, written by hand and rounded down so it stays true (checked 4 Dec 2026). */
  views?: string;
};

export const videos: Video[] = [
  {
    id: '2faupc5YiHc',
    title: 'The Seventh Station: Hope for the Lost',
    source: 'Moments of Hope series (unpacking the fruits from the 2025 Jubilee of Hope), Centre for Applied Carmelite Spirituality (CACS), Oxford',
    poster: station7,
    views: 'Almost 50,000 views on YouTube',
  },
  {
    id: 'qm5S34EF3sQ',
    title: 'The Eleventh Station: Hope Vindicated When Love Conquer',
    source: 'Moments of Hope series (unpacking the fruits from the 2025 Jubilee of Hope), Centre for Applied Carmelite Spirituality (CACS), Oxford',
    poster: station11,
    views: 'Over 1,200 views on YouTube',
  },
];
