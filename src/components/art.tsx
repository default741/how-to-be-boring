import { ViewTransition } from 'react';
import type { Visual } from '@/lib/content/schema';

const left = [[90, 60], [90, 150], [90, 240]] as const;
const right = [[310, 40], [310, 110], [310, 190], [310, 260]] as const;
const edges = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [1, 3], [2, 2], [2, 3]] as const;
const words = [[60, 50, 150], [220, 50, 120, 1], [60, 100, 90], [162, 100, 178], [60, 150, 230, 1], [60, 200, 60], [132, 200, 120], [264, 200, 76], [60, 250, 200, 1], [272, 250, 68]] as const;
const levels = [40, 86, 150, 210, 120, 180, 240, 170, 96, 200, 140, 70, 110, 50];

/** Training times of the ten languages, fastest first, on a log scale. */
const times = [60, 61, 63, 68, 69, 77, 85, 171, 273, 300] as const;

/** A small circuit drawn from the project's address, so a new project needs no artwork. */
function Generated({ seed }: { seed: string }) {
  let n = [...seed].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const next = (max: number) => (n = (n * 1103515245 + 12345) & 0x7fffffff) % max;
  const rows = [0, 1, 2, 3].map((row) => ({ y: 50 + row * 66, at: [90 + next(3) * 26, 230 + next(3) * 30] as const }));
  return (
    <>
      {rows.map(({ y }) => <path key={y} className="sb" d={`M30 ${y}H370`} strokeWidth="5" />)}
      {rows.map(({ y, at }, i) => (
        <g key={y}>
          <rect className={i % 2 ? 'fc' : 'fa'} x={at[0] - 24} y={y - 24} width="48" height="48" />
          <circle className={i % 2 ? 'fa' : 'fc'} cx={at[1]} cy={y} r="18" />
        </g>
      ))}
    </>
  );
}

const drawings: Record<Exclude<Visual, 'auto'>, React.ReactNode> = {
  kernel: (
    <>
      <circle className="sa spin" cx="200" cy="150" r="118" fill="none" strokeWidth="16" strokeDasharray="560 182" />
      <circle className="sb spin-back" cx="200" cy="150" r="82" fill="none" strokeWidth="16" strokeDasharray="360 156" />
      <circle className="fc" cx="200" cy="150" r="42" />
    </>
  ),
  news: (
    <>
      {edges.map(([i, j]) => <path key={`${i}${j}`} className="sb" strokeWidth="5" d={`M${left[i].join(' ')}L${right[j].join(' ')}`} />)}
      {left.map(([x, y]) => <circle key={y} className="fa" cx={x} cy={y} r="24" />)}
      {right.map(([x, y]) => <rect key={y} className="fc" x={x - 22} y={y - 20} width="44" height="40" rx="6" />)}
    </>
  ),
  text: words.map(([x, y, w, marked]) => (
    <rect key={`${x}-${y}`} className={marked ? 'fc slide' : 'fa'} x={x} y={y - 13} width={w} height="26" rx="4" />
  )),
  audio: (
    <g className="bars">
      {levels.map((h, i) => <rect key={i} className={i % 3 === 0 && i > 0 && i < 10 ? 'fc' : 'fa'} x={45 + i * 23} y={150 - h / 2} width="14" height={h} rx="7" />)}
    </g>
  ),
  drone: (
    <>
      {Array.from({ length: 35 }, (_, i) => <circle key={i} className="fb" cx={50 + (i % 7) * 50} cy={50 + Math.floor(i / 7) * 50} r="3.5" />)}
      <circle className="fa" cx="150" cy="200" r="34" /><circle className="fa" cx="250" cy="100" r="34" />
      <path className="sc" d="M50 250V150L100 100L250 200L300 150L350 50" fill="none" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" />
      <circle className="fc" cx="350" cy="50" r="17" />
    </>
  ),
  languages: (
    <>
      {times.map((w, i) => <rect key={i} className={i === 7 ? 'fc' : 'fa'} x="66" y={30 + i * 25} width={w} height="15" rx="4" />)}
      <path className="sb" d="M48 22V278" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  quantum: (
    <>
      <circle className="sa" cx="200" cy="150" r="116" fill="none" strokeWidth="8" />
      <ellipse className="sb" cx="200" cy="150" rx="116" ry="36" fill="none" strokeWidth="5" />
      <g className="sway"><path className="sc" d="M200 150L268 72" strokeWidth="12" strokeLinecap="round" /><circle className="fc" cx="268" cy="72" r="18" /></g>
      <circle className="fa" cx="200" cy="150" r="9" />
    </>
  ),
};

export function Art({ visual, slug }: { visual: Visual; slug: string }) {
  return (
    <ViewTransition name={`art-${slug}`} share="morph" default="none">
      <svg className="art" viewBox="0 0 400 300" aria-hidden="true">
        {visual === 'auto' ? <Generated seed={slug} /> : drawings[visual]}
      </svg>
    </ViewTransition>
  );
}
