import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { Paperclip, Send } from "lucide-react";
import { Spinner } from "../Spinner";
import styles from "./MessagePanel.module.css";
import integrated from "./MessageIntegrated.module.css";
import { COMPOSER_LABELS, resolverLabels, type ComposerLabels } from "./labels";
import type { EnviarMensajeEntrada, EstadoConversacion } from "./types";
import { cx, generarClientMessageId } from "./utils";

export type MessageComposerVariant = "default" | "integrated";

export interface MessageComposerProps {
  /**
   * `default` (por defecto): la barra de siempre. `integrated`: una sola caja redondeada con borde
   * suave, el campo arriba y el botón de enviar abajo a la derecha.
   */
  variant?: MessageComposerVariant;
  /** Texto actual del borrador (controlado). */
  value: string;
  /** Llamado en cada cambio. */
  onChange: (value: string) => void;
  /**
   * Llamado al enviar (Enter o botón). Recibe el cuerpo recortado y un `clientMessageId` nuevo.
   * Para reintentar, el consumidor reenvía el mismo objeto.
   */
  onSend: (envio: EnviarMensajeEntrada) => void;
  /** Texto placeholder. */
  placeholder?: string;
  /** Deshabilitar entrada y envío. */
  disabled?: boolean;
  /** Hay un envío en curso: bloquea el campo y el botón para evitar doble envío. */
  sending?: boolean;
  /** Abrir el selector de archivos. El botón solo aparece si se pasa. */
  onAttach?: () => void;
  /** Longitud máxima del cuerpo. Desde el 80 % se muestra el contador. */
  maxLength?: number;
  /** Ref del campo de texto, por ejemplo para enfocarlo desde fuera. */
  composerRef?: RefObject<HTMLTextAreaElement | null>;
  /** Enfoca el campo al montar. */
  autoFocus?: boolean;
  /** Control de envío personalizado. Por defecto, un botón con icono de envío. */
  sendButton?: ReactNode;
  /** Estado de la conversación. Con `solo_lectura` o `cerrada` no se puede escribir ni enviar. */
  estadoConversacion?: EstadoConversacion;
  /** Texto que reemplaza al placeholder en solo lectura. Por defecto, `labels.readOnly`. */
  textoSoloLectura?: string;
  /** Textos del compositor en español. */
  labels?: Partial<ComposerLabels>;
}

export function MessageComposer({
  value,
  onChange,
  onSend,
  placeholder,
  disabled = false,
  sending = false,
  onAttach,
  maxLength,
  composerRef,
  autoFocus = false,
  sendButton,
  estadoConversacion = "abierta",
  textoSoloLectura,
  labels: labelsPersonalizadas,
  variant = "default",
}: MessageComposerProps) {
  const labels = resolverLabels(COMPOSER_LABELS, labelsPersonalizadas);
  const refInterna = useRef<HTMLTextAreaElement>(null);
  const ref = composerRef ?? refInterna;
  const wrapRef = useRef<HTMLDivElement>(null);

  // Con el teclado en pantalla, el compositor sube hasta el borde de la zona visible.
  // Solo actúa mientras el campo tiene el foco; sin `visualViewport` no hace nada.
  useEffect(() => {
    const vv = window.visualViewport;
    const wrap = wrapRef.current;
    const campo = ref.current;
    if (!vv || !wrap || !campo) return;

    // Desplazamiento aplicado en la última pasada. Se suma para obtener la posición sin desplazar.
    let aplicado = 0;
    const ajustar = () => {
      let teclado = 0;
      if (document.activeElement === campo) {
        // Si el panel ya cabe en la zona visible (móvil con teclado), la base coincide con el borde visible y no hay desplazamiento.
        const baseInferior = wrap.getBoundingClientRect().bottom + aplicado;
        teclado = Math.max(0, baseInferior - (vv.offsetTop + vv.height));
      }
      aplicado = Math.round(teclado);
      wrap.style.setProperty("--ui-composer-keyboard", `${aplicado}px`);
    };

    ajustar();
    vv.addEventListener("resize", ajustar);
    vv.addEventListener("scroll", ajustar);
    campo.addEventListener("focusin", ajustar);
    campo.addEventListener("focusout", ajustar);
    return () => {
      vv.removeEventListener("resize", ajustar);
      vv.removeEventListener("scroll", ajustar);
      campo.removeEventListener("focusin", ajustar);
      campo.removeEventListener("focusout", ajustar);
    };
  }, [ref]);

  const esIntegrado = variant === "integrated";
  const soloLectura = estadoConversacion === "solo_lectura" || estadoConversacion === "cerrada";
  const bloqueado = disabled || soloLectura;
  const inactivo = bloqueado || sending;
  const canSend = value.trim().length > 0 && !inactivo;

  useLayoutEffect(() => {
    const campo = ref.current;
    if (!esIntegrado || !campo) return;
    campo.style.height = "auto";
    campo.style.height = `${campo.scrollHeight}px`;
  }, [value, esIntegrado, ref]);

  let marcador = placeholder ?? labels.placeholder;
  if (soloLectura) marcador = textoSoloLectura ?? labels.readOnly;
  if (esIntegrado) {
    if (estadoConversacion === "cerrada") marcador = textoSoloLectura ?? labels.closed;
    else if (estadoConversacion === "solo_lectura") marcador = textoSoloLectura ?? labels.readOnly;
    else if (disabled) marcador = labels.unavailable;
  }

  const send = () => {
    if (!canSend) return;
    onSend({ clientMessageId: generarClientMessageId(), cuerpo: value.trim() });
    // Reiniciar altura después de limpiar.
    requestAnimationFrame(() => {
      if (ref.current) ref.current.style.height = "auto";
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Durante la composición de IME (acentos, japonés, etc.) Enter confirma el texto, no envía.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const autoGrow = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  const mostrarContador = maxLength !== undefined && value.length >= maxLength * 0.8;

  if (esIntegrado) {
    return (
      <div ref={wrapRef} className={cx(integrated["ui-msg-composer"], bloqueado && integrated["ui-msg-composer-disabled"])}>
        <textarea
          ref={ref}
          className={integrated["ui-msg-field"]}
          value={value}
          rows={1}
          maxLength={maxLength}
          autoFocus={autoFocus}
          placeholder={marcador}
          disabled={bloqueado}
          aria-label={labels.message}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className={integrated["ui-msg-actions"]}>
          {onAttach && (
            <button
              type="button"
              className={cx(integrated["ui-msg-action-btn"], integrated["ui-msg-attach"])}
              onClick={onAttach}
              disabled={inactivo}
              aria-label={labels.attach}
            >
              <Paperclip aria-hidden="true" />
            </button>
          )}
          {mostrarContador && (
            <span className={integrated["ui-msg-counter"]} aria-live="polite">
              {value.length} / {maxLength}
            </span>
          )}
          {sendButton ?? (
            <button
              type="button"
              className={integrated["ui-msg-action-btn"]}
              onClick={send}
              disabled={!canSend}
              aria-label={labels.send}
            >
              {sending ? <Spinner size="sm" label={labels.send} /> : <Send aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={styles.composerWrap}>
      <div className={styles.composer}>
        {onAttach && (
          <button
            type="button"
            className={styles.attachBtn}
            onClick={onAttach}
            disabled={inactivo}
            aria-label={labels.attach}
          >
            <Paperclip />
          </button>
        )}
        <textarea
          ref={ref}
          className={styles.composerInput}
          value={value}
          rows={1}
          maxLength={maxLength}
          autoFocus={autoFocus}
          placeholder={soloLectura ? (textoSoloLectura ?? labels.readOnly) : (placeholder ?? labels.placeholder)}
          disabled={inactivo}
          aria-label={labels.message}
          onChange={(e) => {
            onChange(e.target.value);
            autoGrow(e.target);
          }}
          onKeyDown={handleKeyDown}
        />
        {sendButton ?? (
          <button
            type="button"
            className={styles.sendBtn}
            onClick={send}
            disabled={!canSend}
            aria-label={labels.send}
          >
            {sending ? <Spinner size="sm" label={labels.send} /> : <Send />}
          </button>
        )}
      </div>
      {mostrarContador && (
        <span className={styles.counter} aria-live="polite">
          {value.length} / {maxLength}
        </span>
      )}
    </div>
  );
}
