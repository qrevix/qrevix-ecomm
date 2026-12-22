/**
 * The Qrevix logo: each letter of the name in its own little crate, in the
 * brand colours, stacked a bit unevenly. Its size follows the font size, so
 * set a text size on it (for example className="text-[20px]").
 * Colours and tilts live in playful.css under ".pf-crates".
 */
export function CratesLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`pf-h pf-crates ${className}`} role="img" aria-label="Qrevix">
      {'QREVIX'.split('').map((letter, i) => (
        <span key={i} aria-hidden="true">
          {letter}
        </span>
      ))}
    </span>
  );
}
