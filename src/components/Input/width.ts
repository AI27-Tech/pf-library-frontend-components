import type { CSSProperties } from "react";

/**
 * Ancho de un campo. `full` (por defecto) ocupa el 100 % del contenedor; `auto` mide su contenido;
 * `xs` a `xl` usan la escala `--ui-control-width-*`; cualquier otra cadena es una longitud CSS.
 */
export type ControlWidth = "full" | "auto" | "xs" | "sm" | "md" | "lg" | "xl" | (string & {});

const SCALE = new Set(["xs", "sm", "md", "lg", "xl"]);

/** Valor CSS de un `ControlWidth`. */
export function resolveWidth(width: ControlWidth): string {
  if (width === "full") return "100%";
  if (width === "auto") return "fit-content";
  if (SCALE.has(width)) return `var(--ui-control-width-${width})`;
  return width;
}

/**
 * Estilo en línea de `width`, `minWidth` y `maxWidth`. El ancho llega como `--ui-control-width`, que el
 * CSS limita con `max-width: 100%`.
 */
export function widthStyle(
  width: ControlWidth | undefined,
  minWidth: string | undefined,
  maxWidth: string | undefined,
  style?: CSSProperties,
): CSSProperties | undefined {
  if (width === undefined && minWidth === undefined && maxWidth === undefined) return style;
  return {
    ...(width !== undefined && { ["--ui-control-width" as string]: resolveWidth(width) }),
    ...(minWidth !== undefined && { minWidth }),
    ...(maxWidth !== undefined && { maxWidth }),
    ...style,
  };
}

/** Estilo de un contenedor (`DateInput`, `TimePicker`). */
export function wrapperWidthStyle(
  width: ControlWidth | undefined,
  minWidth: string | undefined,
  maxWidth: string | undefined,
): CSSProperties | undefined {
  if (width === undefined && minWidth === undefined && maxWidth === undefined) return undefined;
  return {
    ...(width !== undefined && { width: resolveWidth(width), minWidth: minWidth ?? 0 }),
    ...(width === undefined && minWidth !== undefined && { minWidth }),
    maxWidth: maxWidth ?? "100%",
  };
}
