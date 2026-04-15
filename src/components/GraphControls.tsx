type GraphControlsProps = {
  onAddNode: () => void;
  onDeleteNode: () => void;
  onRunDijkstra: () => void;
  onSelectEdgeAdd: () => void;
  onSelectEdgeDelete: () => void;
  actionNode1: number | null;
  actionNode2: number | null;
  selectionMode: "dijkstra" | "edge-add" | "edge-delete" | null;
  edgeFromNode: number | null;
  edgeWeightInput: number;
  setEdgeWeightInput: (value: number) => void;
};

export default function GraphControls({
  onAddNode,
  onDeleteNode,
  onRunDijkstra,
  onSelectEdgeAdd,
  onSelectEdgeDelete,
  actionNode1,
  actionNode2,
  selectionMode,
  edgeFromNode,
  edgeWeightInput,
  setEdgeWeightInput,
}: GraphControlsProps) {
  const isEdgeMode =
    selectionMode === "edge-add" ||
    selectionMode === "edge-delete";

  return (
    <div className="absolute left-3 top-3 z-20 flex max-w-[320px] flex-col gap-2 rounded-[10px] border border-black/10 bg-white/90 p-3 shadow-xl shadow-black/10 backdrop-blur">

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onAddNode}
          className="rounded-md border border-black/10 bg-white px-3 py-1.5 text-sm font-medium shadow-sm hover:bg-black/5"
        >
          Agregar vértice
        </button>
        <button
          type="button"
          onClick={onDeleteNode}
          disabled={actionNode1 === null || actionNode2 !== null}
          title={
            actionNode1 === null
              ? "Click a node to select ActionNode1"
              : actionNode2 !== null
                ? "Delete requires only ActionNode1 to be selected"
                : undefined
          }
          className="rounded-md border border-black/10 bg-white px-3 py-1.5 text-sm font-medium shadow-sm hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Eliminar vértice
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSelectEdgeAdd}
          aria-pressed={selectionMode === "edge-add"}
          className={[
            "rounded-md border px-3 py-1.5 text-sm font-medium shadow-sm",
            selectionMode === "edge-add"
              ? "border-indigo-400 bg-indigo-50 text-indigo-900"
              : "border-black/10 bg-white hover:bg-black/5",
          ].join(" ")}
        >
          Agregar/Editar arista
        </button>
        <button
          type="button"
          onClick={onSelectEdgeDelete}
          aria-pressed={selectionMode === "edge-delete"}
          className={[
            "rounded-md border px-3 py-1.5 text-sm font-medium shadow-sm",
            selectionMode === "edge-delete"
              ? "border-rose-400 bg-rose-50 text-rose-900"
              : "border-black/10 bg-white hover:bg-black/5",
          ].join(" ")}
        >
          Eliminar arista
        </button>
      </div>

      <div className="flex items-center gap-2">
        <div className="text-xs font-medium text-black/70">Peso</div>
        <input
          type="number"
          min={1}
          step={1}
          value={edgeWeightInput}
          onChange={(e) => setEdgeWeightInput(Number(e.target.value))}
          disabled={selectionMode !== "edge-add"}
          className="h-8 w-[120px] rounded-md border border-black/10 bg-white px-2 text-sm shadow-sm disabled:cursor-not-allowed disabled:bg-black/5"
        />
      </div>

      <button
          type="button"
          onClick={onRunDijkstra}
          aria-pressed={selectionMode === "dijkstra"}
          className={[
            "rounded-md border px-3 py-1.5 text-sm font-medium shadow-sm",
            selectionMode === "dijkstra"
              ? "border-black bg-black text-white"
              : "border-black/10 bg-black text-white hover:bg-black/90",
          ].join(" ")}
        >
          Ejecutar Dijkstra
        </button>

      <div className="text-xs text-black/70">
        {selectionMode ? (
          <div>
            {selectionMode === "dijkstra" ? (
              <>
                Selecciona dos vértices para <strong>ejecutar Dijkstra</strong>.
              </>
            ) : isEdgeMode ? (
              <>
                Selecciona dos vértices para {" "}
                <strong>
                  {selectionMode === "edge-add"
                    ? "agregar o editar una arista"
                    : "eliminar una arista"}
                </strong>
                {typeof edgeFromNode === "number" ? (
                  <>
                    {" "}
                    (first: <strong>{edgeFromNode}</strong>)
                  </>
                ) : null}
                .
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

