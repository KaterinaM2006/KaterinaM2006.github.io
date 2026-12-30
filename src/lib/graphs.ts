/** Small graphs used as the tiles of the portrait. Coordinates run from 0 to 1. */
export interface Graph {
  nodes: [number, number][];
  edges: [number, number][];
}

const ring = (n: number, radius = 0.36, turn = -Math.PI / 2): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const angle = turn + (2 * Math.PI * i) / n;
    return [0.5 + radius * Math.cos(angle), 0.5 + radius * Math.sin(angle)];
  });

const cycleEdges = (n: number, from = 0): [number, number][] =>
  Array.from({ length: n }, (_, i) => [from + i, from + ((i + 1) % n)]);

const cycle = (n: number): Graph => ({ nodes: ring(n), edges: cycleEdges(n) });

const complete = (n: number): Graph => ({
  nodes: ring(n),
  edges: Array.from({ length: n }, (_, i) => i).flatMap((i) =>
    Array.from({ length: n - i - 1 }, (_, j): [number, number] => [i, i + j + 1]),
  ),
});

const star = (n: number): Graph => ({
  nodes: [[0.5, 0.5], ...ring(n)],
  edges: Array.from({ length: n }, (_, i): [number, number] => [0, i + 1]),
});

const wheel = (n: number): Graph => ({
  nodes: star(n).nodes,
  edges: [...star(n).edges, ...cycleEdges(n, 1)],
});

const bipartite = (a: number, b: number): Graph => {
  const side = (n: number, x: number): [number, number][] =>
    Array.from({ length: n }, (_, i) => [x, n === 1 ? 0.5 : 0.16 + (0.68 * i) / (n - 1)]);
  return {
    nodes: [...side(a, 0.2), ...side(b, 0.8)],
    edges: Array.from({ length: a }, (_, i) => i).flatMap((i) =>
      Array.from({ length: b }, (_, j): [number, number] => [i, a + j]),
    ),
  };
};

const lattice = (n: number): Graph => {
  const at = (i: number) => 0.17 + (0.66 * i) / (n - 1);
  const nodes: [number, number][] = [];
  const edges: [number, number][] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      nodes.push([at(x), at(y)]);
      if (x > 0) edges.push([y * n + x, y * n + x - 1]);
      if (y > 0) edges.push([y * n + x, (y - 1) * n + x]);
    }
  }
  return { nodes, edges };
};

const petersen: Graph = {
  nodes: [...ring(5, 0.4), ...ring(5, 0.19)],
  edges: [
    ...cycleEdges(5),
    ...Array.from({ length: 5 }, (_, i): [number, number] => [i, i + 5]),
    ...Array.from({ length: 5 }, (_, i): [number, number] => [5 + i, 5 + ((i + 2) % 5)]),
  ],
};

const cube: Graph = {
  nodes: [...ring(4, 0.44, -Math.PI / 4), ...ring(4, 0.2, -Math.PI / 4)],
  edges: [
    ...cycleEdges(4),
    ...cycleEdges(4, 4),
    ...Array.from({ length: 4 }, (_, i): [number, number] => [i, i + 4]),
  ],
};

const tree: Graph = {
  nodes: [[0.5, 0.15], [0.28, 0.48], [0.72, 0.48], [0.14, 0.83], [0.39, 0.83], [0.61, 0.83], [0.86, 0.83]],
  edges: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]],
};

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

/** An Erdős–Rényi graph: every pair of nodes is joined with probability p. */
const erdosRenyi = (n: number, p: number, seed: number): Graph => {
  const random = seeded(seed);
  const nodes: [number, number][] = [];
  for (let tries = 0; nodes.length < n && tries < 2000; tries++) {
    const x = 0.12 + 0.76 * random();
    const y = 0.12 + 0.76 * random();
    if (nodes.every(([a, b]) => Math.hypot(a - x, b - y) > 0.27)) nodes.push([x, y]);
  }
  const edges: [number, number][] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) if (random() < p) edges.push([i, j]);
  }
  return { nodes, edges };
};

export const graphs: Graph[] = [
  cycle(5), cycle(6), cycle(8),
  complete(4), complete(5), complete(6),
  star(6), star(8), wheel(5), wheel(6),
  bipartite(2, 3), bipartite(3, 3),
  lattice(3), petersen, cube, tree,
  ...Array.from({ length: 16 }, (_, i) => erdosRenyi(6 + (i % 5), 0.24 + 0.04 * (i % 4), 101 + i)),
];
