import {
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type FormHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Form.module.css";
import { cx, type InputSize } from "../Input/utils";
import { FormContext, useFormLoading } from "../Input/formContext";
import { loadingText, type LoadingLabels } from "../Skeleton/loadingLabels";

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  size?: InputSize;
  responsive?: "viewport" | "container";
  loading?: boolean;
  labels?: Partial<LoadingLabels>;
  children: ReactNode;
}

/**
 * Envolvedor de diseño para formularios. Agnóstico respecto a la gestión del estado — funciona con
 * inputs controlados, React Hook Form, o formularios sin control simples.
 */
export function Form({
  size,
  responsive = "viewport",
  loading = false,
  labels,
  className,
  onSubmit,
  children,
  ...props
}: FormProps) {
  const context = useMemo(() => ({ size, captionLabels: size === "lg", loading }), [size, loading]);
  return (
    <FormContext.Provider value={context}>
      <form
        className={cx(styles.form, className)}
        data-size={size === "lg" ? size : undefined}
        data-responsive={responsive === "container" ? responsive : undefined}
        aria-busy={loading || undefined}
        onSubmit={loading ? (event) => event.preventDefault() : onSubmit}
        {...props}
      >
        {loading && (
          <span role="status" className="ui-sr-only">
            {loadingText(labels)}
          </span>
        )}
        {children}
      </form>
    </FormContext.Provider>
  );
}

export interface FormSectionProps
  extends Omit<HTMLAttributes<HTMLFieldSetElement>, "title"> {
  /** Título de la sección, renderizado como una leyenda. */
  title?: ReactNode;
  /** Descripción opcional debajo del título. */
  description?: ReactNode;
  /** Permite plegar y desplegar el contenido desde el título. Por defecto: false. */
  collapsible?: boolean;
  /** Estado inicial cuando `collapsible` está activo y no se controla con `open`. Por defecto: true. */
  defaultOpen?: boolean;
  /** Estado abierto controlado. Activa el modo controlado. */
  open?: boolean;
  /** Se llama al plegar o desplegar la sección. */
  onOpenChange?: (open: boolean) => void;
}


/** Agrupa campos relacionados con un título y descripción opcionales. */
export function FormSection({
  title,
  description,
  collapsible = false,
  defaultOpen = true,
  open,
  onOpenChange,
  className,
  children,
  ...props
}: FormSectionProps) {
  const contentId = `${useId()}-contenido`;
  const loading = useFormLoading();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;

  function toggle() {
    const next = !isOpen;
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  }

  return (
    <fieldset className={cx(styles.section, className)} {...props}>
      {title && (
        <legend className={styles.legend}>
          {collapsible ? (
            <button
              type="button"
              className={styles.trigger}
              aria-expanded={isOpen}
              aria-controls={contentId}
              disabled={loading}
              onClick={toggle}
            >
              {title}
              <ChevronDown className={cx(styles.chevron, isOpen && styles.chevronOpen)} />
            </button>
          ) : (
            title
          )}
        </legend>
      )}
      {description && <p className={styles.sectionDescription}>{description}</p>}
      {collapsible ? (
        <div id={contentId} hidden={!isOpen} className={styles.content}>
          {children}
        </div>
      ) : (
        children
      )}
    </fieldset>
  );
}

export interface FormRowProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Columnas en pantallas amplias. Por defecto: 2.
   */
  columns?: number | string;
  /** Alineación vertical de campos de distinta altura. */
  align?: "stretch" | "start" | "center" | "end";
}

/** Distribuye múltiples campos lado a lado, apilándose en pantallas pequeñas. */
export function FormRow({
  columns = 2,
  align,
  className,
  children,
  style,
  ...props
}: FormRowProps) {
  const rowStyle: CSSProperties = {
    ...(typeof columns === "number"
      ? { ["--form-row-cols" as string]: columns }
      : { ["--form-row-template" as string]: columns }),
    ...(align !== undefined && { ["--form-row-align" as string]: align }),
    ...style,
  };
  return (
    <div className={cx(styles.row, className)} style={rowStyle} {...props}>
      {children}
    </div>
  );
}

export interface FormActionsProps extends HTMLAttributes<HTMLDivElement> {
  /** Alineación horizontal de las acciones. Por defecto: "end". */
  align?: "start" | "end" | "between" | "center";
  /** Fija la barra al fondo del área visible mientras se desplaza el formulario. Por defecto: false. */
  sticky?: boolean;
}

/** Barra de acciones para botones de envío / cancelación. */
export function FormActions({
  align = "end",
  sticky = false,
  className,
  children,
  ...props
}: FormActionsProps) {
  const loading = useFormLoading();
  const classes = cx(
    styles.actions,
    loading && styles["ui-form-actions-loading"],
    styles[`align-${align}`],
    sticky && styles.sticky,
    className,
  );
  if (loading) {
    return (
      <fieldset disabled className={classes} {...(props as HTMLAttributes<HTMLFieldSetElement>)}>
        {children}
      </fieldset>
    );
  }
  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
