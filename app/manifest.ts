import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Qrevix: Buy in bulk. Get it today.',
    short_name: 'Qrevix',
    description:
      'Low prices by the box. At your door the same day in Hyderabad.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFDF7',
    theme_color: '#FF6B1A',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
