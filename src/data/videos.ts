/**
 * Videos and podcasts with Iva, shown under "Watch and listen" on the Retreats & Speaking page.
 * Add new ones in the order Iva wants them. `id` is the YouTube video id (the part after
 * youtu.be/ or watch?v=). Save its preview picture as src/assets/videos/<id>.jpg
 * (https://i.ytimg.com/vi/<id>/maxresdefault.jpg) and import it here, so the page shows it
 * without contacting YouTube until someone presses play.
 */
import type { ImageMetadata } from 'astro';
import station7 from '../assets/videos/2faupc5YiHc.jpg';

export type Video = {
  id: string;
  title: string;
  source: string;
  poster: ImageMetadata;
};

export const videos: Video[] = [
  {
    id: '2faupc5YiHc',
    title: 'The Seventh Station: Hope for the Lost',
    source: 'Moments of Hope series, Centre for Applied Carmelite Spirituality (CACS), Oxford',
    poster: station7,
  },
];
