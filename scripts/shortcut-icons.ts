// Icons of the app-icon shortcuts (`shortcuts` in vite.config.ts): the app's own line icons,
// light on an accent disc over paper. Android masks them to a circle, so the disc stays
// inside the safe zone. Run `npm run shortcut-icons` after changing one; commit the PNGs.
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { iconPaths } from '../src/shared/ui/iconPaths.ts';

const OUT = 'public/shortcuts';
const SIZE = 192;
const PAPER = '#f7f2e8'; // --paper in src/app/styles/base.css
const ACCENT = '#c2412d'; // --accent
const ON_ACCENT = '#fffaf4'; // --on-accent

// File name (as in vite.config.ts) → icon.
const icons = {
  continue: 'arrow',
  write: 'pencil',
  vocabulary: 'book',
} as const satisfies Record<string, keyof typeof iconPaths>;

const svg = (
  path: string,
) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <rect width="96" height="96" fill="${PAPER}"/>
  <circle cx="48" cy="48" r="30" fill="${ACCENT}"/>
  <g transform="translate(33 33) scale(1.25)" fill="none" stroke="${ON_ACCENT}"
     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="${path}"/>
  </g>
</svg>`;

await mkdir(OUT, { recursive: true });
for (const [name, icon] of Object.entries(icons)) {
  const file = `${OUT}/${name}.png`;
  await sharp(Buffer.from(svg(iconPaths[icon])))
    .resize(SIZE, SIZE)
    .png()
    .toFile(file);
  console.log(file);
}
