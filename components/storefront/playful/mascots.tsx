// Generated from the playful design. The four characters and the bill.
import type { CSSProperties } from 'react';

/** How a character moves. Each place on the site picks its own. */
export type MascotMove = 'wave' | 'cheer' | 'dance' | 'bounce' | 'tilt';

interface MascotProps {
  width?: number;
  style?: CSSProperties;
  move?: MascotMove;
}

export function Jhola({ width = 190, style, move = 'wave' }: MascotProps) {
  return (
    <svg
      className="pf-bob" data-move={move}
      width={width}
      height={Math.round(width * 1.25)}
      viewBox="0 0 200 250"
      role="img"
      aria-label="Jhola, a smiling shopping bag, waving"
      style={{ color: '#58C232', flex: 'none', maxWidth: '100%', height: 'auto', ...style }}
    >
      <g stroke="#14110F" strokeLinecap="round" strokeLinejoin="round"><path d="M80 194 L72 228 M122 194 L130 228" strokeWidth="7" fill="none" /><ellipse cx="62" cy="232" rx="18" ry="9" fill="#14110F" strokeWidth="2" /><ellipse cx="140" cy="232" rx="18" ry="9" fill="#14110F" strokeWidth="2" /><g className="pf-wave" style={{"transformOrigin": "46px 140px"}}><path d="M46 140 C24 130 18 110 26 94" strokeWidth="7" fill="none" /><circle cx="26" cy="90" r="9" fill="#14110F" strokeWidth="2" /></g><g className="pf-swing" style={{"transformOrigin": "156px 145px"}}><path d="M156 145 C176 150 182 166 178 178" strokeWidth="7" fill="none" /><circle cx="178" cy="182" r="9" fill="#14110F" strokeWidth="2" /></g><path d="M70 96 C70 44 130 44 130 96" strokeWidth="8" fill="none" /><path d="M46 92 H154 L164 196 H36 Z" fill="currentColor" strokeWidth="6" /><path d="M46 92 H154 L156 112 H44 Z" fill="#FFFFFF" fillOpacity="0.3" stroke="none" /><circle cx="70" cy="102" r="5" fill="#14110F" stroke="none" /><circle cx="130" cy="102" r="5" fill="#14110F" stroke="none" /><g className="pf-blink"><ellipse cx="78" cy="146" rx="14" ry="17" fill="#FFFFFF" strokeWidth="4" /><ellipse cx="122" cy="146" rx="14" ry="17" fill="#FFFFFF" strokeWidth="4" /><circle cx="82" cy="150" r="6.5" fill="#14110F" stroke="none" /><circle cx="126" cy="150" r="6.5" fill="#14110F" stroke="none" /></g><path d="M64 122 Q78 112 92 120 M108 120 Q122 112 136 122" strokeWidth="5" fill="none" /><path d="M80 174 Q100 198 122 174 Z" fill="#14110F" strokeWidth="4" /></g>
    </svg>
  );
}

export function BoxMascot({ width = 200, style, move = 'wave' }: MascotProps) {
  return (
    <svg
      className="pf-bob" data-move={move}
      width={width}
      height={Math.round(width * 1.25)}
      viewBox="0 0 200 250"
      role="img"
      aria-label="The box mascot"
      style={{ color: '#E9A65A', flex: 'none', maxWidth: '100%', height: 'auto', ...style }}
    >
      <g stroke="#14110F" strokeLinecap="round" strokeLinejoin="round"><path d="M80 190 L72 228 M122 190 L130 228" strokeWidth="7" fill="none" /><ellipse cx="62" cy="232" rx="18" ry="9" fill="#14110F" strokeWidth="2" /><ellipse cx="140" cy="232" rx="18" ry="9" fill="#14110F" strokeWidth="2" /><g className="pf-wave" style={{"transformOrigin": "42px 130px"}}><path d="M42 130 C20 120 14 100 22 84" strokeWidth="7" fill="none" /><circle cx="22" cy="80" r="9" fill="#14110F" strokeWidth="2" /></g><g className="pf-swing" style={{"transformOrigin": "158px 135px"}}><path d="M158 135 C178 140 184 156 180 168" strokeWidth="7" fill="none" /><circle cx="180" cy="172" r="9" fill="#14110F" strokeWidth="2" /></g><rect x="40" y="80" width="120" height="112" rx="8" fill="currentColor" strokeWidth="6" /><polygon points="40,80 22,52 92,60 100,80" fill="currentColor" strokeWidth="6" /><polygon points="160,80 180,50 110,60 100,80" fill="currentColor" strokeWidth="6" /><polygon points="40,80 22,52 92,60 100,80" fill="#FFFFFF" fillOpacity="0.28" stroke="none" /><polygon points="160,80 180,50 110,60 100,80" fill="#FFFFFF" fillOpacity="0.28" stroke="none" /><rect x="92" y="80" width="16" height="30" fill="#FFF8EA" strokeWidth="4" /><g className="pf-blink"><ellipse cx="78" cy="130" rx="15" ry="18" fill="#FFFFFF" strokeWidth="4" /><ellipse cx="122" cy="130" rx="15" ry="18" fill="#FFFFFF" strokeWidth="4" /><circle cx="82" cy="134" r="7" fill="#14110F" stroke="none" /><circle cx="126" cy="134" r="7" fill="#14110F" stroke="none" /></g><path d="M62 108 Q76 98 90 106 M110 106 Q124 98 138 108" strokeWidth="5" fill="none" /><path d="M80 160 Q100 184 122 160 Z" fill="#14110F" strokeWidth="4" /></g>
    </svg>
  );
}

export function Bachat({ width = 200, style, move = 'wave' }: MascotProps) {
  return (
    <svg
      className="pf-bob" data-move={move}
      width={width}
      height={Math.round(width * 1.25)}
      viewBox="0 0 200 250"
      role="img"
      aria-label="Bachat, the smiling coin"
      style={{ flex: 'none', maxWidth: '100%', height: 'auto', ...style }}
    >
      <g stroke="#14110F" strokeLinecap="round" strokeLinejoin="round"><path d="M80 188 L72 228 M122 188 L130 228" strokeWidth="7" fill="none" /><ellipse cx="62" cy="232" rx="18" ry="9" fill="#14110F" strokeWidth="2" /><ellipse cx="140" cy="232" rx="18" ry="9" fill="#14110F" strokeWidth="2" /><g className="pf-wave" style={{"transformOrigin": "42px 130px"}}><path d="M42 130 C20 120 14 100 22 84" strokeWidth="7" fill="none" /><circle cx="22" cy="80" r="9" fill="#14110F" strokeWidth="2" /></g><g className="pf-swing" style={{"transformOrigin": "158px 135px"}}><path d="M158 135 C178 140 184 156 180 168" strokeWidth="7" fill="none" /><circle cx="180" cy="172" r="9" fill="#14110F" strokeWidth="2" /></g><circle cx="100" cy="130" r="64" fill="#FFC21A" strokeWidth="6" /><circle cx="100" cy="130" r="50" fill="none" strokeWidth="3" strokeDasharray="2 9" className="pf-ring" style={{"transformOrigin": "100px 130px"}} /><g className="pf-blink"><ellipse cx="80.2" cy="126" rx="12.6" ry="15.3" fill="#FFFFFF" strokeWidth="4" /><ellipse cx="119.8" cy="126" rx="12.6" ry="15.3" fill="#FFFFFF" strokeWidth="4" /><circle cx="83.8" cy="129.6" r="5.85" fill="#14110F" stroke="none" /><circle cx="123.4" cy="129.6" r="5.85" fill="#14110F" stroke="none" /></g><path d="M67.6 104.4 Q80.2 95.4 92.8 102.6 M107.2 102.6 Q119.8 95.4 132.4 104.4" strokeWidth="5" fill="none" /><path d="M82 151.2 Q100 172.8 119.8 151.2 Z" fill="#14110F" strokeWidth="4" /></g>
    </svg>
  );
}

export function Zoom({ width = 250, style }: MascotProps) {
  return (
    <svg
      
      width={width}
      height={Math.round(width * 1.0416666666666667)}
      viewBox="0 0 240 250"
      role="img"
      aria-label="Zoom, a smiling delivery van, on the move"
      style={{ flex: 'none', maxWidth: '100%', height: 'auto', ...style }}
    >
      <g stroke="#14110F" strokeLinecap="round" strokeLinejoin="round"><path className="pf-speed" d="M0 110 H18 M0 140 H12 M0 170 H18" strokeWidth="6" fill="none" /><g className="pf-rumble"><rect x="28" y="70" width="120" height="120" rx="12" fill="#FFF8EA" strokeWidth="6" /><path d="M148 104 H186 L214 140 V190 H148 Z" fill="#FFC21A" strokeWidth="6" /><path d="M160 116 H182 L200 140 H160 Z" fill="#BFE7FF" strokeWidth="4" /><g className="pf-blink"><ellipse cx="67.1" cy="122" rx="13.3" ry="16.15" fill="#FFFFFF" strokeWidth="4" /><ellipse cx="108.9" cy="122" rx="13.3" ry="16.15" fill="#FFFFFF" strokeWidth="4" /><circle cx="70.9" cy="125.8" r="6.175" fill="#14110F" stroke="none" /><circle cx="112.7" cy="125.8" r="6.175" fill="#14110F" stroke="none" /></g><g className="pf-spin" style={{"transformOrigin": "66px 200px"}}><circle cx="66" cy="200" r="26" fill="#14110F" strokeWidth="2" /><path d="M66 180 V220 M46 200 H86" stroke="#FFF8EA" strokeWidth="4" fill="none" /><circle cx="66" cy="200" r="9" fill="#FFF8EA" stroke="none" /></g><g className="pf-spin" style={{"transformOrigin": "176px 200px"}}><circle cx="176" cy="200" r="26" fill="#14110F" strokeWidth="2" /><path d="M176 180 V220 M156 200 H196" stroke="#FFF8EA" strokeWidth="4" fill="none" /><circle cx="176" cy="200" r="9" fill="#FFF8EA" stroke="none" /></g><path className="pf-road" d="M6 232 H232" strokeWidth="6" strokeDasharray="26 14" /></g><path d="M53.8 99.2 Q67.1 89.7 80.4 97.3 M95.6 97.3 Q108.9 89.7 122.2 99.2" strokeWidth="5" fill="none" /><path d="M69 148.6 Q88 171.4 108.9 148.6 Z" fill="#14110F" strokeWidth="4" /></g>
    </svg>
  );
}

export function BillMascot({ width = 220, style }: MascotProps) {
  return (
    <svg
      className="pf-sway"
      width={width}
      height={Math.round(width * 1.2666666666666666)}
      viewBox="0 0 300 380"
      role="img"
      aria-label="A smiling paper bill with a GST stamp"
      style={{ flex: 'none', maxWidth: '100%', height: 'auto', ...style }}
    >
      <g stroke="#14110F" strokeLinejoin="round" strokeLinecap="round"><path d="M50 20 H250 V330 L230 346 L210 330 L190 346 L170 330 L150 346 L130 330 L110 346 L90 330 L70 346 L50 330 Z" fill="#FFFFFF" strokeWidth="6" /><path d="M80 66 H220 M80 94 H184 M80 244 H150 M80 272 H132" strokeWidth="6" fill="none" /><g className="pf-blink"><ellipse cx="124" cy="158" rx="15" ry="18" fill="#FFFFFF" strokeWidth="4" /><ellipse cx="176" cy="158" rx="15" ry="18" fill="#FFFFFF" strokeWidth="4" /><circle cx="128" cy="162" r="7" fill="#14110F" stroke="none" /><circle cx="180" cy="162" r="7" fill="#14110F" stroke="none" /></g><path d="M128 194 Q150 214 172 194" strokeWidth="5" fill="none" /></g><g className="pf-stamp"><g transform="rotate(-12 208 276)"><circle cx="208" cy="276" r="36" fill="none" stroke="#D9301A" strokeWidth="5" /><text x="208" y="285" textAnchor="middle" fontFamily="var(--font-grandstander), sans-serif" fontWeight="700" fontSize="24" fill="#D9301A">{"GST"}</text></g></g>
    </svg>
  );
}
