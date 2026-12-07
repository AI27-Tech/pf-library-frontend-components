import type { CSSProperties } from "react";
import { Skeleton } from "../Skeleton";
const FILL: CSSProperties = {
  position: "absolute",
  width: "auto",
  height: "auto",
  maxWidth: "none",
};
export function LoadingFill({
  inset = "-1px",
  radius = "var(--ui-control-radius, var(--ui-radius))",
}: {
  inset?: string;
  radius?: string;
}) {
  return <Skeleton variant="rect" data-fill="" style={{ ...FILL, inset, borderRadius: radius }} />;
}
