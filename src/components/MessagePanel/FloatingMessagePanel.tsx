import { useEffect, useId, useRef, useState, type Ref } from "react";
import { createPortal } from "react-dom";
import { MessageSquare, PanelRightClose } from "lucide-react";
import { useBreakpoint } from "../../utils/useBreakpoint";
import styles from "./FloatingMessagePanel.module.css";
import { PANEL_LABELS, resolverLabels } from "./labels";
import type { MessagePanelProps } from "./MessagePanel";
import { cx } from "./utils";

export type FloatingCollapsedAs = "column" | "bubble" | "auto";
export type FloatingAnchor = "top" | "bottom";
export type FloatingFocusStyle = "ring" | "outline";

/** Duración de la salida: el contenido sigue montado mientras la tarjeta se contrae. */
const EXIT_MS = 300;
const UNREAD_CAP = 9;

export function FloatingMessagePanel({
  name,
  subtitle,
  open,
  defaultOpen = true,
  onOpenChange,
  onToggle,
  toolbar,
  notice,
  children,
  composer,
  keepMounted = true,
  labels: labelsPersonalizadas,
  className,
  collapsedAs = "auto",
  anchor = "bottom",
  icon,
  unreadCount = 0,
  container,
  focusStyle = "ring",
  ariaLabel,
}: MessagePanelProps) {
  const labels = resolverLabels(PANEL_LABELS, labelsPersonalizadas);
  const [internoAbierto, setInternoAbierto] = useState(defaultOpen);
  const estaAbierto = open ?? internoAbierto;
  const isDesktop = useBreakpoint() === "desktop";

  const inline = isDesktop && collapsedAs !== "bubble";
  const mode = inline
    ? estaAbierto ? "column" : "strip"
    : estaAbierto ? "sheet" : "bubble";

  const [abiertoAnterior, setAbiertoAnterior] = useState(estaAbierto);
  const [saliendo, setSaliendo] = useState(false);
  if (abiertoAnterior !== estaAbierto) {
    setAbiertoAnterior(estaAbierto);
    setSaliendo(!estaAbierto);
  }
  useEffect(() => {
    if (!saliendo) return;
    const temporizador = setTimeout(() => setSaliendo(false), EXIT_MS);
    return () => clearTimeout(temporizador);
  }, [saliendo]);

  const contenidoVisible = estaAbierto || saliendo;
  const contenidoMontado = keepMounted || contenidoVisible;

  const asideRef = useRef<HTMLElement>(null);
  const contenidoRef = useRef<HTMLDivElement>(null);
  const expandirRef = useRef<HTMLButtonElement>(null);
  const alternadoPorUsuario = useRef(false);
  const bodyId = useId();
  const avisoId = useId();

  const alternar = () => {
    const siguiente = !estaAbierto;
    alternadoPorUsuario.current = true;
    if (open === undefined) setInternoAbierto(siguiente);
    onOpenChange?.(siguiente);
    onToggle?.();
  };
  // Escape escucha en el efecto; guarda la última versión sin reinstalar el listener.
  const alternarRef = useRef(alternar);
  useEffect(() => {
    alternarRef.current = alternar;
  });

  // Escape cierra la hoja superpuesta. Con la columna en pantalla ancha no cierra.
  const hojaAbierta = mode === "sheet";
  useEffect(() => {
    if (!hojaAbierta) return;
    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") alternarRef.current();
    };
    document.addEventListener("keydown", alTeclear, true);
    return () => document.removeEventListener("keydown", alTeclear, true);
  }, [hojaAbierta]);

  // En móvil, con el campo enfocado y el teclado abierto, la hoja ocupa solo la zona visible.
  useEffect(() => {
    const vv = window.visualViewport;
    const aside = asideRef.current;
    if (!vv || !aside || !hojaAbierta) return;
    const movil = window.matchMedia("(max-width: 39.99rem)");
    const ajustar = () => {
      if (movil.matches && aside.contains(document.activeElement)) {
        aside.style.setProperty("--ui-vv-top", `${vv.offsetTop}px`);
        aside.style.setProperty("--ui-vv-height", `${vv.height}px`);
      } else {
        aside.style.removeProperty("--ui-vv-top");
        aside.style.removeProperty("--ui-vv-height");
      }
    };
    ajustar();
    vv.addEventListener("resize", ajustar);
    vv.addEventListener("scroll", ajustar);
    aside.addEventListener("focusin", ajustar);
    aside.addEventListener("focusout", ajustar);
    movil.addEventListener("change", ajustar);
    return () => {
      vv.removeEventListener("resize", ajustar);
      vv.removeEventListener("scroll", ajustar);
      aside.removeEventListener("focusin", ajustar);
      aside.removeEventListener("focusout", ajustar);
      movil.removeEventListener("change", ajustar);
      aside.style.removeProperty("--ui-vv-top");
      aside.style.removeProperty("--ui-vv-height");
    };
  }, [hojaAbierta]);

  useEffect(() => {
    if (!alternadoPorUsuario.current) return;
    alternadoPorUsuario.current = false;
    if (estaAbierto) {
      // Al expandir, el foco va al primer campo de texto habilitado.
      contenidoRef.current?.querySelector<HTMLTextAreaElement>("textarea:not(:disabled)")?.focus();
    } else {
      // Al contraer, el botón que se pulsó ya no existe: el foco vuelve al botón de expandir.
      expandirRef.current?.focus();
    }
  }, [estaAbierto]);

  const hayAviso = !estaAbierto && unreadCount > 0;
  const nombre = ariaLabel ?? (typeof name === "string" ? name : labels.conversation);
  const controls = contenidoMontado ? bodyId : undefined;

  const tarjeta = (
    <aside
      ref={asideRef}
      aria-label={nombre}
      className={cx(styles["ui-fmp-card"], className)}
      data-mode={mode}
      data-anchor={anchor}
      data-exiting={(!estaAbierto && saliendo) || undefined}
      data-focus={focusStyle === "outline" ? focusStyle : undefined}
    >
      {estaAbierto ? (
        <div className={styles["ui-fmp-header"]}>
          <div className={styles["ui-fmp-heading"]}>
            <h2 className={styles["ui-fmp-title"]}>{name}</h2>
            {subtitle && <p className={styles["ui-fmp-subtitle"]}>{subtitle}</p>}
          </div>
          <button
            type="button"
            className={styles["ui-fmp-button"]}
            onClick={alternar}
            aria-label={labels.collapsePanel}
            aria-expanded
            aria-controls={controls}
          >
            <PanelRightClose aria-hidden="true" />
          </button>
        </div>
      ) : (
        <button
          ref={expandirRef}
          type="button"
          className={cx(styles["ui-fmp-button"], styles["ui-fmp-expand"])}
          onClick={alternar}
          aria-label={labels.expandPanel}
          aria-expanded={false}
          aria-controls={controls}
          aria-describedby={hayAviso ? avisoId : undefined}
        >
          {icon ?? <MessageSquare aria-hidden="true" />}
        </button>
      )}
      {hayAviso && (
        <>
          <span id={avisoId} className="ui-sr-only">
            {unreadCount === 1 ? labels.unreadOne : labels.unreadMany(unreadCount)}
          </span>
          <span aria-hidden="true" className={styles["ui-fmp-unread"]}>
            {unreadCount > UNREAD_CAP ? `${UNREAD_CAP}+` : unreadCount}
          </span>
        </>
      )}
      {contenidoMontado && (
        <div
          id={bodyId}
          ref={contenidoRef}
          className={styles["ui-fmp-content"]}
          hidden={!contenidoVisible}
          data-exiting={(!estaAbierto && saliendo) || undefined}
        >
          {toolbar && <div className={styles["ui-fmp-toolbar"]}>{toolbar}</div>}
          {notice && <div className={styles["ui-fmp-notice"]}>{notice}</div>}
          {children}
          {composer}
        </div>
      )}
    </aside>
  );

  if (container === null) return null;
  const ranura = (
    <div
      className={styles["ui-fmp-slot"]}
      data-inline={inline}
      data-portal={container ? "" : undefined}
    >
      {tarjeta}
    </div>
  );
  return container ? createPortal(ranura, container) : ranura;
}

export function FloatingPanelSlot({
  slotRef,
  className,
}: {
  slotRef?: Ref<HTMLDivElement>;
  className?: string;
}) {
  return <div ref={slotRef} className={cx(styles["ui-fmp-slot"], className)} />;
}
