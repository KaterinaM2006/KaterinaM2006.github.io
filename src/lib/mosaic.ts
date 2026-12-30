import { networks, seeded } from './networks';

/** Tiles along each side of the portrait. */
export const MOSAIC_CELLS = 80;

const DETAIL = 5; // colour samples along each side of a tile
const ZOOM = 12;
const SAMPLES = MOSAIC_CELLS * DETAIL;

type Colour = [number, number, number];

const mix = (a: Colour, b: Colour, t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * t)).join(' ')})`;
const WHITE: Colour = [255, 255, 255];
const BLACK: Colour = [0, 8, 20];

export function setUpMosaic(root: HTMLElement) {
  const photo = root.querySelector('img');
  const canvas = root.querySelector('canvas');
  const button = root.querySelector('button');
  const context = canvas?.getContext('2d');
  if (!photo || !canvas || !button || !context) return;

  const note = root.parentElement?.querySelector<HTMLElement>('[data-mosaic-note]');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const random = seeded(2026);
  const tiles = Array.from({ length: MOSAIC_CELLS ** 2 }, () => ({
    network: networks[Math.floor(random() * networks.length)]!,
  }));

  const small = document.createElement('canvas'); // the photograph, one pixel per colour sample
  let pixels: Uint8ClampedArray;
  let size = 0; // canvas width in device pixels
  let resting: HTMLCanvasElement | undefined;
  let zoom = 1;
  let target = 1;
  let focus = { x: 0.5, y: 0.4 }; // point under the cursor, 0 to 1
  let aim = { ...focus };
  let frame = 0;

  const sample = (x: number, y: number): Colour => {
    const i = 4 * (Math.min(SAMPLES - 1, y) * SAMPLES + Math.min(SAMPLES - 1, x));
    return [pixels[i]!, pixels[i + 1]!, pixels[i + 2]!];
  };

  const average = (column: number, row: number): Colour => {
    const total: Colour = [0, 0, 0];
    for (let y = 0; y < DETAIL; y++) {
      for (let x = 0; x < DETAIL; x++) {
        sample(column * DETAIL + x, row * DETAIL + y).forEach((v, i) => (total[i]! += v));
      }
    }
    return total.map((v) => v / DETAIL ** 2) as Colour;
  };

  /** Draws the tiles that are in view. */
  const drawTiles = (ctx: CanvasRenderingContext2D, scale: number, left: number, top: number) => {
    const tile = (size * scale) / MOSAIC_CELLS;
    const first = (offset: number) => Math.max(0, Math.floor(offset / tile));
    const last = (offset: number) => Math.min(MOSAIC_CELLS, Math.ceil((offset + size) / tile));
    // From a distance the photograph shows through; up close each tile is one flat colour.
    const flat = Math.min(1, 0.3 + (scale - 1) * 0.17);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(small, -left, -top, size * scale, size * scale);
    ctx.fillStyle = 'rgb(0 8 20 / 0.16)';
    ctx.fillRect(0, 0, size, size);
    ctx.lineWidth = tile * 0.03;
    ctx.lineCap = 'round';

    for (let row = first(top); row < last(top); row++) {
      for (let column = first(left); column < last(left); column++) {
        const { network } = tiles[row * MOSAIC_CELLS + column]!;
        const colour = average(column, row);
        const x0 = column * tile - left;
        const y0 = row * tile - top;

        ctx.globalAlpha = flat;
        ctx.fillStyle = mix(colour, BLACK, 0.24);
        ctx.fillRect(x0, y0, tile + 0.5, tile + 0.5);
        ctx.globalAlpha = 1;

        ctx.strokeStyle = mix(colour, WHITE, 0.22);
        ctx.beginPath();
        for (const [a, b] of network.edges) {
          const [ax, ay] = network.nodes[a]!;
          const [bx, by] = network.nodes[b]!;
          ctx.moveTo(x0 + ax * tile, y0 + ay * tile);
          ctx.lineTo(x0 + bx * tile, y0 + by * tile);
        }
        for (const node of network.loops) {
          const [x, y] = network.nodes[node]!;
          const loop = network.radius * 1.25;
          const above = y - network.radius - loop * 0.7;
          ctx.moveTo(x0 + (x + loop) * tile, y0 + above * tile);
          ctx.arc(x0 + x * tile, y0 + above * tile, loop * tile, 0, 2 * Math.PI);
        }
        ctx.stroke();

        // Each unit takes the colour of the photograph at that exact point.
        for (const node of network.nodes) {
          const [x, y] = node;
          const here = sample(Math.floor((column + x) * DETAIL), Math.floor((row + y) * DETAIL));
          ctx.fillStyle = mix(here, WHITE, 0.12);
          ctx.beginPath();
          ctx.arc(x0 + x * tile, y0 + y * tile, tile * network.radius, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    }
  };

  const draw = () => {
    const left = focus.x * size * (zoom - 1);
    const top = focus.y * size * (zoom - 1);
    if (zoom < 2.5 && resting) {
      context.drawImage(resting, -left, -top, size * zoom, size * zoom);
    } else {
      drawTiles(context, zoom, left, top);
    }
  };

  const step = () => {
    const ease = still.matches ? 1 : 0.16;
    zoom += (target - zoom) * ease;
    focus.x += (aim.x - focus.x) * ease;
    focus.y += (aim.y - focus.y) * ease;
    const settled =
      Math.abs(target - zoom) < 0.004 && Math.hypot(aim.x - focus.x, aim.y - focus.y) < 0.0005;
    if (settled) {
      zoom = target;
      focus = { ...aim };
    }
    draw();
    frame = settled ? 0 : requestAnimationFrame(step);
  };

  const move = (to: number, point?: { x: number; y: number }) => {
    target = to;
    if (point) {
      aim = point;
      if (zoom === 1) focus = { ...point };
    }
    button.setAttribute('aria-pressed', String(to > 1));
    if (!frame) frame = requestAnimationFrame(step);
  };

  const pointAt = (event: PointerEvent | MouseEvent) => {
    const box = root.getBoundingClientRect();
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    return {
      x: clamp((event.clientX - box.left) / box.width),
      y: clamp((event.clientY - box.top) / box.height),
    };
  };

  const resize = () => {
    const next = Math.round(root.clientWidth * Math.min(3, Math.max(2, devicePixelRatio)));
    if (!next || next === size) return;
    size = canvas.width = canvas.height = next;
    resting = document.createElement('canvas');
    resting.width = resting.height = size;
    drawTiles(resting.getContext('2d')!, 1, 0, 0);
    draw();
  };

  const start = () => {
    small.width = small.height = SAMPLES;
    const ctx = small.getContext('2d', { willReadFrequently: true })!;
    ctx.imageSmoothingQuality = 'high';
    // Fill the square and trim the longer side evenly, as the plain photo does.
    const shape = photo.naturalWidth / photo.naturalHeight;
    const width = SAMPLES * Math.max(1, shape);
    const height = SAMPLES * Math.max(1, 1 / shape);
    ctx.drawImage(photo, (SAMPLES - width) / 2, (SAMPLES - height) / 2, width, height);
    pixels = ctx.getImageData(0, 0, SAMPLES, SAMPLES).data;

    new ResizeObserver(resize).observe(root);
    resize();
    root.classList.add('is-ready');
    if (note) note.hidden = false;

    // A mouse zooms by hovering. A tap or the keyboard switches the zoom on and off.
    let touched = false;
    button.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && move(ZOOM, pointAt(e)));
    button.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && target > 1 && move(ZOOM, pointAt(e)));
    button.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && move(1));
    button.addEventListener('pointerdown', (e) => (touched = e.pointerType !== 'mouse'));
    button.addEventListener('click', (e) => {
      const byKeyboard = e.detail === 0;
      if (byKeyboard) move(target > 1 ? 1 : ZOOM, { x: 0.5, y: 0.4 });
      else if (touched) move(target > 1 ? 1 : ZOOM, target > 1 ? undefined : pointAt(e));
    });
    button.addEventListener('blur', () => move(1));
  };

  if (photo.complete && photo.naturalWidth) start();
  else photo.addEventListener('load', start, { once: true });
}
