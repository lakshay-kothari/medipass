/**
 * Generated guilloché rosette — the fine interwoven line texture you see on
 * passports and banknotes. Built from many rotated ellipses. Purely decorative;
 * colour comes from the parent (currentColor), opacity/blend from the .guilloche class.
 */
export function Guilloche({
  className = 'guilloche',
  count = 56,
}: {
  className?: string;
  count?: number;
}) {
  const cx = 200;
  const cy = 120;
  const ellipses = Array.from({ length: count }, (_, i) => {
    const angle = (360 / count) * i;
    return (
      <ellipse
        key={i}
        cx={cx}
        cy={cy}
        rx={156}
        ry={40}
        transform={`rotate(${angle} ${cx} ${cy})`}
      />
    );
  });
  return (
    <svg
      className={className}
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeWidth={0.4}
      aria-hidden="true"
    >
      <g>{ellipses}</g>
      <circle cx={cx} cy={cy} r={70} />
      <circle cx={cx} cy={cy} r={44} />
    </svg>
  );
}
