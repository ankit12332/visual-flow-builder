import type { FlowNode, FlowEdge } from '../store/types';

/**
 * Simple BFS-based layered layout.
 *
 * Walks the graph from the start node outward, assigning each node
 * to a depth layer, then spaces them evenly within each layer.
 * Disconnected nodes get appended to a final "orphan" layer.
 */
export function computeAutoLayout(nodes: FlowNode[], edges: FlowEdge[]): FlowNode[] {
  if (nodes.length === 0) return nodes;

  const startNode = nodes.find(n => n.data.isStart) ?? nodes[0];

  // BFS to assign layers
  const depth = new Map<string, number>();
  const queue: string[] = [startNode.id];
  depth.set(startNode.id, 0);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const d = depth.get(current)!;
    for (const edge of edges) {
      if (edge.source === current && !depth.has(edge.target)) {
        depth.set(edge.target, d + 1);
        queue.push(edge.target);
      }
    }
  }

  // orphans go one layer below the deepest reachable node
  let maxDepth = 0;
  for (const d of depth.values()) {
    if (d > maxDepth) maxDepth = d;
  }
  for (const node of nodes) {
    if (!depth.has(node.id)) {
      depth.set(node.id, ++maxDepth);
    }
  }

  // group nodes by layer
  const layers = new Map<number, string[]>();
  for (const [id, d] of depth) {
    const layer = layers.get(d) ?? [];
    layer.push(id);
    layers.set(d, layer);
  }

  const LAYER_GAP = 180;
  const NODE_GAP = 240;

  return nodes.map(node => {
    const d = depth.get(node.id) ?? 0;
    const siblings = layers.get(d) ?? [];
    const idx = siblings.indexOf(node.id);
    const totalWidth = siblings.length * NODE_GAP;

    return {
      ...node,
      position: {
        x: -totalWidth / 2 + idx * NODE_GAP + NODE_GAP / 2 + 400,
        y: 60 + d * LAYER_GAP,
      },
    };
  });
}
