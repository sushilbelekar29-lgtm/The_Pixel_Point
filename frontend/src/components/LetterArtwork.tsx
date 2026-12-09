import React from 'react';

interface LetterArtworkProps {
  src: string;
  alt: string;
  isLetter?: boolean;
  className?: string;
}

const PIXEL_POINT_ROWS: Record<string, string[]> = {
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
};

const PIXEL_RECTS = ['P', 'O', 'I', 'N', 'T'].flatMap((char, ci) =>
  PIXEL_POINT_ROWS[char].flatMap((row, ry) =>
    row
      .split('')
      .map((bit, rx) => (bit === '1' ? { key: `${ci}-${ry}-${rx}`, x: ci * 6 + rx, y: ry } : null))
      .filter((rect): rect is { key: string; x: number; y: number } => rect !== null)
  )
);

export const LetterArtwork: React.FC<LetterArtworkProps> = ({
  src,
  alt,
  isLetter = false,
  className = '',
}) => (
  <div className="relative inline-flex items-center justify-center max-w-full">
    <img src={src} alt={alt} loading="lazy" decoding="async" className={className} />
    {isLetter && (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[24%] left-[31%] w-[38%] h-[7%] bg-white flex items-center justify-center px-1"
      >
        <svg viewBox="0 0 29 7" className="w-[82%] h-[82%]" shapeRendering="crispEdges">
          {PIXEL_RECTS.map((rect) => (
            <rect key={rect.key} x={rect.x} y={rect.y} width={1} height={1} fill="#780000" />
          ))}
        </svg>
      </div>
    )}
  </div>
);
