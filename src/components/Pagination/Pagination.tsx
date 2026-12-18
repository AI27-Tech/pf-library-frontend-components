import { useLayoutEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getPaginationItems } from "../../utils/responsive/pagination";
import { useBreakpoint } from "../../utils/useBreakpoint";
import styles from "./Pagination.module.css";

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}
export interface PaginationNumericProps {
  /** Modo de paginación */
  variant?: "numeric";
  /** Página actual (basada en 1). */
  page: number;
  /** Número de elementos por página. */
  pageSize: number;
  /** Número total de elementos en todas las páginas. */
  total: number;
  /** Llamado cuando el usuario selecciona una página diferente. */
  onPageChange: (page: number) => void;
  /** Llamado cuando cambia el tamaño de página. Habilita el selector de tamaño. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Opciones de tamaño de página para el selector. Por defecto: [10, 25, 50, 100]. */
  pageSizeOptions?: number[];
  /** Cuántos botones de página mostrar alrededor de la página actual. Por defecto: 1. */
  siblingCount?: number;
  /** Mostrar el texto de resultados "X–Y de Z". Por defecto: true. */
  showInfo?: boolean;
  className?: string;
  /** Solo del modo `cursor`: no se admite en el modo numérico. */
  hasPrevious?: never;
  hasNext?: never;
  onPrevious?: never;
  onNext?: never;
  loading?: never;
  previousLabel?: never;
  nextLabel?: never;
  ariaLabel?: never;
  pageLabel?: never;
  resultsLabel?: never;
}

/**
 * Props del modo `cursor`: para APIs que paginan con un cursor opaco y no devuelven el total
 * ni el tamaño de página. Solo ofrece "Anterior" y "Siguiente"; no hay selector de tamaño.
 */
export interface PaginationCursorProps {
  /** Activa el modo por cursor. */
  variant: "cursor";
  /** Hay una página anterior. Si es `false`, "Anterior" queda deshabilitado. */
  hasPrevious: boolean;
  /** Hay una página siguiente. Si es `false`, "Siguiente" queda deshabilitado. */
  hasNext: boolean;
  /** Llamado al pulsar "Anterior". */
  onPrevious: () => void;
  /** Llamado al pulsar "Siguiente". */
  onNext: () => void;
  /** Página actual. */
  page?: number;
  /** Total de resultados.*/
  total?: number;
  /* Hay una carga en curso. Los botones ignoran pulsaciones. */
  loading?: boolean;
  /** Texto de "Anterior". Por defecto: "Anterior". */
  previousLabel?: string;
  /** Texto de "Siguiente". Por defecto: "Siguiente". */
  nextLabel?: string;
  /** Nombre accesible del `nav`. Por defecto: "Paginación". */
  ariaLabel?: string;
  /** Texto de la página actual. Por defecto: `Página ${page}`. */
  pageLabel?: (page: number) => string;
  /** Texto del total */
  resultsLabel?: (total: number) => string;
  className?: string;
  /** Solo del modo numérico: no se admite en el modo `cursor`. */
  pageSize?: never;
  onPageChange?: never;
  onPageSizeChange?: never;
  pageSizeOptions?: never;
  siblingCount?: never;
  showInfo?: never;
}

/** Props de `Pagination`: unión discriminada por `variant` (`"numeric"` por defecto, o `"cursor"`). */
export type PaginationProps = PaginationNumericProps | PaginationCursorProps;

const DOTS = "dots";
/** En móvil, la ventana de páginas (números, puntos suspensivos y flechas aparte) tiene como máximo 5 elementos. */
const MOBILE_MAX_ITEMS = 5;

/** Construye la lista de números de página con puntos suspensivos, por ejemplo [1, "dots", 4,5,6, "dots", 20]. */
function getPageRange(
  current: number,
  totalPages: number,
  siblingCount: number,
): Array<number | typeof DOTS> {
  // Mostrar todas las páginas si hay pocas suficientes: first + last + current±siblings + 2 dots.
  const totalToShow = siblingCount * 2 + 5;
  if (totalPages <= totalToShow) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, totalPages);

  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < totalPages - 1;

  const range: Array<number | typeof DOTS> = [];

  if (!showLeftDots && showRightDots) {
    const leftCount = siblingCount * 2 + 3;
    for (let i = 1; i <= leftCount; i++) range.push(i);
    range.push(DOTS, totalPages);
  } else if (showLeftDots && !showRightDots) {
    range.push(1, DOTS);
    const rightCount = siblingCount * 2 + 3;
    for (let i = totalPages - rightCount + 1; i <= totalPages; i++) range.push(i);
  } else {
    range.push(1, DOTS);
    for (let i = leftSibling; i <= rightSibling; i++) range.push(i);
    range.push(DOTS, totalPages);
  }

  return range;
}

function PaginationNumeric({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  siblingCount = 1,
  showInfo = true,
  className,
}: PaginationNumericProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(page, 1), totalPages);
  const movil = useBreakpoint() === "mobile";
  const pages: Array<number | typeof DOTS> = movil
    ? getPaginationItems(current, totalPages, MOBILE_MAX_ITEMS).map((item) =>
        item === "ellipsis" ? DOTS : item,
      )
    : getPageRange(current, totalPages, siblingCount);

  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);

  const goTo = (p: number) => {
    if (p < 1 || p > totalPages || p === current) return;
    onPageChange(p);
  };

  return (
    <nav className={cx(styles.pagination, className)} aria-label="Pagination">
      {showInfo && (
        <span className={styles.info}>
          <b>{from}</b>–<b>{to}</b> of <b>{total}</b>
        </span>
      )}

      {onPageSizeChange && (
        <label className={styles.pageSize}>
          Filas
          <select
            className={styles.pageSizeSelect}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Filas por página"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className={styles.controls}>
        <button
          type="button"
          className={cx(styles.page, styles.arrow)}
          onClick={() => goTo(current - 1)}
          disabled={current <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </button>

        {pages.map((p, i) =>
          p === DOTS ? (
            <span key={`dots-${i}`} className={styles.ellipsis} aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              className={cx(styles.page, p === current && styles.active)}
              onClick={() => goTo(p)}
              aria-label={`Page ${p}`}
              aria-current={p === current ? "page" : undefined}
            >
              {p}
            </button>
          ),
        )}

        <button
          type="button"
          className={cx(styles.page, styles.arrow)}
          onClick={() => goTo(current + 1)}
          disabled={current >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight />
        </button>
      </div>
    </nav>
  );
}

const textoPagina = (n: number) => `Página ${n}`;
const textoResultados = (n: number) => (n === 1 ? "1 resultado" : `${n} resultados`);

function PaginationCursor({
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
  page,
  total,
  loading = false,
  previousLabel = "Anterior",
  nextLabel = "Siguiente",
  ariaLabel = "Paginación",
  pageLabel = textoPagina,
  resultsLabel = textoResultados,
  className,
}: PaginationCursorProps) {
  const movil = useBreakpoint() === "mobile";
  const navRef = useRef<HTMLElement>(null);
  /** Último botón pulsado, para devolver el foco si queda deshabilitado. */
  const ultimo = useRef<"previous" | "next" | null>(null);

  // Criterio de foco: un botón con `disabled` real pierde el foco. Si el usuario acaba de
  // pulsar "Siguiente" y no hay más páginas (o "Anterior" y no hay más atrás), el foco pasa
  // al botón opuesto si está habilitado. Si ninguno lo está, se deja como está.
  // El botón pulsado se olvida en cuanto se evalúa, y el foco solo se mueve si realmente se
  // perdió (está en `body` o dentro del `nav`): nunca se le quita a otro control.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav || loading) return;
    const pulsado = ultimo.current;
    ultimo.current = null;
    const perdido = (pulsado === "next" && !hasNext) || (pulsado === "previous" && !hasPrevious);
    if (!perdido) return;
    const activo = document.activeElement;
    if (activo && activo !== document.body && !nav.contains(activo)) return;
    const opuesto = pulsado === "next" ? "previous" : "next";
    nav.querySelector<HTMLButtonElement>(`button[data-cursor="${opuesto}"]:not(:disabled)`)?.focus();
  }, [hasNext, hasPrevious, loading]);

  const botonClase = (...extra: Array<string | false | undefined>) =>
    cx(styles.page, styles.cursorButton, loading && styles.cursorBusy, ...extra);

  return (
    <nav
      ref={navRef}
      className={cx(styles.pagination, movil && styles.cursorMobile, className)}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
    >
      {total !== undefined && (
        <span className={styles.info} aria-live="polite">
          <b>{resultsLabel(total)}</b>
        </span>
      )}
      <div className={styles.controls}>
        <button
          type="button"
          className={botonClase()}
          data-cursor="previous"
          disabled={!hasPrevious}
          aria-disabled={loading || undefined}
          onClick={() => {
            if (loading) return;
            ultimo.current = "previous";
            onPrevious();
          }}
        >
          <ChevronLeft aria-hidden="true" />
          {previousLabel}
        </button>
        {page !== undefined && (
          <span className={styles.cursorPage} aria-live="polite">
            {pageLabel(page)}
          </span>
        )}
        <button
          type="button"
          className={botonClase()}
          data-cursor="next"
          disabled={!hasNext}
          aria-disabled={loading || undefined}
          onClick={() => {
            if (loading) return;
            ultimo.current = "next";
            onNext();
          }}
        >
          {nextLabel}
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

/**
 * Paginación. Por defecto es numérica (`page`, `pageSize`, `total`).
 * Con `variant="cursor"` ofrece "Anterior" y "Siguiente" para APIs paginadas por cursor.
 */
export function Pagination(props: PaginationProps) {
  if (props.variant === "cursor") return <PaginationCursor {...props} />;
  return <PaginationNumeric {...props} />;
}
