import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Alert } from "../Alert";
import { Button } from "../Button";
import { Modal, type ModalSize } from "../Modal";
import { cx } from "../../utils/cx";
import styles from "./ConfirmDialog.module.css";

export type ConfirmDialogVariant = "normal" | "danger";

/** Texto del error cuando `onConfirm` se rechaza y no se da `errorMessage`. */
const DEFAULT_ERROR_MESSAGE = "No se pudo completar la acción. Intenta de nuevo.";

export interface ConfirmDialogProps {
  /** Controla la visibilidad. */
  open: boolean;
  /**
   * Llamado cuando la persona cancela o cierra (Cancelar, ×, Escape, clic en el overlay)
   * y también después de que `onConfirm` termina con éxito. No se llama durante el envío.
   */
  onClose: () => void;
  /**
   * Acción confirmada. Puede devolver una promesa: mientras está pendiente el diálogo no se
   * cierra y bloquea los botones. Si se resuelve (o es síncrona y no lanza) se llama a `onClose`.
   * Si se rechaza, el diálogo sigue abierto, muestra el error y permite reintentar.
   */
  onConfirm: () => void | Promise<void>;
  /** Título del diálogo. */
  title: ReactNode;
  /** Mensaje que explica qué se va a confirmar. */
  message: ReactNode;
  /** Texto del botón de confirmar. Por defecto: "Confirmar". */
  confirmLabel?: string;
  /** Texto del botón de cancelar. Por defecto: "Cancelar". */
  cancelLabel?: string;
  /**
   * `normal`: el foco inicial cae en la acción principal.
   * `danger`: el botón de confirmar usa la variante `danger` y el foco inicial cae en "Cancelar".
   * Por defecto: "normal".
   */
  variant?: ConfirmDialogVariant;
  /**
   * Texto que se muestra cuando `onConfirm` se rechaza. Nunca se muestra el mensaje del error
   * rechazado. Por defecto: "No se pudo completar la acción. Intenta de nuevo."
   */
  errorMessage?: string;
  /** Preset de ancho máximo de `Modal`. */
  size?: ModalSize;
  /** Clase adicional para el elemento de diálogo. */
  className?: string;
}

/**
 * Diálogo de confirmación de una acción, construido sobre `Modal`, `Button` y `Alert`.
 * Evita el doble envío y, si `onConfirm` falla, muestra el error dentro y permite reintentar.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "normal",
  errorMessage,
  size,
  className,
}: ConfirmDialogProps) {
  const danger = variant === "danger";
  const focusId = useId();
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  const inFlight = useRef(false);
  const generation = useRef(0);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setSending(false);
      setFailed(false);
    }
  }

  useEffect(() => {
    generation.current += 1;
    inFlight.current = false;
    return () => {
      generation.current += 1;
    };
  }, [open]);

  const focusButton = (role: "confirm" | "cancel") => {
    document
      .querySelector<HTMLElement>(`[data-ui-confirm-id="${focusId}"][data-ui-confirm-role="${role}"]`)
      ?.focus();
  };

  // Foco inicial. Este efecto corre después del de `Modal` (hijo), por lo que prevalece.
  useEffect(() => {
    if (open) focusButton(danger ? "cancel" : "confirm");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Tras un error los botones se habilitan de nuevo; el foco vuelve a "Confirmar" para reintentar.
  useEffect(() => {
    if (open && failed) focusButton("confirm");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed]);

  const handleClose = () => {
    if (inFlight.current) return;
    onClose();
  };

  const handleConfirm = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    const current = generation.current;
    setSending(true);
    setFailed(false);
    try {
      await onConfirm();
    } catch {
      if (current !== generation.current) return;
      inFlight.current = false;
      setSending(false);
      setFailed(true);
      return;
    }
    if (current !== generation.current) return;
    inFlight.current = false;
    setSending(false);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      size={size}
      className={cx(className)}
      closeOnEsc={!sending}
      closeOnOverlayClick={!sending}
      showCloseButton={!sending}
      footer={
        <>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={sending}
            data-ui-confirm-id={focusId}
            data-ui-confirm-role="cancel"
          >
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            onClick={() => void handleConfirm()}
            loading={sending}
            data-ui-confirm-id={focusId}
            data-ui-confirm-role="confirm"
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className={styles.message}>{message}</div>
      {failed && (
        <Alert variant="danger" className={styles.error}>
          {errorMessage ?? DEFAULT_ERROR_MESSAGE}
        </Alert>
      )}
    </Modal>
  );
}
