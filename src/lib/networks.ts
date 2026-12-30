/** Small neural networks used as the tiles of the portrait. Coordinates run from 0 to 1. */
export interface Network {
  nodes: [number, number][];
  edges: [number, number][];
  loops: number[]; // nodes that feed back into themselves
  radius: number;
}

/** A repeatable source of random numbers, so the portrait is the same on every visit. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Joined = (from: { i: number; y: number }, to: { i: number; y: number }, layer: number) => boolean;

/**
 * Lays out layers from left to right and joins neighbouring layers.
 * `joined` decides which units are connected; by default all of them are.
 */
function layered(widths: number[], joined: Joined = () => true): Network {
  const widest = Math.max(...widths);
  const gapY = Math.min(0.24, 0.76 / Math.max(1, widest - 1));
  const gapX = 0.74 / (widths.length - 1);
  const nodes: [number, number][] = [];
  const edges: [number, number][] = [];
  let previous: { i: number; y: number; id: number }[] = [];

  widths.forEach((width, layer) => {
    const current = Array.from({ length: width }, (_, i) => {
      const y = 0.5 + (i - (width - 1) / 2) * gapY;
      nodes.push([0.13 + layer * gapX, y]);
      return { i, y, id: nodes.length - 1 };
    });
    for (const from of previous) {
      for (const to of current) if (joined(from, to, layer)) edges.push([from.id, to.id]);
    }
    previous = current;
  });

  return { nodes, edges, loops: [], radius: Math.min(0.085, 0.37 * Math.min(gapY, gapX)) };
}

/** Convolutional: each unit sees only the units next to it in the layer before. */
const convolutional = (widths: number[]) =>
  layered(widths, (from, to) => Math.abs(from.y - to.y) < 0.3);

/** Dropout: some connections are missing. Every unit keeps at least one input. */
const dropout = (widths: number[], keep: number, seed: number) => {
  const random = seeded(seed);
  return layered(widths, (from, to, layer) => random() < keep || from.i === to.i % widths[layer - 1]!);
};

/** Recurrent: the hidden unit feeds back into itself. */
const recurrent = (inputs: number, outputs: number): Network => ({
  ...layered([inputs, 1, outputs]),
  loops: [inputs],
});

export const networks: Network[] = [
  // Feedforward, from a single perceptron to deeper networks
  layered([3, 1]),
  layered([4, 1]),
  layered([2, 3, 1]),
  layered([3, 4, 2]),
  layered([3, 4, 1]),
  layered([2, 4, 2]),
  layered([4, 3, 2]),
  layered([3, 4, 3, 2]),
  layered([2, 3, 3, 2]),
  layered([3, 3, 3, 3]),
  layered([2, 3, 2, 1]),
  layered([2, 3, 3, 3, 1]),
  // Autoencoders
  layered([4, 2, 4]),
  layered([3, 1, 3]),
  layered([4, 3, 1, 3, 4]),
  layered([4, 2, 2, 4]),
  // Convolutional
  convolutional([4, 3, 2, 1]),
  convolutional([4, 4, 4]),
  convolutional([4, 3, 2]),
  // Recurrent
  recurrent(2, 1),
  recurrent(2, 2),
  recurrent(3, 2),
  // Dropout
  dropout([3, 4, 3], 0.45, 7),
  dropout([4, 4, 2], 0.45, 11),
  dropout([3, 4, 3, 2], 0.4, 19),
];
