import type { CSSProperties } from 'react';
import type { TimelineEventType } from '../types';

interface IconProps {
  className?: string;
  size?: number | string;
  strokeWidth?: number;
  style?: CSSProperties;
}

function Svg({
  children,
  className,
  size = '1em',
  strokeWidth = 1.6,
  style,
  fill = 'none',
}: IconProps & { children: React.ReactNode; fill?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const P = (d: string) => <path key={d} d={d} />;

const TYPE_PATHS: Record<TimelineEventType, string[]> = {
  encounter: ['M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 3.5V15H6a2 2 0 0 1-2-2z', 'M12 7.5v4', 'M10 9.5h4'],
  diagnosis: [
    'M7 4.5h10a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1z',
    'M9.5 4.5V3.6A1.6 1.6 0 0 1 11.1 2h1.8a1.6 1.6 0 0 1 1.6 1.6v.9z',
    'M9 13.5l2 2 4-4.5',
  ],
  lab: ['M12 3.5s5 5.2 5 8.7a5 5 0 0 1-10 0C7 8.7 12 3.5 12 3.5z', 'M10 12.5a2 2 0 0 0 2 2'],
  imaging: [
    'M4 8V6a2 2 0 0 1 2-2h2',
    'M16 4h2a2 2 0 0 1 2 2v2',
    'M20 16v2a2 2 0 0 1-2 2h-2',
    'M8 20H6a2 2 0 0 1-2-2v-2',
    'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  ],
  medication: ['M9 7.5a3 3 0 0 1 6 0v9a3 3 0 0 1-6 0z', 'M9 12h6'],
  procedure: ['M4 12.5h16', 'M7.5 9.5l-1.6 6', 'M11.5 9.5l-1.6 6', 'M15.5 9.5l-1.6 6'],
  vital: ['M12 20S5 15.6 5 10.6A3.6 3.6 0 0 1 12 8.4 3.6 3.6 0 0 1 19 10.6C19 15.6 12 20 12 20z', 'M8 12.5h2l1-2 1.6 3.4 1-1.4h1.4'],
  immunization: ['M14.5 4.5l5 5', 'M16 7L7.5 15.5', 'M7.5 15.5L4.5 18.5', 'M12.5 8.5l2.5 2.5', 'M10 11l2.5 2.5'],
  document: ['M7 3.5h6.5L18 8v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z', 'M13.5 3.5V8H18', 'M9 12.5h6', 'M9 15.5h6'],
};

export function TypeIcon({ type, ...props }: IconProps & { type: TimelineEventType }) {
  return <Svg {...props}>{TYPE_PATHS[type].map(P)}</Svg>;
}

export const ChevronRight = (p: IconProps) => <Svg {...p}>{P('M9 6l6 6-6 6')}</Svg>;
export const Close = (p: IconProps) => (
  <Svg {...p}>
    {P('M6 6l12 12')}
    {P('M18 6L6 18')}
  </Svg>
);
export const Phone = (p: IconProps) => (
  <Svg {...p}>{P('M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a1.6 1.6 0 0 1-1.7 1.6A15.5 15.5 0 0 1 5 6.7 1.6 1.6 0 0 1 6.5 4z')}</Svg>
);
export const ShieldPlus = (p: IconProps) => (
  <Svg {...p}>
    {P('M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z')}
    {P('M12 8.5v5')}
    {P('M9.5 11h5')}
  </Svg>
);
export const Sparkle = (p: IconProps) => (
  <Svg {...p}>
    {P('M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6z')}
    {P('M18 3.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8L15.5 6l1.8-.7z')}
  </Svg>
);
export const Filter = (p: IconProps) => (
  <Svg {...p}>
    {P('M4 6h16')}
    {P('M7 12h10')}
    {P('M10 18h4')}
  </Svg>
);
export const Lock = (p: IconProps) => (
  <Svg {...p}>
    {P('M6.5 11h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z')}
    {P('M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11')}
  </Svg>
);
export const Alert = (p: IconProps) => (
  <Svg {...p}>
    {P('M12 4l9 16H3z')}
    {P('M12 10v4')}
    {P('M12 17h.01')}
  </Svg>
);
export const Check = (p: IconProps) => <Svg {...p}>{P('M5 12.5l4.5 4.5L19 7')}</Svg>;
export const External = (p: IconProps) => (
  <Svg {...p}>
    {P('M14 5h5v5')}
    {P('M19 5l-8 8')}
    {P('M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5')}
  </Svg>
);
export const Drop = (p: IconProps) => (
  <Svg {...p} fill="currentColor" strokeWidth={0}>
    {P('M12 3.2s5.4 5.5 5.4 9.3a5.4 5.4 0 0 1-10.8 0C6.6 8.7 12 3.2 12 3.2z')}
  </Svg>
);
export const Pulse = (p: IconProps) => <Svg {...p}>{P('M3 12h4l2.5-6 4 12 2.5-6h5')}</Svg>;
export const Heart = (p: IconProps) => (
  <Svg {...p}>{P('M12 20S5 15.6 5 10.6A3.6 3.6 0 0 1 12 8.4 3.6 3.6 0 0 1 19 10.6C19 15.6 12 20 12 20z')}</Svg>
);
export const Pill = (p: IconProps) => (
  <Svg {...p}>
    {P('M9 7.5a3 3 0 0 1 6 0v9a3 3 0 0 1-6 0z')}
    {P('M9 12h6')}
  </Svg>
);
export const Dot = (p: IconProps) => <Svg {...p} fill="currentColor" strokeWidth={0}>{P('M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z')}</Svg>;
export const Upload = (p: IconProps) => (
  <Svg {...p}>
    {P('M12 16V5')}
    {P('M8 9l4-4 4 4')}
    {P('M5 16v2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2')}
  </Svg>
);
export const Pencil = (p: IconProps) => (
  <Svg {...p}>
    {P('M14.5 5.5l4 4')}
    {P('M5 19l1-4L16 4.5a1.5 1.5 0 0 1 2.1 0l1.4 1.4a1.5 1.5 0 0 1 0 2.1L9 18l-4 1z')}
  </Svg>
);
export const Trash = (p: IconProps) => (
  <Svg {...p}>
    {P('M5 7h14')}
    {P('M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7')}
    {P('M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L18 7')}
  </Svg>
);
export const Clock = (p: IconProps) => (
  <Svg {...p}>
    {P('M12 7v5l3 2')}
    {P('M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z')}
  </Svg>
);
export const FileScan = (p: IconProps) => (
  <Svg {...p}>
    {P('M7 3.5h6.5L18 8v8.5')}
    {P('M13.5 3.5V8H18')}
    {P('M6 14h12')}
    {P('M6 14v5a1.5 1.5 0 0 0 1.5 1.5H10')}
    {P('M18 14v5a1.5 1.5 0 0 1-1.5 1.5H14')}
  </Svg>
);
