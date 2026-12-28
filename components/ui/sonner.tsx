'use client';

import { Toaster as Sonner } from 'sonner';

type ToasterProps = React.ComponentProps<typeof Sonner>;

/**
 * Small pop-up messages in the store's look: cream card, ink outline, hard
 * shadow. Good news is pale green, a mistake is pale red. Styles: "Pop-up messages" in playful.css.
 */
const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner theme="light" className="pf-toaster" toastOptions={{ classNames: { toast: 'pf-toast' } }} {...props} />
);

export { Toaster };
