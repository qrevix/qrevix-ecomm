import { Bowlby_One, Grandstander } from 'next/font/google';

/** Headline font of the playful design. Use through `var(--font-bowlby)` or the `pf-h` class. */
export const bowlby = Bowlby_One({ weight: '400', subsets: ['latin'], display: 'swap', variable: '--font-bowlby' });

/** Body font of the playful design. Set by the `pf-root` class. */
export const grandstander = Grandstander({
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-grandstander',
});
