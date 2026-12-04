import { Eye, EyeOff, X } from "lucide-react";
import { useRef, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import styles from "./Input.module.css";
import { INPUT_MODE_BY_FORMAT, sanitizeInput, type InputFormat } from "./inputFormat";
import { cx, type InputSize } from "./utils";
import { useControlSize, useFormLoading } from "./formContext";
import { LoadingFill } from "./LoadingFill";
import { widthStyle, type ControlWidth } from "./width";

export type InputState = "error" | "warning" | "success" | undefined;

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Tamaño de la entrada. */
  size?: InputSize;
  /** Ancho del campo. */
  width?: ControlWidth;
  /** Ancho mínimo del campo. */
  minWidth?: string;
  /** Ancho máximo del campo. */
  maxWidth?: string;
  /** Estado de validación del campo: error (rojo), warning (naranja), success (verde). */
  state?: InputState;
  /** Marca el campo como inválido (también establece aria-invalid). Deprecated: usar `state="error"` en su lugar. */
  invalid?: boolean;
  /** Contenido renderizado antes del texto (icono, prefijo). */
  startAdornment?: ReactNode;
  /** Contenido renderizado después del texto (icono, sufijo, acción). */
  endAdornment?: ReactNode;
  /** Ref reenviado al elemento de entrada subyacente. */
  inputRef?: Ref<HTMLInputElement>;
  /** Muestra un botón para borrar el valor. No aparece en campos deshabilitados ni de solo lectura. */
  clearable?: boolean;
  /** Se llama al pulsar el botón de borrar, después de vaciar el campo. */
  onClear?: () => void;
  /** En `type="password"`, muestra un botón para ver u ocultar el texto. */
  passwordToggle?: boolean;
  /**
   * Qué caracteres acepta el campo. Lo demás se descarta al escribir, pegar o soltar texto.
   * También fija `inputMode` (teclado móvil) si no se pasa uno. Por defecto: `"text"`.
   */
  format?: InputFormat;
}

/** Asigna un valor a un ref de objeto o de función. */
function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    (ref as { current: T | null }).current = value;
  }
}

export function Input({
  size: sizeProp,
  width,
  minWidth,
  maxWidth,
  state,
  invalid = false,
  startAdornment,
  endAdornment,
  disabled,
  readOnly,
  clearable = false,
  onClear,
  passwordToggle = false,
  format = "text",
  type,
  value,
  defaultValue,
  onChange,
  className,
  inputRef,
  ...props
}: InputProps) {
  const size = useControlSize(sizeProp);
  const loading = useFormLoading();
  const innerRef = useRef<HTMLInputElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  // Valor sin control, para decidir si mostrar el botón de borrar.
  const [uncontrolledValue, setUncontrolledValue] = useState(String(defaultValue ?? ""));

  // Mapear `invalid` prop a `state` para retrocompatibilidad
  const effectiveState = invalid ? "error" : state;
  // La clase de error se llama `invalid` en el CSS; `error` es el nombre del estado.
  const stateClass =
    effectiveState === "error"
      ? styles.invalid
      : effectiveState === "warning"
        ? styles.warning
        : effectiveState === "success"
          ? styles.success
          : undefined;

  const currentValue = value !== undefined ? String(value) : uncontrolledValue;
  const interactive = !disabled && !readOnly;
  const showClear = clearable && interactive && currentValue !== "";
  const isPassword = type === "password";
  const showToggle = passwordToggle && isPassword && interactive;

  /** Vacía el campo como si el usuario lo hubiera borrado, para que `onChange` reciba `""`. */
  function clear() {
    const element = innerRef.current;
    if (element) {
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setValue?.call(element, "");
      element.dispatchEvent(new Event("input", { bubbles: true }));
      element.focus();
    }
    onClear?.();
  }

  if (loading) {
    return (
      <div
        className={cx(styles.field, styles[size], styles.loading, className)}
        data-size={size}
        data-loading=""
        style={widthStyle(width, minWidth, maxWidth)}
        aria-hidden="true"
      >
        {startAdornment && <span className={styles.adornment}>{startAdornment}</span>}
        <input className={styles.control} tabIndex={-1} disabled />
        {endAdornment && <span className={styles.adornment}>{endAdornment}</span>}
        <LoadingFill />
      </div>
    );
  }
  return (
    <div
      className={cx(
        styles.field,
        styles[size],
        stateClass,
        disabled && styles.disabled,
        readOnly && styles.readOnly,
        className,
      )}
      data-size={size}
      data-state={effectiveState}
      style={widthStyle(width, minWidth, maxWidth)}
    >
      {startAdornment && (
        <span className={styles.adornment} aria-hidden="true">
          {startAdornment}
        </span>
      )}
      <input
        ref={(element) => {
          innerRef.current = element;
          assignRef(inputRef, element);
        }}
        className={styles.control}
        type={isPassword && showToggle && revealed ? "text" : type}
        disabled={disabled}
        readOnly={readOnly}
        value={value}
        defaultValue={defaultValue}
        inputMode={INPUT_MODE_BY_FORMAT[format]}
        onChange={(event) => {
          const element = event.target;
          const clean = sanitizeInput(format, element.value);
          if (clean !== element.value) {
            // Conserva el cursor: cuenta solo los caracteres aceptados antes de él.
            const caret = element.selectionStart ?? element.value.length;
            const kept = sanitizeInput(format, element.value.slice(0, caret)).length;
            element.value = clean;
            element.setSelectionRange?.(kept, kept);
          }
          setUncontrolledValue(clean);
          onChange?.(event);
        }}
        aria-invalid={effectiveState === "error" || undefined}
        {...props}
      />
      {endAdornment && (
        <span className={styles.adornment}>{endAdornment}</span>
      )}
      {(showClear || showToggle) && (
        <span className={styles.actions}>
          {showClear && (
            <button
              type="button"
              className={styles.actionButton}
              aria-label="Borrar"
              onClick={clear}
            >
              <X />
            </button>
          )}
          {showToggle && (
            <button
              type="button"
              className={styles.actionButton}
              aria-label={revealed ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={revealed}
              onClick={() => setRevealed((current) => !current)}
            >
              {revealed ? <EyeOff /> : <Eye />}
            </button>
          )}
        </span>
      )}
    </div>
  );
}
