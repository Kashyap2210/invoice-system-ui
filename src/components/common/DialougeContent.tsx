import { DialogContent } from "@mui/material";
import type { DialogeGenericComponentProps } from "./interface/dialouge.generic.prop.interface";

export default function DialogeGenericComponent({
  children,
}: DialogeGenericComponentProps) {
  return (
    <DialogContent
      className="pt-8"
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(200px, 1fr))", // allow wider min width
        gap: 2,
        alignItems: "start",
        overflow: "visible", // prevent labels from being clipped
      }}
    >
      {children} {/* ✅ this renders your TextFields */}
    </DialogContent>
  );
}
