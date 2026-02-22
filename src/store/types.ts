import type { Node, Edge, NodeChange, EdgeChange, Connection } from '@xyflow/react';

export interface FlowNodeData {
  nodeId: string;
  name: string;
  description: string;
  isStart: boolean;
  [key: string]: unknown;
}

export interface FlowEdgeData {
  condition: string;
  [key: string]: unknown;
}

export type FlowNode = Node<FlowNodeData>;
export type FlowEdge = Edge<FlowEdgeData>;

export interface ValidationError {
  type: 'error' | 'warning';
  nodeId?: string;
  message: string;
}

export interface HistorySnapshot {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface FlowStore {
  nodes: FlowNode[];
  edges: FlowEdge[];
  selectedNodeId: string | null;
  validationErrors: ValidationError[];

  // Undo / redo
  _past: HistorySnapshot[];
  _future: HistorySnapshot[];
  undo: () => void;
  redo: () => void;

  // Node actions
  addNode: (position?: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Partial<FlowNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  setStartNode: (nodeId: string) => void;
  selectNode: (nodeId: string | null) => void;

  // Edge actions
  addEdge: (source: string, target: string, condition?: string) => void;
  updateEdgeData: (edgeId: string, data: Partial<FlowEdgeData>) => void;
  deleteEdge: (edgeId: string) => void;

  // React Flow callbacks
  onNodesChange: (changes: NodeChange<FlowNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<FlowEdge>[]) => void;
  onConnect: (connection: Connection) => void;

  // Bulk
  importJSON: (jsonStr: string) => void;
  exportJSON: () => string;
  applyAutoLayout: () => void;
  reset: () => void;
  validate: () => void;
}
