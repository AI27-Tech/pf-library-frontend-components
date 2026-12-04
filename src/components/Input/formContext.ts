import { createContext, useContext } from "react";
import type { InputSize } from "./utils";

/** Lo que `Form` comparte con los campos y controles de adentro. */
export interface FormContextValue {
  /** Tamaño por defecto de los controles de texto. Un `size` propio del control gana. */
  size?: InputSize;
  /** Etiquetas de campo en mayúsculas pequeñas (preajuste `size="lg"`). */
  captionLabels: boolean;
  /** El formulario está cargando. */
  loading?: boolean;
}

export const FormContext = createContext<FormContextValue>({ captionLabels: false });

export function useFormLoading(): boolean {
  return useContext(FormContext).loading === true;
}

/** Tamaño efectivo de un control. */
export function useControlSize(size: InputSize | undefined): InputSize {
  const { size: formSize } = useContext(FormContext);
  return size ?? formSize ?? "md";
}
