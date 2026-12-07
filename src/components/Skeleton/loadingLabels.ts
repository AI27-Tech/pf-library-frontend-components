/** Texto accesible de un componente en `loading`. */
export interface LoadingLabels {
  loading: string;
}
export const LOADING_LABELS: LoadingLabels = { loading: "Cargando" };
export function loadingText(labels?: Partial<LoadingLabels>): string {
  return labels?.loading ?? LOADING_LABELS.loading;
}
