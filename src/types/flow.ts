export interface FlowEdgeOutput {
  to_node_id: string;
  condition: string;
}

export interface FlowNodeOutput {
  id: string;
  description: string;
  edges: FlowEdgeOutput[];
}

export interface FlowOutput {
  start_node_id: string;
  nodes: FlowNodeOutput[];
}
