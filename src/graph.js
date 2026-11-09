/** Small binary min-heap. Priority is the raw destination weight, never a prefix maximum. */
export class MinHeap {
  constructor(compare = (a, b) => a.weight - b.weight || a.id - b.id) { this.data = []; this.compare = compare; }
  get size() { return this.data.length; }
  push(item) {
    const a = this.data;
    a.push(item);
    let k = a.length - 1;
    while (k > 0) {
      const parent = (k - 1) >> 1;
      if (this.compare(a[parent], item) <= 0) break;
      a[k] = a[parent]; k = parent;
    }
    a[k] = item;
  }
  pop() {
    const a = this.data, first = a[0], last = a.pop();
    if (!a.length) return first;
    let k = 0;
    while (2 * k + 1 < a.length) {
      let child = 2 * k + 1;
      if (child + 1 < a.length && this.compare(a[child + 1], a[child]) < 0) ++child;
      if (this.compare(last, a[child]) <= 0) break;
      a[k] = a[child]; k = child;
    }
    a[k] = last;
    return first;
  }
}
/**
 * Vertex-weight version of the paper's directed-cut greedy search (Lemma 3.2).
 * A vertex's incoming priority is independent of its parent, so its first
 * discovery fixes the parent. Heap ordering (weight,id) resolves equal heights.
 * Splitting each vertex into an entrance/exit with its weight on that edge
 * explains this specialization of the edge-weight algorithm.
 */
export function retractableSearch(nodes, adjacency, start, target) {
  const parent = new Int32Array(nodes.length).fill(-1);
  const visited = new Uint8Array(nodes.length);
  const order = [], heap = new MinHeap();
  parent[start] = start;
  heap.push({id: start, weight: nodes[start].weight});
  while (heap.size) {
    const {id} = heap.pop();
    visited[id] = 1; order.push(id);
    if (id === target) break;
    for (const next of adjacency[id]) {
      if (parent[next] !== -1) continue;
      parent[next] = id;
      heap.push({id: next, weight: nodes[next].weight});
    }
  }
  if (!visited[target]) throw new Error('No directed matching exists in the constructed graph.');
  const ids = [];
  for (let p = target;; p = parent[p]) {
    ids.push(p);
    if (p === start) break;
    if (ids.length > nodes.length) throw new Error('Cycle in matching reconstruction.');
  }
  ids.reverse();
  for (let i = 0; i < nodes.length; ++i) {
    nodes[i].discovered = parent[i] !== -1;
    nodes[i].visited = !!visited[i];
    nodes[i].parent = parent[i];
  }
  return {ids, parent, order, explored: order.length, discovered: nodes.reduce((n, v) => n + Number(v.discovered), 0)};
}
