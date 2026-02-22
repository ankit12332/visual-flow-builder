import { create } from 'zustand';
import { nanoid } from 'nanoid';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import type { NodeChange, EdgeChange, Connection } from '@xyflow/react';
import type { FlowStore, FlowNode, FlowEdge, FlowEdgeData, HistorySnapshot } from './types';
import { validateFlow } from '../utils/validation';
import { toJSON, fromJSON } from '../utils/jsonTransform';
import { computeAutoLayout } from '../utils/autoLayout';

const MAX_HISTORY = 40;

/** Save a snapshot before a mutation so we can undo back to it. */
function snapshot(state: Pick<FlowStore, 'nodes' | 'edges' | '_past'>): Pick<FlowStore, '_past' | '_future'> {
  const entry: HistorySnapshot = { nodes: state.nodes, edges: state.edges };
  return {
    _past: [...state._past.slice(-(MAX_HISTORY - 1)), entry],
    _future: [], // any new mutation clears the redo stack
  };
}

const useFlowStore = create<FlowStore>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  validationErrors: [],
  _past: [],
  _future: [],

  // ─── Undo / Redo ─────────────────────────────────────────────────

  undo: () => {
    set(state => {
      if (state._past.length === 0) return state;
      const prev = state._past[state._past.length - 1];
      return {
        _past: state._past.slice(0, -1),
        _future: [{ nodes: state.nodes, edges: state.edges }, ...state._future.slice(0, MAX_HISTORY)],
        nodes: prev.nodes,
        edges: prev.edges,
        selectedNodeId: null,
        validationErrors: validateFlow(prev.nodes, prev.edges),
      };
    });
  },

  redo: () => {
    set(state => {
      if (state._future.length === 0) return state;
      const next = state._future[0];
      return {
        _past: [...state._past, { nodes: state.nodes, edges: state.edges }],
        _future: state._future.slice(1),
        nodes: next.nodes,
        edges: next.edges,
        selectedNodeId: null,
        validationErrors: validateFlow(next.nodes, next.edges),
      };
    });
  },

  // ─── Node actions ────────────────────────────────────────────────

  addNode: (position) => {
    const id = nanoid();
    const count = get().nodes.length;
    const newNode: FlowNode = {
      id,
      type: 'custom',
      position: position ?? { x: 250 + (count % 4) * 60, y: 120 + count * 90 },
      data: {
        nodeId: `node_${count + 1}`,
        name: `Node ${count + 1}`,
        description: '',
        isStart: count === 0,
      },
    };
    set(state => {
      const hist = snapshot(state);
      const nodes = [...state.nodes, newNode];
      return { ...hist, nodes, validationErrors: validateFlow(nodes, state.edges) };
    });
  },

  updateNodeData: (nodeId, data) => {
    set(state => {
      const hist = snapshot(state);
      const nodes = state.nodes.map(n =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n,
      );
      return { ...hist, nodes, validationErrors: validateFlow(nodes, state.edges) };
    });
  },

  deleteNode: (nodeId) => {
    set(state => {
      const hist = snapshot(state);
      const nodes = state.nodes.filter(n => n.id !== nodeId);
      const edges = state.edges.filter(e => e.source !== nodeId && e.target !== nodeId);
      const selectedNodeId = state.selectedNodeId === nodeId ? null : state.selectedNodeId;
      return { ...hist, nodes, edges, selectedNodeId, validationErrors: validateFlow(nodes, edges) };
    });
  },

  setStartNode: (nodeId) => {
    set(state => {
      const hist = snapshot(state);
      const nodes = state.nodes.map(n => ({
        ...n,
        data: { ...n.data, isStart: n.id === nodeId },
      }));
      return { ...hist, nodes, validationErrors: validateFlow(nodes, state.edges) };
    });
  },

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  // ─── Edge actions ────────────────────────────────────────────────

  addEdge: (source, target, condition = '') => {
    const edge: FlowEdge = {
      id: nanoid(),
      source,
      target,
      type: 'custom',
      data: { condition },
    };
    set(state => {
      const hist = snapshot(state);
      const edges = [...state.edges, edge];
      return { ...hist, edges, validationErrors: validateFlow(state.nodes, edges) };
    });
  },

  updateEdgeData: (edgeId, data) => {
    set(state => {
      const hist = snapshot(state);
      const edges = state.edges.map(e =>
        e.id === edgeId ? { ...e, data: { ...e.data, ...data } as FlowEdgeData } : e,
      );
      return { ...hist, edges, validationErrors: validateFlow(state.nodes, edges) };
    });
  },

  deleteEdge: (edgeId) => {
    set(state => {
      const hist = snapshot(state);
      const edges = state.edges.filter(e => e.id !== edgeId);
      return { ...hist, edges, validationErrors: validateFlow(state.nodes, edges) };
    });
  },

  // ─── React Flow callbacks ────────────────────────────────────────

  onNodesChange: (changes: NodeChange<FlowNode>[]) => {
    set(state => {
      const nodes = applyNodeChanges(changes, state.nodes);

      const removedIds = changes
        .filter(c => c.type === 'remove')
        .map(c => c.id);

      // snapshot only on removals — drags/selects shouldn't pollute history
      const hist = removedIds.length > 0 ? snapshot(state) : {};

      let edges = state.edges;
      if (removedIds.length > 0) {
        edges = edges.filter(e => !removedIds.includes(e.source) && !removedIds.includes(e.target));
      }

      let selectedNodeId = state.selectedNodeId;
      for (const c of changes) {
        if (c.type === 'select') {
          selectedNodeId = c.selected ? c.id : (selectedNodeId === c.id ? null : selectedNodeId);
        }
      }
      if (selectedNodeId && removedIds.includes(selectedNodeId)) {
        selectedNodeId = null;
      }

      return {
        ...hist,
        nodes,
        edges,
        selectedNodeId,
        validationErrors: removedIds.length > 0 ? validateFlow(nodes, edges) : state.validationErrors,
      };
    });
  },

  onEdgesChange: (changes: EdgeChange<FlowEdge>[]) => {
    set(state => {
      const removedIds = changes.filter(c => c.type === 'remove').map(c => c.id);
      const hist = removedIds.length > 0 ? snapshot(state) : {};
      const edges = applyEdgeChanges(changes, state.edges);
      return { ...hist, edges, validationErrors: validateFlow(state.nodes, edges) };
    });
  },

  onConnect: (connection: Connection) => {
    if (!connection.source || !connection.target) return;
    // guard: no self-loops
    if (connection.source === connection.target) return;
    // guard: no duplicate edges
    const dup = get().edges.some(
      e => e.source === connection.source && e.target === connection.target,
    );
    if (dup) return;

    get().addEdge(connection.source, connection.target);
  },

  // ─── Bulk operations ─────────────────────────────────────────────

  importJSON: (jsonStr) => {
    try {
      const json = JSON.parse(jsonStr);
      const { nodes, edges } = fromJSON(json);
      set(state => {
        const hist = snapshot(state);
        return { ...hist, nodes, edges, selectedNodeId: null, validationErrors: validateFlow(nodes, edges) };
      });
    } catch (e) {
      console.error('Failed to parse JSON:', e);
    }
  },

  exportJSON: () => {
    const { nodes, edges } = get();
    return JSON.stringify(toJSON(nodes, edges), null, 2);
  },

  applyAutoLayout: () => {
    set(state => {
      const hist = snapshot(state);
      const nodes = computeAutoLayout(state.nodes, state.edges);
      return { ...hist, nodes };
    });
  },

  reset: () => {
    set(state => {
      const hist = state.nodes.length > 0 ? snapshot(state) : {};
      return { ...hist, nodes: [], edges: [], selectedNodeId: null, validationErrors: [] };
    });
  },

  validate: () => {
    const { nodes, edges } = get();
    set({ validationErrors: validateFlow(nodes, edges) });
  },
}));

export default useFlowStore;
