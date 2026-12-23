import { GRID_SIZE, cellsOf, hueOf } from './fingerprint';
import { cn } from '@/lib/utils';
import { type CSSProperties, memo } from 'react';

/** Below this a cell is left empty, which gives the pattern its shape. */
const VISIBLE_FROM = 0.4;

interface FingerprintProps {
  id: string;
  className?: string;
}

const Fingerprint = memo(function Fingerprint({
  id,
  className,
}: FingerprintProps) {
  return (
    <svg
      viewBox={`-1 -1 ${GRID_SIZE + 2} ${GRID_SIZE + 2}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ '--id-hue': hueOf(id) } as CSSProperties}
      className={cn('size-10 shrink-0 rounded-md', className)}
    >
      <rect
        className="fingerprint-tile"
        x={-1}
        y={-1}
        width={GRID_SIZE + 2}
        height={GRID_SIZE + 2}
      />
      {cellsOf(id)
        .filter(({ strength }) => strength >= VISIBLE_FROM)
        .map(({ x, y, strength }) => (
          <rect
            key={`${x}-${y}`}
            className="fingerprint-cell"
            x={x}
            y={y}
            width={1}
            height={1}
            opacity={strength}
          />
        ))}
    </svg>
  );
});

export default Fingerprint;
