import type { ReactNode } from 'react';
import { PlayfulShell, TiltedWords } from './playful-shell';
import { Jhola } from './mascots';

const INK = '#052624';
const FONT = "var(--font-grandstander), 'Comic Sans MS', system-ui, sans-serif";
const HEAD = 'var(--font-bowlby), Impact, sans-serif';

const fieldFocus = { boxShadow: `4px 4px 0 ${INK}`, borderColor: INK };

/**
 * Look of Clerk's sign-in and sign-up cards in the playful design:
 * ink border, hard offset shadow, pill teal button, Grandstander font.
 * Social sign-in stays hidden, as before.
 */
export const accountClerkAppearance = {
  variables: {
    colorPrimary: '#0D5E5B',
    colorText: INK,
    colorTextSecondary: '#2B4A48',
    colorBackground: '#FFFFFF',
    colorInputBackground: '#FFFFFF',
    colorInputText: INK,
    colorDanger: '#052624',
    fontFamily: FONT,
    fontFamilyButtons: FONT,
    borderRadius: '12px',
    fontSize: '17px',
  },
  elements: {
    rootBox: { width: '100%', maxWidth: '480px' },
    cardBox: {
      width: '100%',
      maxWidth: '480px',
      border: `3px solid ${INK}`,
      borderRadius: '22px',
      boxShadow: `10px 10px 0 ${INK}`,
    },
    card: { boxShadow: 'none', border: 0, borderRadius: 0, padding: '28px 24px', gap: '22px' },
    header: { textAlign: 'left' as const, alignItems: 'flex-start' },
    headerTitle: {
      fontFamily: HEAD,
      fontWeight: 400,
      fontSize: '30px',
      lineHeight: 1.1,
      textTransform: 'uppercase' as const,
      color: INK,
    },
    headerSubtitle: { fontSize: '17px', fontWeight: 600, color: '#2B4A48' },
    formFieldLabel: { fontSize: '17px', fontWeight: 700, color: INK },
    formFieldInput: {
      minHeight: '56px',
      padding: '0 16px',
      border: `3px solid ${INK}`,
      borderRadius: '12px',
      boxShadow: 'none',
      fontSize: '18px',
      fontWeight: 600,
      color: INK,
      '&:hover': { borderColor: INK, boxShadow: 'none' },
      '&:focus': fieldFocus,
      '&:focus-visible': fieldFocus,
    },
    otpCodeFieldInput: {
      minHeight: '52px',
      border: `3px solid ${INK}`,
      borderRadius: '12px',
      fontWeight: 700,
      '&:focus': fieldFocus,
    },
    formFieldInputShowPasswordButton: { minWidth: '44px', minHeight: '44px', color: INK },
    formFieldErrorText: { fontSize: '16px', fontWeight: 700 },
    formFieldAction: { fontWeight: 700, color: INK, textDecoration: 'underline', textUnderlineOffset: '4px' },
    formButtonPrimary: {
      minHeight: '60px',
      border: `3px solid ${INK}`,
      borderRadius: '999px',
      background: '#0D5E5B',
      color: '#FFF6E2',
      boxShadow: 'none',
      fontSize: '20px',
      fontWeight: 700,
      letterSpacing: '0.03em',
      textTransform: 'uppercase' as const,
      '&:hover': { background: '#052624' },
      '&:focus-visible': { outline: `3px solid ${INK}`, outlineOffset: '3px', boxShadow: 'none' },
    },
    formButtonReset: { minHeight: '44px', fontWeight: 700, color: INK },
    alternativeMethodsBlockButton: {
      minHeight: '52px',
      border: `3px solid ${INK}`,
      borderRadius: '999px',
      boxShadow: 'none',
      fontWeight: 700,
      color: INK,
    },
    footer: { background: '#FFF6E2', borderTop: `3px solid ${INK}` },
    footerActionText: { fontSize: '17px', fontWeight: 600, color: INK },
    footerActionLink: {
      fontSize: '17px',
      fontWeight: 700,
      color: INK,
      textDecoration: 'underline',
      textUnderlineOffset: '4px',
      '&:hover': { color: INK },
    },
    identityPreviewEditButton: { minWidth: '44px', minHeight: '44px', color: INK },
    socialButtonsRoot: { display: 'none' },
    socialButtonsBlockButton: { display: 'none' },
    socialButtonsIconButton: { display: 'none' },
    dividerRow: { display: 'none' },
  },
};

/** Teal sign-in / sign-up page: big headline and Jhola on one side, the form card on the other. */
export function AccountAuthLayout({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <PlayfulShell>
      <section className="pf-on-teal box-border bg-[#0D5E5B] px-5 pt-[116px] md:px-16 md:pt-[140px]" data-top-tone="teal">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-start justify-between gap-x-14 gap-y-8 pb-12 md:pb-16">
          <div className="flex min-w-0 flex-[1_1_420px] flex-col items-start gap-5">
            <h1 className="pf-h text-[clamp(44px,7.5vw,104px)] leading-[0.95]">
              <TiltedWords text={title} />
            </h1>
            <p className="m-0 max-w-[520px] text-[20px] font-semibold leading-7 md:text-[26px] md:leading-9">{sub}</p>
            <div className="pf-disc mt-6 hidden h-[260px] w-[260px] lg:flex">
              <Jhola width={190} />
            </div>
          </div>
          <div className="flex w-full min-w-0 flex-[1_1_380px] justify-center lg:justify-end">
            <div className="w-full max-w-[480px] pb-3 pr-3 md:rotate-1">{children}</div>
          </div>
        </div>
        <svg
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="-mx-5 -mb-px block h-11 w-[calc(100%+40px)] md:-mx-16 md:w-[calc(100%+128px)]"
        >
          <path d="M0 24 C80 8 160 36 260 22 S420 6 520 24 S700 38 820 20 S1000 8 1120 26 S1320 36 1440 14 V44 H0 Z" fill="#FFF6E2" />
        </svg>
      </section>
    </PlayfulShell>
  );
}
