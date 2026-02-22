import type { FlowNode, FlowEdge, ValidationError } from '../store/types';

export function validateFlow(nodes: FlowNode[], edges: FlowEdge[]): ValidationError[] {
  const errors: ValidationError[] = [];

  // Empty node IDs
  for (const node of nodes) {
    if (!node.data.nodeId.trim()) {
      errors.push({ type: 'error', nodeId: node.id, message: 'Node has empty ID' });
    }
  }

  // Duplicate user-facing node IDs
  const idGroups = new Map<string, string[]>();
  for (const node of nodes) {
    const uid = node.data.nodeId.trim();
    if (uid) {
      const group = idGroups.get(uid) ?? [];
      group.push(node.id);
      idGroups.set(uid, group);
    }
  }
  for (const [userNodeId, internalIds] of idGroups) {
    if (internalIds.length > 1) {
      for (const internalId of internalIds) {
        errors.push({ type: 'error', nodeId: internalId, message: `Duplicate node ID "${userNodeId}"` });
      }
    }
  }

  // Missing descriptions
  for (const node of nodes) {
    if (!node.data.description.trim()) {
      errors.push({
        type: 'error',
        nodeId: node.id,
        message: `Node "${node.data.nodeId || '(unnamed)'}" has no description`,
      });
    }
  }

  // Start node checks
  const startNodes = nodes.filter(n => n.data.isStart);
  if (nodes.length > 0 && startNodes.length === 0) {
    errors.push({ type: 'error', message: 'No start node designated' });
  }
  if (startNodes.length > 1) {
    errors.push({ type: 'error', message: 'Multiple start nodes designated' });
  }

  // Disconnected nodes (BFS from start)
  if (startNodes.length === 1 && nodes.length > 1) {
    const reachable = new Set<string>();
    const queue = [startNodes[0].id];
    reachable.add(startNodes[0].id);

    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const edge of edges) {
        if (edge.source === current && !reachable.has(edge.target)) {
          reachable.add(edge.target);
          queue.push(edge.target);
        }
      }
    }

    for (const node of nodes) {
      if (!reachable.has(node.id)) {
        errors.push({
          type: 'warning',
          nodeId: node.id,
          message: `Node "${node.data.nodeId || '(unnamed)'}" is not reachable from start node`,
        });
      }
    }
  }

  return errors;
}
