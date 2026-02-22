import { useCallback, useState } from 'react';
import { ReactFlow, Background, Controls, MiniMap, useReactFlow } from '@xyflow/react';
import type { Node } from '@xyflow/react';
import useFlowStore from '../../store/useFlowStore';
import { CustomNode } from './CustomNode';
import { CustomEdge } from './CustomEdge';
import { ContextMenu } from '../ui/ContextMenu';
import type { ContextMenuItem } from '../ui/ContextMenu';
import { Workflow } from 'lucide-react';

const nodeTypes = { custom: CustomNode };
const edgeTypes = { custom: CustomEdge };

interface MenuState {
  x: number;
  y: number;
  items: ContextMenuItem[];
}

export function FlowCanvas() {
  const nodes = useFlowStore(s => s.nodes);
  const edges = useFlowStore(s => s.edges);
  const onNodesChange = useFlowStore(s => s.onNodesChange);
  const onEdgesChange = useFlowStore(s => s.onEdgesChange);
  const onConnect = useFlowStore(s => s.onConnect);
  const addNode = useFlowStore(s => s.addNode);
  const deleteNode = useFlowStore(s => s.deleteNode);
  const setStartNode = useFlowStore(s => s.setStartNode);

  const { screenToFlowPosition } = useReactFlow();
  const [menu, setMenu] = useState<MenuState | null>(null);

  const closeMenu = useCallback(() => setMenu(null), []);

  const onPaneContextMenu = useCallback(
    (event: React.MouseEvent | MouseEvent) => {
      event.preventDefault();
      const flowPos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      setMenu({
        x: event.clientX,
        y: event.clientY,
        items: [
          { label: 'Add node here', onClick: () => addNode(flowPos) },
        ],
      });
    },
    [screenToFlowPosition, addNode],
  );

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setMenu({
        x: event.clientX,
        y: event.clientY,
        items: [
          { label: 'Set as start node', onClick: () => setStartNode(node.id) },
          { label: 'Delete node', danger: true, shortcut: 'Del', onClick: () => deleteNode(node.id) },
        ],
      });
    },
    [setStartNode, deleteNode],
  );

  // Empty state
  if (nodes.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-3 select-none">
        <Workflow size={48} strokeWidth={1.2} className="text-bolna-teal/30" />
        <div className="text-center">
          <p className="text-sm font-medium text-slate-400">No nodes yet</p>
          <p className="text-xs mt-1 text-slate-500">
            Click <span className="text-bolna-teal font-medium">Add Node</span> or right-click the canvas to begin
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneContextMenu={onPaneContextMenu}
        onNodeContextMenu={onNodeContextMenu}
        onPaneClick={closeMenu}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        deleteKeyCode={['Backspace', 'Delete']}
        fitView
        proOptions={{ hideAttribution: true }}
        style={{ background: '#000814' }}
      >
        <Background gap={24} size={1} color="#0d1a2f" />
        <Controls showInteractive={false} />
        <MiniMap
          nodeStrokeWidth={2}
          nodeColor={() => '#0d1a2f'}
          maskColor="rgba(0, 8, 20, 0.7)"
          pannable
          zoomable
        />
      </ReactFlow>
      {menu && <ContextMenu x={menu.x} y={menu.y} items={menu.items} onClose={closeMenu} />}
    </>
  );
}
