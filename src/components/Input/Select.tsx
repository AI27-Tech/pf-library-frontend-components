import { ChevronDown } from "lucide-react";
import type { Ref } from "react";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import styles from "./Input.module.css";
import selectStyles from "./SelectCustom.module.css";
import { cx, mergeRefs, type InputSize } from "./utils";
import { Popover } from "../Popover/Popover";
import type { InputState } from "./Input";
import { SelectSearchable } from "./SelectSearchable";
import { useControlSize, useFormLoading } from "./formContext";
import { LoadingFill } from "./LoadingFill";
import { widthStyle, type ControlWidth } from "./width";

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface SelectProps {
  /** Size of the select. */
  size?: InputSize;
  /** Ancho del campo. */
  width?: ControlWidth;
  listLabel?: string;
  /** Ancho mínimo del campo. */
  minWidth?: string;
  /** Ancho máximo del campo. */
  maxWidth?: string;
  /** Marks the field as invalid (also sets aria-invalid). Equivale a `state="error"`. */
  invalid?: boolean;
  /** Estado de validación: error (rojo), warning (naranja), success (verde). */
  state?: InputState;
  /** Solo lectura: el valor se ve, pero no se puede abrir la lista para cambiarlo. */
  readOnly?: boolean;
  /** Identificador del control. `FormField` lo asocia a su etiqueta. */
  id?: string;
  /** Ids de textos de ayuda o error. `FormField` lo completa. */
  "aria-describedby"?: string;
  /** Options to render. */
  options?: SelectOption[];
  /** Placeholder shown as a disabled first option. */
  placeholder?: string;
  /** Currently selected value. */
  value?: string | number;
  /** Default value. */
  defaultValue?: string | number;
  /** Handler for value changes. */
  onChange?: (value: string | number) => void;
  /** Disabled state. */
  disabled?: boolean;
  /** Custom classname. */
  className?: string;
  /** Ref forwarded to the underlying div element. */
  selectRef?: Ref<HTMLDivElement>;
  /** Variante. "searchable" permite escribir para filtrar las opciones. Por defecto: "default". */
  variant?: SelectVariant;
  /** Placeholder del campo de búsqueda. Solo para la variante "searchable". Tiene prioridad sobre `placeholder`. Por defecto: "Buscar..." (o `placeholder` si se pasa). */
  searchPlaceholder?: string;
  /** Texto cuando ninguna opción coincide. Solo para la variante "searchable". Por defecto: "Sin resultados". */
  noResultsText?: string;
}

export type SelectVariant = "default" | "searchable";

/** Despacha a la variante indicada. La variante por defecto no cambia de DOM ni de comportamiento. */
export function Select(props: SelectProps) {
  if (props.variant === "searchable") {
    return <SelectSearchable {...props} />;
  }
  return <SelectDefault {...props} />;
}

function SelectDefault({
  size: sizeProp,
  width,
  minWidth,
  maxWidth,
  listLabel,
  invalid = false,
  state,
  readOnly = false,
  id,
  "aria-describedby": describedBy,
  options = [],
  placeholder,
  value: controlledValue,
  defaultValue,
  onChange,
  disabled,
  className,
  selectRef,
}: SelectProps) {
  const size = useControlSize(sizeProp);
  const loading = useFormLoading();
  const effectiveState = invalid ? "error" : state;
  const interactive = !disabled && !readOnly;
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<string | number | undefined>(
    defaultValue ?? (placeholder ? "" : undefined),
  );
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const setRoot = useMemo(() => mergeRefs(rootRef, selectRef), [selectRef]);
  const close = useCallback(() => setIsOpen(false), []);

  const isControlled = controlledValue !== undefined;
  const selectedValue = isControlled ? controlledValue : internalValue;
  const selectedOption = options.find((opt) => opt.value === selectedValue);
  const displayLabel = selectedOption?.label || placeholder || "Select...";

  const handleSelect = (optionValue: string | number) => {
    if (!isControlled) {
      setInternalValue(optionValue);
    }
    onChange?.(optionValue);
    setIsOpen(false);
  };

  if (loading) {
    return (
      <div
        className={selectStyles.selectCustom}
        data-size={size}
        data-loading=""
        style={widthStyle(width, minWidth, maxWidth)}
        aria-hidden="true"
      >
        <button type="button" tabIndex={-1} disabled className={cx(styles.field, styles[size], selectStyles.trigger)}>
          <span className={selectStyles.displayValue}>{displayLabel}</span>
          <span className={cx(styles.adornment, styles.selectArrow)}>
            <ChevronDown />
          </span>
        </button>
        <LoadingFill inset="0" />
      </div>
    );
  }
  return (
    <div
      ref={setRoot}
      className={selectStyles.selectCustom}
      data-size={size}
      style={widthStyle(width, minWidth, maxWidth)}
    >
      <button
        id={id}
        className={cx(
          styles.field,
          styles[size],
          effectiveState === "error" && styles.invalid,
          effectiveState === "warning" && styles.warning,
          effectiveState === "success" && styles.success,
          disabled && styles.disabled,
          readOnly && styles.readOnly,
          selectStyles.trigger,
          className,
        )}
        onClick={() => interactive && setIsOpen(!isOpen)}
        disabled={disabled}
        aria-invalid={effectiveState === "error" || undefined}
        aria-describedby={describedBy}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        type="button"
      >
        <span className={selectStyles.displayValue}>{displayLabel}</span>
        <span
          className={cx(styles.adornment, styles.selectArrow)}
          aria-hidden="true"
        >
          <ChevronDown />
        </span>
      </button>

      <Popover
        anchorRef={rootRef}
        open={isOpen && !disabled}
        onClose={close}
        matchAnchorWidth
        role="presentation"
        className={cx(selectStyles["ui-select-popover"], selectStyles[`ui-select-popover-${size}`])}
      >
          <div
            id={listId}
            role="listbox"
            aria-label={listLabel ?? placeholder ?? "Opciones"}
            className={selectStyles.listContainer}
          >
            {placeholder && (
              <div className={selectStyles.option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  className={selectStyles.optionButton}
                  disabled
                  onClick={() => {}}
                >
                  {placeholder}
                </button>
              </div>
            )}
            {options.map((option) => (
              <div
                key={option.value}
                className={cx(
                  selectStyles.option,
                  selectedValue === option.value &&
                    selectStyles.optionSelected,
                )}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={selectedValue === option.value}
                  className={selectStyles.optionButton}
                  disabled={option.disabled}
                  onClick={() => !option.disabled && handleSelect(option.value)}
                >
                  {option.label}
                </button>
              </div>
            ))}
          </div>
      </Popover>
    </div>
  );
}
