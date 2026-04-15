import GraphViewer from "./components/GraphViewer";
import { calculatePath } from "./model/Dijkstra";
import { useCallback, useMemo, useState } from "react";

function App() {
  const initialMatrix = useMemo(
    () => [
      [0, 2, 6, Infinity, Infinity, Infinity, Infinity],
      [2, 0, Infinity, 5, Infinity, Infinity, Infinity],
      [6, Infinity, 0, 8, Infinity, Infinity, Infinity],
      [Infinity, 5, 8, 0, 10, 15, Infinity],
      [Infinity, Infinity, Infinity, 10, 0, 6, 2],
      [Infinity, Infinity, Infinity, 15, 6, 0, 6],
      [Infinity, Infinity, Infinity, Infinity, 2, 6, 0],
    ],
    [],
  );

  const [matrix, setMatrix] = useState<number[][]>(initialMatrix);
  const [actionNode1, setActionNode1] = useState<number | null>(2);
  const [actionNode2, setActionNode2] = useState<number | null>(5);
  const [selectionMode, setSelectionMode] = useState<
    "dijkstra" | "edge-add" | "edge-delete" | null
  >(null);
  const [edgeFromNode, setEdgeFromNode] = useState<number | null>(null);
  const [activeEdge, setActiveEdge] = useState<{ from: number; to: number } | null>(
    null,
  );
  const [edgeWeightInput, setEdgeWeightInput] = useState<number>(1);
  const [coloredPath, setColoredPath] = useState<number[]>(() =>
    calculatePath(initialMatrix, 2, 5),
  );

  const normalizeIndexAfterDelete = (
    idx: number | null,
    deletedIdx: number,
  ) => {
    if (idx === null) return null;
    if (idx === deletedIdx) return null;
    if (idx > deletedIdx) return idx - 1;
    return idx;
  };

  const selectActionNode = useCallback(
    (idx: number, allowSecondNode: boolean) => {
      if (!allowSecondNode) {
        setActionNode1(idx);
        setActionNode2(null);
        return;
      }

      if (actionNode1 === null) {
        setActionNode1(idx);
        setActionNode2(null);
        return;
      }

      if (actionNode2 === null) {
        if (actionNode1 !== idx) {
          setActionNode2(idx);
        }
        return;
      }

      setActionNode1(idx);
      setActionNode2(null);
    },
    [actionNode1, actionNode2],
  );

  const onAddNode = useCallback(() => {
    setMatrix((prev) => {
      const n = prev.length;
      const next = prev.map((row) => [...row, Infinity]);
      next.push(Array.from({ length: n + 1 }, (_, j) => (j === n ? 0 : Infinity)));
      return next;
    });
    setColoredPath([]);
  }, []);

  const onDeleteNode = useCallback(() => {
    if (actionNode1 === null) return;
    const idx = actionNode1;

    setMatrix((prev) => {
      if (prev.length <= 1) return prev;
      if (idx < 0 || idx >= prev.length) return prev;
      return prev
        .filter((_, i) => i !== idx)
        .map((row) => row.filter((_, j) => j !== idx));
    });

    setActionNode1((n1) => normalizeIndexAfterDelete(n1, idx));
    setActionNode2((n2) => normalizeIndexAfterDelete(n2, idx));
    setActiveEdge((edge) => {
      if (!edge) return null;
      if (edge.from === idx || edge.to === idx) return null;
      const from = edge.from > idx ? edge.from - 1 : edge.from;
      const to = edge.to > idx ? edge.to - 1 : edge.to;
      return { from, to };
    });
    setSelectionMode(null);
    setColoredPath([]);
  }, [actionNode1]);

  const onRunDijkstra = useCallback(() => {
    setSelectionMode((m) => {
      const nextMode = m === "dijkstra" ? null : "dijkstra";
      if (nextMode !== null) {
        setActionNode1(null);
        setActionNode2(null);
      }
      return nextMode;
    });
    setEdgeFromNode(null);
  }, []);

  const onSelectEdgeAdd = useCallback(() => {
    setSelectionMode((m) => {
      const nextMode = m === "edge-add" ? null : "edge-add";
      if (nextMode !== null) {
        setActionNode1(null);
        setActionNode2(null);
      }
      return nextMode;
    });
    setEdgeFromNode(null);
  }, []);

  const onSelectEdgeDelete = useCallback(() => {
    setSelectionMode((m) => {
      const nextMode = m === "edge-delete" ? null : "edge-delete";
      if (nextMode !== null) {
        setActionNode1(null);
        setActionNode2(null);
      }
      return nextMode;
    });
    setEdgeFromNode(null);
  }, []);

  const sanitizeWeight = (value: number) => {
    if (!Number.isFinite(value)) return null;
    if (value <= 0) return null;
    return value;
  };

  const onEdgeWeightInputChange = useCallback(
    (value: number) => {
      setEdgeWeightInput(value);
      const weight = sanitizeWeight(value);
      if (!activeEdge || weight === null) return;

      setMatrix((prev) => {
        const { from, to } = activeEdge;
        if (from < 0 || to < 0 || from >= prev.length || to >= prev.length) {
          return prev;
        }
        const next = prev.map((row) => [...row]);
        next[from][to] = weight;
        next[to][from] = weight;
        return next;
      });
      setColoredPath([]);
    },
    [activeEdge],
  );

  const onNodeClick = useCallback(
    (nodeId: string) => {
      const idx = Number(nodeId);
      if (!Number.isFinite(idx)) return;
      const isTwoNodeAction =
        selectionMode === "dijkstra" ||
        selectionMode === "edge-add" ||
        selectionMode === "edge-delete";
      selectActionNode(idx, isTwoNodeAction);

      if (isTwoNodeAction) {
        if (edgeFromNode === null) {
          setEdgeFromNode(idx);
          return;
        }

        const from = edgeFromNode;
        const to = idx;
        setEdgeFromNode(null);

        if (from === to) return;

        if (selectionMode === "dijkstra") {
          setActionNode1(from);
          setActionNode2(to);

          const start = Math.min(from, to);
          const end = Math.max(from, to);

          setColoredPath(calculatePath(matrix, start, end));
          setSelectionMode(null);
          return;
        }

        if (selectionMode === "edge-delete") {
          setMatrix((prev) => {
            if (
              from < 0 ||
              to < 0 ||
              from >= prev.length ||
              to >= prev.length
            )
              return prev;
            const next = prev.map((row) => [...row]);
            next[from][to] = Infinity;
            next[to][from] = Infinity;
            return next;
          });
          setActiveEdge(null);
          setColoredPath([]);
          return;
        }

        const weight = sanitizeWeight(edgeWeightInput);
        if (weight === null) return;

        setMatrix((prev) => {
          if (
            from < 0 ||
            to < 0 ||
            from >= prev.length ||
            to >= prev.length
          )
            return prev;
          const next = prev.map((row) => [...row]);
          next[from][to] = weight;
          next[to][from] = weight;
          return next;
        });
        setActiveEdge({ from, to });
        setColoredPath([]);
      }
    },
    [edgeFromNode, edgeWeightInput, matrix, selectActionNode, selectionMode],
  );

  return (
    <>
      <GraphViewer
        matrix={matrix}
        coloredPath={coloredPath}
        actionNode1={actionNode1}
        actionNode2={actionNode2}
        selectionMode={selectionMode}
        edgeFromNode={edgeFromNode}
        edgeWeightInput={edgeWeightInput}
        setEdgeWeightInput={onEdgeWeightInputChange}
        onAddNode={onAddNode}
        onDeleteNode={onDeleteNode}
        onRunDijkstra={onRunDijkstra}
        onSelectEdgeAdd={onSelectEdgeAdd}
        onSelectEdgeDelete={onSelectEdgeDelete}
        onNodeClick={onNodeClick}
      />
    </>
  );
}

export default App;
