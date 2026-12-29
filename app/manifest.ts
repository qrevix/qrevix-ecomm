import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Qrevix: Need it? Get it today.',
    short_name: 'Qrevix',
    description:
      'For your home and your shop. At your door the same day in Hyderabad.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFDF7',
    theme_color: '#F7A873',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
