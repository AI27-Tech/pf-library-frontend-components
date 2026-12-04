import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ElementType,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useBreakpoint } from "../../utils/useBreakpoint";
import { useFocusTrap } from "../../utils/useFocusTrap";
import styles from "./Sidebar.module.css";

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export type SidebarVariant = "fixed" | "floating";
export type SidebarTypography = "compact" | "comfortable";
export type SidebarFocusStyle = "ring" | "outline";
export type SidebarTogglePosition = "top" | "bottom";

interface SidebarContextValue {
  variant: SidebarVariant;
  collapsed: boolean;
}

const SidebarContext = createContext<SidebarContextValue>({ variant: "fixed", collapsed: false });

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /** Área de encabezado / marca en la parte superior. */
  header?: ReactNode;
  /**
   * Contenido del encabezado cuando la barra está contraída (por ejemplo, un logo pequeño). Si se omite,
   * el encabezado queda vacío al contraer. En `floating` no se usa: `header` se desvanece al contraer.
   */
  headerCollapsed?: ReactNode;
  /**
   * Área de pie de página en la parte inferior. Solo se renderiza si se pasa. En `floating` son filas
   * (`SidebarItem`) ancladas al fondo de la tarjeta, sin línea.
   */
  footer?: ReactNode;
  /**
   * Si la barra lateral se contrae solo a iconos (controlado). Si no se pasa, en tablet la barra
   * va contraída por defecto (ver `autoCollapseOnTablet`) y el usuario la expande con su botón;
   * en escritorio, va expandida. En `floating`, tablet y móvil (menos de 64 rem) cuentan igual, y la
   * barra sigue al ancho al cruzar esos 64 rem.
   */
  collapsed?: boolean;
  /** Llamado cuando se hace clic en el botón de colapso integrado. Omitir para ocultarlo. */
  onToggleCollapse?: () => void;
  /**
   * En móvil, si el panel está abierto (controlado). Con `false`, el panel queda fuera de
   * pantalla. Usar junto con `SidebarTrigger` y `onMobileOpenChange`. Solo en `fixed`.
   */
  mobileOpen?: boolean;
  /** Se llama cuando el panel móvil pide abrirse o cerrarse (Escape, fondo, elegir un elemento). */
  onMobileOpenChange?: (open: boolean) => void;
  /** En tablet, contraer la barra cuando `collapsed` no se pasa. Por defecto: `true`. */
  autoCollapseOnTablet?: boolean;
  /** Aspecto de la barra. */
  variant?: SidebarVariant;
  /** Tipografía de las filas. */
  typography?: SidebarTypography;
  /** Estilo del foco por teclado. */
  focusStyle?: SidebarFocusStyle;
  /** Dónde va el botón de contraer. */
  togglePosition?: SidebarTogglePosition;
  /** Nombre accesible del botón cuando la barra está expandida. */
  collapseLabel?: string;
  /** Nombre accesible del botón cuando la barra está contraída. */
  expandLabel?: string;
  /** Contenido de navegación (elementos SidebarItem / SidebarGroup). */
  children?: ReactNode;
}

/**
 * Barra lateral de navegación.
 *
 * `fixed`: en móvil es un panel que se abre con `SidebarTrigger`, con fondo, trampa de foco y
 * cierre con Escape, con un toque en el fondo o al elegir un elemento.
 *
 * `floating`: tarjeta con margen dentro de una columna `sticky` (el contenedor padre debe ser un
 * flex en fila).
 */
export function Sidebar({
  header,
  headerCollapsed,
  footer,
  collapsed,
  onToggleCollapse,
  mobileOpen = false,
  onMobileOpenChange,
  autoCollapseOnTablet = true,
  variant = "fixed",
  typography = "compact",
  focusStyle = "ring",
  togglePosition,
  collapseLabel = "Contraer barra lateral",
  expandLabel = "Expandir barra lateral",
  onClick,
  className,
  children,
  ...props
}: SidebarProps) {
  const breakpoint = useBreakpoint();
  const isFloating = variant === "floating";
  const isDesktop = breakpoint === "desktop";
  // Cajón móvil.
  const isDrawer = !isFloating && breakpoint === "mobile";
  const panelOpen = isDrawer && mobileOpen;
  const overlay = isFloating && !isDesktop;
  // Sin `collapsed` controlado, la barra contraída es estado propio y el usuario la expande.
  const autoCollapsed =
    collapsed === undefined &&
    autoCollapseOnTablet &&
    (isFloating ? !isDesktop : breakpoint === "tablet");
  const [userExpanded, setUserExpanded] = useState(false);
  const [wasDesktop, setWasDesktop] = useState(isDesktop);
  if (wasDesktop !== isDesktop) {
    setWasDesktop(isDesktop);
    if (isFloating) setUserExpanded(false);
  }
  const isCollapsed = isDrawer ? false : collapsed ?? (autoCollapsed ? !userExpanded : false);
  const overlayOpen = overlay && !isCollapsed;
  const showToggle = !isDrawer && (onToggleCollapse !== undefined || autoCollapsed);
  const position = togglePosition ?? (isFloating ? "top" : "bottom");

  const handleToggle = useCallback(() => {
    if (autoCollapsed) setUserExpanded((value) => !value);
    onToggleCollapse?.();
  }, [autoCollapsed, onToggleCollapse]);

  const panelRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const listId = useId();

  const requestClose = useCallback(() => {
    if (overlayOpen) handleToggle();
    else onMobileOpenChange?.(false);
  }, [overlayOpen, handleToggle, onMobileOpenChange]);
  const dismissible = panelOpen || overlayOpen;

  // Al abrir se guarda el elemento con foco; al cerrar se devuelve el foco ahí.
  useEffect(() => {
    if (!dismissible) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    return () => returnFocusRef.current?.focus?.();
  }, [dismissible]);

  // Escape cierra el panel móvil o la tarjeta superpuesta.
  useEffect(() => {
    if (!dismissible) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") requestClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [dismissible, requestClose]);

  // Si el ancho pasa a tablet o escritorio con el panel abierto, se cierra.
  useEffect(() => {
    if (!isDrawer && mobileOpen) onMobileOpenChange?.(false);
  }, [isDrawer, mobileOpen, onMobileOpenChange]);

  useFocusTrap(panelRef, dismissible);

  function handleClick(event: ReactMouseEvent<HTMLElement>) {
    onClick?.(event);
    const target = event.target as HTMLElement;
    if (dismissible && target.closest?.("[data-sidebar-item]")) requestClose();
  }

  const toggleLabel = isCollapsed ? expandLabel : collapseLabel;
  const toggle = (
    <button
      type="button"
      className={styles.toggle}
      onClick={handleToggle}
      aria-label={toggleLabel}
      aria-expanded={!isCollapsed}
      aria-controls={listId}
      title={isFloating ? undefined : toggleLabel}
    >
      {isCollapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
    </button>
  );

  const stateAttributes = {
    "data-collapsed": isCollapsed || undefined,
    "data-typography": typography === "comfortable" ? typography : undefined,
    "data-focus": focusStyle === "outline" ? focusStyle : undefined,
  };

  if (isFloating) {
    return (
      <SidebarContext.Provider value={{ variant, collapsed: isCollapsed }}>
        <div className={styles["ui-sidebar-column"]} data-overlay={overlay || undefined}>
          {overlayOpen && (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              data-sidebar-scrim
              className={styles["ui-sidebar-scrim"]}
              onClick={requestClose}
            />
          )}
          <nav
            ref={panelRef}
            className={cx(styles["ui-sidebar-floating"], isCollapsed && styles.collapsed, className)}
            data-variant="floating"
            onClick={handleClick}
            {...stateAttributes}
            {...props}
          >
            {(header != null || (showToggle && position === "top")) && (
              <div className={styles["ui-sidebar-floating-header"]}>
                {header != null && <div className={styles["ui-sidebar-logo"]}>{header}</div>}
                {showToggle && position === "top" && toggle}
              </div>
            )}
            <ul id={listId} role="list" className={styles["ui-sidebar-list"]}>
              {children}
            </ul>
            {footer != null && (
              <ul role="list" className={styles["ui-sidebar-footer-list"]}>
                {footer}
              </ul>
            )}
            {showToggle && position === "bottom" && (
              <div className={styles["ui-sidebar-toggle-row"]}>{toggle}</div>
            )}
          </nav>
        </div>
      </SidebarContext.Provider>
    );
  }

  const toggleTop = showToggle && position === "top";
  return (
    <SidebarContext.Provider value={{ variant, collapsed: isCollapsed }}>
      {panelOpen && (
        <div
          data-sidebar-backdrop
          className={styles.backdrop}
          onClick={requestClose}
          aria-hidden="true"
        />
      )}
      <nav
        ref={panelRef}
        className={cx(
          styles.sidebar,
          isCollapsed && styles.collapsed,
          panelOpen && styles.open,
          className,
        )}
        data-mobile-open={panelOpen || undefined}
        onClick={handleClick}
        {...stateAttributes}
        {...props}
      >
        {(header || headerCollapsed || toggleTop) && (
          <div className={styles.header}>
            {/* Con el botón arriba y la barra contraída no hay lugar para el contenido: solo el botón, centrado. */}
            {!(toggleTop && isCollapsed) && (
              <div className={styles.headerContent}>{isCollapsed ? headerCollapsed : header}</div>
            )}
            {toggleTop && toggle}
          </div>
        )}
        <div id={listId} className={styles.nav}>
          {children}
        </div>
        {footer && <div className={styles.footer}>{footer}</div>}
        {showToggle && position === "bottom" && <div className={styles.toggleRow}>{toggle}</div>}
      </nav>
    </SidebarContext.Provider>
  );
}

export interface SidebarTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  /** Si el panel móvil está abierto. Se refleja en `aria-expanded`. */
  open?: boolean;
  /** Etiqueta accesible del botón. */
  label?: string;
}

/**
 * Botón de 44 px que abre el panel de `Sidebar` en móvil. Solo se ve en móvil; en tablet
 * y escritorio la barra está visible y no se necesita.
 */
export function SidebarTrigger({
  open = false,
  label = "Abrir menú de navegación",
  className,
  ...props
}: SidebarTriggerProps) {
  return (
    <button
      type="button"
      className={cx(styles.trigger, className)}
      aria-label={label}
      aria-expanded={open}
      {...props}
    >
      <Menu aria-hidden="true" />
    </button>
  );
}

export interface SidebarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Etiqueta del grupo mostrada arriba de los elementos. */
  label?: ReactNode;
}

export function SidebarGroup({
  label,
  className,
  children,
  ...props
}: SidebarGroupProps) {
  const { variant } = useContext(SidebarContext);
  const content = (
    <div className={className} {...props}>
      {label && <div className={styles.groupLabel}>{label}</div>}
      {variant === "floating" ? (
        <ul role="list" className={styles["ui-sidebar-list"]}>
          {children}
        </ul>
      ) : (
        children
      )}
    </div>
  );
  return variant === "floating" ? <li className={styles["ui-sidebar-li"]}>{content}</li> : content;
}

export interface SidebarItemProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Marca este elemento como la ruta activa. */
  active?: boolean;
  /** Icono inicial. */
  icon?: ReactNode;
  /** Insignia final (por ejemplo, un conteo). */
  badge?: ReactNode;
  /** Renderizar como un elemento diferente (por ejemplo "a" o un Link de router). Por defecto: "button". */
  as?: ElementType;
  /**
   * Etiqueta de accesibilidad usada como título cuando se contrae. En `floating` es el texto del
   * tooltip de la barra contraída (si se omite, se usa `children` cuando es texto).
   */
  label?: string;
  /** href cuando se renderiza como un anchor. */
  href?: string;
}

export function SidebarItem({
  active = false,
  icon,
  badge,
  as,
  label,
  className,
  children,
  ...props
}: SidebarItemProps) {
  const { variant, collapsed } = useContext(SidebarContext);
  const Component = (as ?? "button") as ElementType;
  const extraProps =
    Component === "button" ? { type: "button" as const } : {};

  if (variant === "floating") {
    const tooltip = label ?? (typeof children === "string" ? children : undefined);
    return (
      <li className={styles["ui-sidebar-li"]}>
        <Component
          className={cx(styles.item, active && styles.active, className)}
          aria-current={active ? "page" : undefined}
          data-sidebar-item=""
          {...extraProps}
          {...props}
        >
          {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
          <span className={styles.label}>{children ?? label}</span>
          {badge != null && <span className={styles.badge}>{badge}</span>}
        </Component>
        {collapsed && tooltip && (
          <span aria-hidden="true" className={styles["ui-sidebar-tooltip"]}>
            {tooltip}
          </span>
        )}
      </li>
    );
  }

  return (
    <Component
      className={cx(styles.item, active && styles.active, className)}
      aria-current={active ? "page" : undefined}
      title={label}
      data-sidebar-item=""
      {...extraProps}
      {...props}
    >
      {icon && <span className={styles.icon}>{icon}</span>}
      <span className={styles.label}>{children ?? label}</span>
      {badge != null && <span className={styles.badge}>{badge}</span>}
    </Component>
  );
}
