import { PageHeader } from '@/components/page-header';
import { getHobbies } from '@/lib/content/load';
import { pageMetadata } from '@/lib/site';

const lead = 'Reading, games and long videos are where I refill my curiosity before going back to technical work.';
export const metadata = pageMetadata('Hobbies', lead, '/hobbies');

const hues = ['agents', 'learning', 'systems', 'quantum'] as const;
const hue = (i: number) => `hue-${hues[i % hues.length]}`;

const bolt = 'M27 6L12 27H23L20 42L36 20H25Z';
const die = 'M24 4L41 14V34L24 44L7 34V14Z';
/** One symbol per genre. A genre without its own gets the die. */
const genres: Record<string, string> = {
  Action: bolt,
  RPG: `${die}M24 14L34 31H14Z`,
  Horror: 'M4 24Q24 4 44 24Q24 44 4 24ZM24 17A7 7 0 1 0 24 31A7 7 0 1 0 24 17Z',
  'Open world': 'M24 5A19 19 0 1 0 24 43A19 19 0 1 0 24 5ZM32 16L27 27L16 32L21 21Z',
  Fighting: 'M6 12L18 24L6 36M42 12L30 24L42 36M24 14V34',
  'Action RPG': `${die}M26 13L17 26H24L22 35L31 22H24Z`,
};

/** A steady trace for each channel, like an oscilloscope. */
const wave = (i: number) => {
  const points = Array.from({ length: 81 }, (_, x) => {
    const t = (x / 80) * Math.PI * 2;
    return `${x * 2},${(45 + 15 * Math.sin(t * (1 + (i % 4))) + 11 * Math.sin(t * (2 + ((i * 3) % 7)) + i)).toFixed(1)}`;
  });
  return `M${points.join('L')}`;
};

export default function Hobbies() {
  const { books, featuredGame, games, channels } = getHobbies();
  const kinds = [...new Set(games.map((g) => g.genre))];
  return (
    <>
      <PageHeader title="Hobbies" lead={lead} />
      <section className="wrap pb-[var(--section)]" aria-labelledby="books">
        <h2 id="books" className="heading">On the shelf</h2>
        <ul className="shelf">
          {books.map((b, i) => (
            <li key={b.title} className={`book ${hue(i)}`}>
              <h3>{b.title}</h3>
              <p>{b.author}</p>
            </li>
          ))}
          <li className="plant" aria-hidden="true">
            <svg viewBox="0 0 90 150">
              <path className="leaf" d="M45 96Q8 78 14 34Q46 50 45 96ZM45 96Q82 72 80 22Q46 44 45 96ZM45 96Q30 50 47 6Q64 50 45 96Z" />
              <path className="pot" d="M18 96H72L65 150H25Z" />
            </svg>
          </li>
        </ul>
      </section>
      <section className="bg-warm-tint" aria-labelledby="games">
        <div className="wrap section">
          <h2 id="games" className="heading mb-7">In play</h2>
          <div className="games">
            <div className="main-game hue-agents" data-reveal>
              <svg viewBox="0 0 200 130" aria-hidden="true">
                <path className="line" d="M20 122V52H34V62H48V52H62V74H78V30H90V40H94V30H106V40H110V30H122V74H138V52H152V62H166V52H180V122Z" />
                <path className="solid" d="M88 122V98A12 12 0 0 1 112 98V122Z" />
                <path className="line" d="M100 30V5" />
                <g className="sway"><path className="solid" d="M100 6L122 13L100 20Z" /></g>
              </svg>
              <div><h3 className="heading">{featuredGame.name}</h3><p className="mt-1">{featuredGame.note}</p></div>
            </div>
            <ul className="cartridges">
              {games.map((g) => (
                <li key={g.name} className={`cartridge ${hue(kinds.indexOf(g.genre) + 1)}`} data-reveal>
                  <svg viewBox="0 0 48 48" aria-hidden="true"><path className="line" d={genres[g.genre] ?? die} /></svg>
                  <h3>{g.name}</h3><p>{g.genre}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="wrap section" aria-labelledby="channels">
        <h2 id="channels" className="heading mb-7">On the screen</h2>
        <ul className="screens">
          {channels.map((c, i) => (
            <li key={c.name} className={`screen ${hue(i)}`} data-reveal>
              <svg viewBox="0 0 160 90" aria-hidden="true"><path className="line" d={wave(i)} /></svg>
              <h3>{c.name}</h3><p>{c.note}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
