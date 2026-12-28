const INK = '#14110F';

/**
 * The front door in the home page hero. It starts closed and swings open,
 * with a box sliding out onto the step, when the hero gets the `fx-open`
 * class (see scroll-fx.tsx). Styles: "Hero door" in playful.css.
 */
export function HeroDoor() {
  return (
    <svg
      width="238"
      height="330"
      viewBox="0 0 260 360"
      role="img"
      aria-label="A front door opening, with a box on the doorstep"
      style={{ flex: 'none' }}
      data-fx="pop"
      data-i="2"
    >
      <g stroke={INK} strokeLinejoin="round" strokeLinecap="round">
        <rect x="20" y="10" width="170" height="340" fill="#FFF8EA" strokeWidth="6" />
        <rect x="34" y="24" width="142" height="326" fill="#FFC21A" strokeWidth="5" />
        <path className="door-rays" pathLength={1} d="M62 130 L104 110 M58 162 L106 158 M62 194 L104 210" strokeWidth="5" fill="none" />
        <g className="door-box">
          <rect x="70" y="282" width="72" height="66" fill="#E9A65A" strokeWidth="5" />
          <rect x="99" y="282" width="14" height="22" fill="#FFF8EA" strokeWidth="3" />
        </g>
        <g className="door-leaf-open">
          <polygon points="176,24 250,4 250,356 176,350" fill={INK} strokeWidth="5" />
          <polygon points="190,42 236,30 236,150 190,156" fill="none" stroke="#FFF8EA" strokeWidth="3" />
          <polygon points="190,186 236,184 236,330 190,322" fill="none" stroke="#FFF8EA" strokeWidth="3" />
          <circle cx="184" cy="176" r="7" fill="#FFF8EA" strokeWidth="3" />
        </g>
        <g className="door-leaf-closed">
          <rect x="34" y="24" width="142" height="326" fill={INK} strokeWidth="5" />
          <rect x="54" y="46" width="102" height="118" fill="none" stroke="#FFF8EA" strokeWidth="3" />
          <rect x="54" y="192" width="102" height="134" fill="none" stroke="#FFF8EA" strokeWidth="3" />
          <circle cx="50" cy="180" r="7" fill="#FFF8EA" strokeWidth="3" />
        </g>
        <path d="M0 352 H260" strokeWidth="6" />
      </g>
    </svg>
  );
}
