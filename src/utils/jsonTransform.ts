import { nanoid } from 'nanoid';
import type { FlowNode, FlowEdge } from '../store/types';
import type { FlowOutput, FlowNodeOutput, FlowEdgeOutput } from '../types/flow';

export function toJSON(nodes: FlowNode[], edges: FlowEdge[]): FlowOutput {
  const startNode = nodes.find(n => n.data.isStart);

  const outputNodes: FlowNodeOutput[] = nodes.map(node => {
    const outgoing = edges.filter(e => e.source === node.id);
    const outputEdges: FlowEdgeOutput[] = outgoing.map(edge => {
      const target = nodes.find(n => n.id === edge.target);
      return {
        to_node_id: target?.data.nodeId ?? '',
        condition: edge.data?.condition ?? '',
      };
    });

    return {
      id: node.data.nodeId,
      description: node.data.description,
      edges: outputEdges,
    };
  });

  return {
    start_node_id: startNode?.data.nodeId ?? '',
    nodes: outputNodes,
  };
}

export function fromJSON(json: FlowOutput): { nodes: FlowNode[]; edges: FlowEdge[] } {
  const nodeIdMap = new Map<string, string>(); // user nodeId -> internal id

  const nodes: FlowNode[] = json.nodes.map((node, index) => {
    const internalId = nanoid();
    nodeIdMap.set(node.id, internalId);
    return {
      id: internalId,
      type: 'custom' as const,
      position: { x: 100 + (index % 3) * 300, y: 100 + Math.floor(index / 3) * 200 },
      data: {
        nodeId: node.id,
        name: node.id,
        description: node.description ?? '',
        isStart: node.id === json.start_node_id,
      },
    };
  });

  const edges: FlowEdge[] = [];
  for (const node of json.nodes) {
    const sourceId = nodeIdMap.get(node.id)!;
    for (const edge of node.edges) {
      const targetId = nodeIdMap.get(edge.to_node_id);
      if (targetId) {
        edges.push({
          id: nanoid(),
          source: sourceId,
          target: targetId,
          type: 'custom',
          data: { condition: edge.condition ?? '' },
        });
      }
    }
  }

  return { nodes, edges };
}
