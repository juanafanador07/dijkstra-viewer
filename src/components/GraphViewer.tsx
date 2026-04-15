import {
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  Controls,
  ReactFlow,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import CustomNode from "./CustomNode";
import GraphControls from "./GraphControls";

type Params = {
  matrix: number[][];
  coloredPath: number[];
  actionNode1: number | null;
  actionNode2: number | null;
  selectionMode: "dijkstra" | "edge-add" | "edge-delete" | null;
  edgeFromNode: number | null;
  edgeWeightInput: number;
  setEdgeWeightInput: (value: number) => void;
  onAddNode: () => void;
  onDeleteNode: () => void;
  onRunDijkstra: () => void;
  onSelectEdgeAdd: () => void;
  onSelectEdgeDelete: () => void;
  onNodeClick: (nodeId: string) => void;
};

export default function GraphViewer({
  matrix,
  coloredPath,
  actionNode1,
  actionNode2,
  selectionMode,
  edgeFromNode,
  edgeWeightInput,
  setEdgeWeightInput,
  onAddNode,
  onDeleteNode,
  onRunDijkstra,
  onSelectEdgeAdd,
  onSelectEdgeDelete,
  onNodeClick,
}: Params) {
  const radius = 200;
  const centerX = 300;
  const centerY = 250;

  const computedNodes: Node[] = useMemo(() => {
    return matrix.map((_, i) => {
      const angle = (2 * Math.PI * i) / matrix.length;
      const isActionNode1 = typeof actionNode1 === "number" && actionNode1 === i;
      const isActionNode2 = typeof actionNode2 === "number" && actionNode2 === i;

      return {
        id: String(i),
        type: "custom",
        position: {
          x: centerX + radius * Math.cos(angle),
          y: centerY + radius * Math.sin(angle),
        },
        data: {
          label: String(i),
          variant: isActionNode1
            ? "start"
            : isActionNode2
              ? "end"
              : "default",
        },
      };
    });
  }, [actionNode1, actionNode2, centerX, centerY, matrix, radius]);

  const computedEdges: Edge[] = useMemo(() => {
    return matrix.flatMap((arr, i) =>
      arr
        .map((item, j) => {
          if (item === Infinity || i >= j) return null;

          const coloredIndex = coloredPath.findIndex((path) => path === i);
          const isColored =
            coloredIndex !== -1 && (coloredPath[coloredIndex - 1] === j|| coloredPath[coloredIndex + 1] === j);

          const edge: Edge = {
            id: `${i}-${j}`,
            source: String(i),
            target: String(j),
            label: String(item),
            type: "straight",
            style: isColored
              ? {
                  stroke: "red",
                  strokeWidth: 2,
                }
              : undefined,
          };
          return edge;
        })
        .filter((e): e is Edge => e !== null),
    );
  }, [coloredPath, matrix]);

  const [nodes, setNodes] = useState<Node[]>(computedNodes);
  const [edges, setEdges] = useState<Edge[]>(computedEdges);

  useEffect(() => {
    setNodes(computedNodes);
  }, [computedNodes]);

  useEffect(() => {
    setEdges(computedEdges);
  }, [computedEdges]);

  const onNodesChange = useCallback(
    (changes: NodeChange<Node>[]) =>
      setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    [],
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange<Edge>[]) =>
      setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    [],
  );

  const nodeTypes = {
    custom: CustomNode,
  };

  return (
    <div className="relative h-screen w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, node) => onNodeClick(String(node.id))}
        fitView
      >
        <GraphControls
          onAddNode={onAddNode}
          onDeleteNode={onDeleteNode}
          onRunDijkstra={onRunDijkstra}
          onSelectEdgeAdd={onSelectEdgeAdd}
          onSelectEdgeDelete={onSelectEdgeDelete}
          actionNode1={actionNode1}
          actionNode2={actionNode2}
          selectionMode={selectionMode}
          edgeFromNode={edgeFromNode}
          edgeWeightInput={edgeWeightInput}
          setEdgeWeightInput={setEdgeWeightInput}
        />
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
