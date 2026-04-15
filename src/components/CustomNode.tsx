import { Handle, Position } from "@xyflow/react";
import type { CSSProperties } from "react";

const handleStyle: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "50%",
  width: 1,
  height: 1,
  transform: "translate(-50%, -50%)",
  opacity: 0,
  border: "none",
  background: "transparent",
};

type CustomNodeData = {
  label: string;
  variant?: "default" | "selected" | "start" | "end";
};

export default function CustomNode({ data }: { data: CustomNodeData }) {
  const variant = data.variant ?? "default";
  const nodeClassName =
    variant === "start"
      ? "border-sky-500 bg-sky-50"
      : variant === "end"
        ? "border-emerald-500 bg-emerald-50"
        : variant === "selected"
          ? "border-amber-500 bg-amber-50"
          : "border-zinc-600 bg-white";

  return (
    <div
      className={[
        "relative min-w-[50px] rounded-[10px] border-2 px-4 py-3 text-center font-medium",
        nodeClassName,
      ].join(" ")}
    >
      {data.label}

      <Handle type="target" position={Position.Top} style={handleStyle} />
      <Handle type="source" position={Position.Top} style={handleStyle} />
    </div>
  );
}
