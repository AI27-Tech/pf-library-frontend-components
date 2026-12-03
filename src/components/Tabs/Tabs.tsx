import {
  Children,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../../utils/cx";
import { Skeleton } from "../Skeleton";
import styles from "./Tabs.module.css";

/** Aspecto de las pestañas. */
export type TabsVariant = "default" | "line";
/** Estilo del foco por teclado. */
export type TabsFocusStyle = "inset" | "outline";
export type TabsActivationMode = "automatic" | "manual";

interface TabsContextValue {
  /** Valor de la pestaña activa. */
  active: string;
  /** Activa una pestaña por su valor. */
  select: (value: string) => void;
  /** Prefijo para derivar los `id` de pestañas y paneles. */
  baseId: string;
  variant: TabsVariant;
  focusStyle: TabsFocusStyle;
  activationMode: TabsActivationMode;
  /** Hay un solo panel para todas las pestañas. */
  sharedPanel: boolean;
  /** Se muestran esqueletos en lugar de las pestañas. */
  loading: boolean;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error(`${component} debe usarse dentro de <Tabs>.`);
  }
  return context;
}

function tabId(baseId: string, value: string) {
  return `${baseId}-tab-${value}`;
}

function panelId(baseId: string, value: string) {
  return `${baseId}-panel-${value}`;
}

/** Anchos de las pastillas del esqueleto. */
const SKELETON_WIDTHS = ["4.75rem", "5.625rem", "5.625rem", "5.625rem", "5.625rem"];
/** Pastillas que se muestran. */
const SKELETON_DEFAULT_COUNT = 5;

function sharedPanelId(baseId: string) {
  return `${baseId}-panel`;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Valor de la pestaña activa (modo controlado). */
  value?: string;
  /** Valor inicial sin control externo (modo no controlado). */
  defaultValue?: string;
  /** Se llama al activar una pestaña. */
  onChange?: (value: string) => void;
  /** Aspecto. `default` es el de siempre. */
  variant?: TabsVariant;
  /** Estilo del foco por teclado. */
  focusStyle?: TabsFocusStyle;
  /**
   * `automatic` (por defecto): las flechas mueven el foco y activan la pestaña.
   * `manual`: las flechas solo mueven el foco; Enter o Espacio activan.
   */
  activationMode?: TabsActivationMode;
  /**
   * Un solo panel para todas las pestañas, siempre montado. Úsalo con un `TabPanel` sin `value`
   * (por ejemplo, cuando las pestañas filtran una misma tabla). Las pestañas lo referencian en `aria-controls`.
   */
  sharedPanel?: boolean;
  loading?: boolean;
  children?: ReactNode;
}

/**
 * Contenedor de pestañas. Úsalo con `TabList`, `Tab` y `TabPanel`.
 * Controlado con `value` y `onChange`, o no controlado con `defaultValue`.
 */
export function Tabs({
  value,
  defaultValue = "",
  onChange,
  variant = "default",
  focusStyle = "inset",
  activationMode = "automatic",
  sharedPanel = false,
  loading = false,
  className,
  children,
  ...props
}: TabsProps) {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const isControlled = value !== undefined;
  const active = isControlled ? value : internalValue;

  function select(next: string) {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  }

  return (
    <TabsContext.Provider
      value={{ active, select, baseId, variant, focusStyle, activationMode, sharedPanel, loading }}
    >
      <div
        className={cx(styles.tabs, className)}
        data-variant={variant}
        data-focus={focusStyle}
        aria-busy={loading || undefined}
        {...props}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export interface TabListProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Contenido a la derecha de la lista, dentro de la misma barra con línea inferior (por ejemplo, un
   * campo de búsqueda).
   */
  trailing?: ReactNode;
  children?: ReactNode;
}

/**
 * Fila de pestañas. Navegación con teclado: flechas izquierda y derecha (con vuelta),
 * `Home` y `End`. Las pestañas deshabilitadas se omiten.
 */
export function TabList({ className, children, trailing, onKeyDown, ...props }: TabListProps) {
  const { variant, focusStyle, activationMode, loading } = useTabsContext("TabList");
  const listRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const tabs = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? [],
    );
    if (tabs.length === 0) return;

    const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
    const base = current === -1 ? 0 : current;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (base + 1) % tabs.length;
        break;
      case "ArrowLeft":
        next = (base - 1 + tabs.length) % tabs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    tabs[next].focus();
    // Activación automática: el clic activa la pestaña y el foco ya está en ella.
    if (activationMode === "automatic") tabs[next].click();
  }

  const list = loading ? (
    <div role="status" aria-busy="true" className={styles["ui-tabs-skeleton"]}>
      <span className="ui-sr-only">Cargando</span>
      {Array.from({ length: Children.toArray(children).length || SKELETON_DEFAULT_COUNT }, (_, i) => (
        <Skeleton
          key={i}
          variant="rect"
          width={SKELETON_WIDTHS[i % SKELETON_WIDTHS.length]}
          className={styles["ui-tabs-skeleton-item"]}
        />
      ))}
    </div>
  ) : (
    <div
      ref={listRef}
      role="tablist"
      aria-orientation="horizontal"
      className={cx(styles.tabList, className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {children}
    </div>
  );

  const hasBar = loading || trailing != null || variant === "line" || focusStyle === "outline";
  if (!hasBar) return list;

  return (
    <div className={styles["ui-tabs-bar"]}>
      {list}
      {trailing != null && <div className={styles["ui-tabs-trailing"]}>{trailing}</div>}
    </div>
  );
}

export interface TabProps extends Omit<HTMLAttributes<HTMLButtonElement>, "value"> {
  /** Identificador de la pestaña. Debe coincidir con el `value` de su `TabPanel`. */
  value: string;
  /** Icono antes de la etiqueta. */
  icon?: ReactNode;
  /** Insignia en píldora después de la etiqueta. */
  badge?: ReactNode;
  count?: ReactNode;
  /** Deshabilita la pestaña. No recibe foco ni se activa. */
  disabled?: boolean;
  children?: ReactNode;
}

/** Botón de una pestaña. Solo la activa queda en el orden de tabulación (roving tabindex). */
export function Tab({
  value,
  icon,
  badge,
  count,
  disabled = false,
  className,
  children,
  ...props
}: TabProps) {
  const { active, select, baseId, sharedPanel } = useTabsContext("Tab");
  const isActive = active === value;
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Mantiene visible la pestaña activa dentro de la fila que se desplaza. Se desplaza la lista a mano
  // y no con `scrollIntoView`: Chromium toma esa llamada como punto de partida de la navegación por
  // teclado, y el primer Tab se saltaba la lista y caía en el panel.
  useEffect(() => {
    const tab = buttonRef.current;
    const list = tab?.parentElement;
    if (!isActive || !tab || !list) return;
    const listBox = list.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();
    if (tabBox.left < listBox.left) list.scrollLeft -= listBox.left - tabBox.left;
    else if (tabBox.right > listBox.right) list.scrollLeft += tabBox.right - listBox.right;
  }, [isActive]);

  return (
    <button
      ref={buttonRef}
      type="button"
      role="tab"
      id={tabId(baseId, value)}
      aria-selected={isActive}
      aria-controls={sharedPanel ? sharedPanelId(baseId) : panelId(baseId, value)}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      className={cx(styles.tab, isActive && styles.active, className)}
      onClick={() => select(value)}
      {...props}
    >
      {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
      <span className={styles.label}>{children}</span>
      {count != null && (
        <>
          {" "}
          <span className={styles["ui-tab-count"]}>{count}</span>
        </>
      )}
      {badge != null && <span className={styles.badge}>{badge}</span>}
    </button>
  );
}

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Debe coincidir con el `value` de la `Tab` que controla este panel.
   * Sin `value` es el panel único de `Tabs sharedPanel`: siempre montado, con `aria-labelledby` de la pestaña activa.
   */
  value?: string;
  children?: ReactNode;
}

/** Panel de contenido. Solo monta su contenido cuando su pestaña está activa (salvo el panel compartido). */
export function TabPanel({ value, className, children, ...props }: TabPanelProps) {
  const { active, baseId } = useTabsContext("TabPanel");

  if (value === undefined) {
    return (
      <div
        role="tabpanel"
        id={sharedPanelId(baseId)}
        aria-labelledby={active ? tabId(baseId, active) : undefined}
        tabIndex={0}
        className={cx(styles.panel, className)}
        {...props}
      >
        {children}
      </div>
    );
  }

  const isActive = active === value;
  return (
    <div
      role="tabpanel"
      id={panelId(baseId, value)}
      aria-labelledby={tabId(baseId, value)}
      tabIndex={0}
      hidden={!isActive}
      className={cx(styles.panel, className)}
      {...props}
    >
      {isActive ? children : null}
    </div>
  );
}
