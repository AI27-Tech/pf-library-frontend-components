import { ArrowUp, ArrowUpDown, ChevronDown, ChevronRight } from "lucide-react";
import { Fragment, useId, useState, type CSSProperties, type ReactNode, type Key } from "react";
import styles from "./Table.module.css";
import { SkeletonRows } from "./SkeletonRows";
import { Skeleton } from "../Skeleton/Skeleton";
import { Checkbox } from "../Input/Checkbox";
import { EmptyState } from "../EmptyState";

export type SortDirection = "asc" | "desc";

export interface SortState {
  /** Clave de columna actualmente ordenada. */
  key: string;
  /** Dirección de ordenamiento. */
  direction: SortDirection;
}

export interface Column<T> {
  /** Clave única. También se usa como clave de ordenamiento. */
  key: string;
  /** Contenido del encabezado. */
  header: ReactNode;
  /** Función que devuelve el contenido de la celda para una fila. */
  cell?: (row: T, rowIndex: number) => ReactNode;
  /** Acceso a propiedad usado cuando `cell` no se proporciona. */
  accessor?: keyof T;
  /** Alineación horizontal. */
  align?: "left" | "center" | "right";
  /** Si la columna puede ser ordenada (renderiza un control de ordenamiento). */
  sortable?: boolean;
  /** Ancho fijo, por ejemplo "120px" o "20%". */
  width?: string;
  /** Ancho mínimo, por ejemplo "120px". */
  minWidth?: string;
  /** Corta el contenido con puntos suspensivos cuando no cabe en la celda. */
  truncate?: boolean;
}

/** Textos de la interfaz de Table. Cada uno se puede sobrescribir con `labels`. */
export interface TableLabels {
  /** Mensaje cuando no hay filas. */
  empty: string;
  /** Etiqueta accesible del checkbox de seleccionar todas. */
  selectAll: string;
  /** Etiqueta accesible del checkbox de cada fila. */
  selectRow: string;
  /** Etiqueta accesible del botón para expandir una fila. */
  expandRow: string;
  /** Etiqueta accesible del botón para contraer una fila. */
  collapseRow: string;
  /** Etiqueta accesible de la tabla mientras carga, si no se pasa `aria-label`. */
  loading: string;
  /** Nombre accesible del contenedor que se desplaza horizontalmente en modo `scroll`. */
  scrollRegion: string;
  /** Nombre accesible del botón de una tarjeta de `accordion` que no tiene texto de resumen. */
  toggleCard: string;
}

const defaultLabels: TableLabels = {
  empty: "No hay datos para mostrar.",
  selectAll: "Seleccionar todas las filas",
  selectRow: "Seleccionar fila",
  expandRow: "Expandir fila",
  collapseRow: "Contraer fila",
  loading: "Cargando",
  scrollRegion: "Tabla con desplazamiento horizontal",
  toggleCard: "Mostrar u ocultar los datos de la fila",
};

/** `default` es la tabla de siempre. `card` es la tarjeta redondeada del portal cliente. */
export type TableVariant = "default" | "card";
export type TableDensity = "comfortable" | "compact" | "spacious";

export interface TableProps<T> {
  /** Definiciones de columnas. */
  columns: Column<T>[];
  /** Datos de filas. */
  data: T[];
  /** Devuelve una clave estable para una fila. Por defecto el índice de la fila. */
  rowKey?: (row: T, index: number) => Key;
  /** Estado de ordenamiento controlado. */
  sort?: SortState | null;
  onSortChange?(sort: SortState | null): void;
  allowUnsort?: boolean;
  /** Llamado cuando se hace clic en una fila. Hace las filas interactivas. */
  onRowClick?: (row: T, index: number) => void;
  /** Conjunto controlado de claves de fila seleccionadas. Habilita la columna de selección. */
  selectedKeys?: Set<Key>;
  /** Llamado cuando cambia la selección. */
  onSelectionChange?: (keys: Set<Key>) => void;
  /**
   * Renderiza un panel de detalles expandible debajo de una fila. Cuando se proporciona,
   * se agrega una columna de control de expandir/contraer. Devuelve null para hacer que
   * una fila no sea expandible.
   */
  expandedContent?: (row: T, rowIndex: number) => ReactNode;
  /**
   * Conjunto controlado de claves de fila expandidas.
   *
   * Con `responsive="accordion"` es también el estado de apertura de las tarjetas del teléfono, y
   * convive con `expandedContent` sin duplicarse.
   */
  expandedKeys?: Set<Key>;
  /** Llamado cuando se expande o contrae una fila (o una tarjeta con `responsive="accordion"`). */
  onExpandedChange?: (keys: Set<Key>) => void;
  /** Filas abiertas al inicio. Solo con `responsive="accordion"` y sin `expandedKeys` (no controlado). */
  defaultExpandedKeys?: Set<Key>;
  /**
   * Solo con `responsive="accordion"`: las `key` de las columnas que se ven con la tarjeta cerrada
   * (en el orden de `columns`). Las demás se muestran al abrirla. Por defecto, la primera columna.
   * Las claves que no existen se ignoran; si ninguna existe se usa la primera columna.
   */
  summaryColumns?: string[];
  /**
   * Solo con `responsive="accordion"`: contenido al pie de la tarjeta abierta (por ejemplo, un
   * enlace de detalle). No se muestra en la tabla de pantallas anchas. Devuelve `null` para omitirlo.
   * Un enlace o botón aquí no abre ni cierra la tarjeta.
   */
  rowFooter?: (row: T, rowIndex: number) => ReactNode;
  /**
   * Estado de carga. Muestra filas en skeleton en lugar de datos. Con `variant="card"` se
   * muestra un solo bloque con el radio de la tarjeta y el alto de `loadingRows` filas.
   */
  loading?: boolean;
  /** Número de filas en skeleton mientras carga. Por defecto: 5. */
  loadingRows?: number;
  /** Contenido mostrado cuando no hay datos. Por defecto: un `EmptyState` con `labels.empty`. */
  emptyState?: ReactNode;
  /**
   * Barra de acciones masivas. Se muestra encima de la tabla cuando hay filas seleccionadas
   * y recibe las claves seleccionadas.
   */
  bulkActions?: (selectedKeys: Set<Key>) => ReactNode;
  /** Textos de la interfaz. Parciales: los no indicados usan los valores en español. */
  labels?: Partial<TableLabels>;
  /** Aspecto. */
  variant?: TableVariant;
  /** Densidad de filas. */
  density?: TableDensity;
  /**
   * Resaltar filas al pasar el mouse. `"accent"` usa fondo tenue y una marca lateral en la
   * primera celda, y también al enfocar un elemento de la fila.
   */
  hoverable?: boolean | "accent";
  /**
   * Fija el encabezado al hacer scroll vertical. El contenedor necesita una altura máxima
   * (por ejemplo, vía `className`) para que el scroll ocurra dentro de la tabla. Por defecto: false.
   */
  stickyHeader?: boolean;
  /** Rayas alternas en las filas. Por defecto: true (false con `variant="card"`). */
  striped?: boolean;
  /**
   * Cómo se muestra en pantallas angostas (menos de 640 px de contenedor).
   * - `"scroll"` (por defecto): la tabla conserva su forma y se desplaza horizontalmente dentro de su contenedor.
   * - `"stacked"`: cada fila se muestra como una tarjeta con el nombre de la columna junto a su valor.
   * - `"accordion"`: como `"stacked"`, pero cada tarjeta se despliega. Cerrada muestra solo las
   *   columnas de `summaryColumns`; el botón del encabezado la abre y la cierra, y pueden quedar
   *   varias abiertas. No ofrece el orden por columna (igual que `"stacked"`): el encabezado de
   *   la tabla no se muestra ni se puede enfocar en esta vista.
   */
  responsive?: "scroll" | "stacked" | "accordion";
  className?: string;
  /** Etiqueta de accesibilidad / leyenda para la tabla. */
  "aria-label"?: string;
}

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function alignClass(align?: Column<unknown>["align"]) {
  if (align === "center") return styles.alignCenter;
  if (align === "right") return styles.alignRight;
  return undefined;
}

/** Nombre de la columna para `data-label` en modo apilado: el encabezado si es texto, o la clave. */
function columnLabel<T>(col: Column<T>): string {
  return typeof col.header === "string" ? col.header : col.key;
}

/** Columna ordenable: sin orden muestra una flecha doble atenuada; con orden, una sola flecha. */
function SortIcon({ state }: { state: SortDirection | null }) {
  return (
    <span
      className={cx(
        styles.sortIcon,
        state !== null && styles.active,
        state === "desc" && styles.desc,
      )}
      aria-hidden="true"
    >
      {state === null ? <ArrowUpDown /> : <ArrowUp />}
    </span>
  );
}

export function Table<T>({
  columns,
  data,
  rowKey,
  sort,
  onSortChange,
  allowUnsort = false,
  onRowClick,
  selectedKeys,
  onSelectionChange,
  expandedContent,
  expandedKeys,
  onExpandedChange,
  defaultExpandedKeys,
  summaryColumns,
  rowFooter,
  loading = false,
  loadingRows = 5,
  emptyState,
  bulkActions,
  labels: labelsProp,
  variant = "default",
  density,
  hoverable,
  stickyHeader = false,
  striped,
  responsive = "scroll",
  className,
  "aria-label": ariaLabel,
}: TableProps<T>) {
  const labels: TableLabels = { ...defaultLabels, ...labelsProp };
  const selectedCount = selectedKeys?.size ?? 0;
  const selectable = Boolean(selectedKeys && onSelectionChange);
  const expandable = Boolean(expandedContent);
  const accordion = responsive === "accordion";
  // `accordion` es `stacked` con tarjetas desplegables: comparten roles, etiquetas y estilos.
  const stacked = responsive === "stacked" || accordion;
  const baseId = useId();
  const [openInterno, setOpenInterno] = useState<Set<Key>>(() => new Set(defaultExpandedKeys ?? []));
  const isCard = variant === "card";
  const resolvedDensity: TableDensity = density ?? (isCard ? "spacious" : "comfortable");
  const resolvedStriped = striped ?? !isCard;
  const hoverMode =
    hoverable === false ? null : hoverable === "accent" || isCard ? "accent" : "plain";

  const getKey = (row: T, index: number): Key =>
    rowKey ? rowKey(row, index) : index;

  const totalCols =
    columns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0);

  // En `accordion` el estado de apertura puede ser interno; fuera de él solo existe el controlado.
  const abiertas: Set<Key> | undefined = accordion ? (expandedKeys ?? openInterno) : expandedKeys;

  const toggleExpanded = (key: Key) => {
    if (!accordion && !onExpandedChange) return;
    const next = new Set(abiertas ?? []);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    if (accordion && expandedKeys === undefined) setOpenInterno(next);
    onExpandedChange?.(next);
  };

  // Columnas del resumen: las pedidas que existan; si no hay ninguna, la primera.
  const clavesResumen = new Set(summaryColumns?.filter((k) => columns.some((c) => c.key === k)));
  if (clavesResumen.size === 0 && columns.length > 0) clavesResumen.add(columns[0].key);
  const numResumen = columns.filter((c) => clavesResumen.has(c.key)).length;
  // Plantilla de la cuadrícula del encabezado de la tarjeta: [selección] resumen… [chevrón].
  const plantillaTarjeta = `${selectable ? "auto " : ""}minmax(0, 1fr)${" auto".repeat(Math.max(numResumen - 1, 0))} var(--tbl-acc-chevron-col)`;

  const allSelected =
    selectable && data.length > 0 &&
    data.every((row, i) => selectedKeys!.has(getKey(row, i)));

  const handleSort = (col: Column<T>) => {
    if (!col.sortable || !onSortChange) return;
    const current = sort?.key === col.key ? sort.direction : null;
    if (current === "desc" && allowUnsort) {
      onSortChange(null);
      return;
    }
    onSortChange({ key: col.key, direction: current === "asc" ? "desc" : "asc" });
  };

  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(data.map((row, i) => getKey(row, i))));
    }
  };

  const toggleRow = (key: Key) => {
    if (!onSelectionChange || !selectedKeys) return;
    const next = new Set(selectedKeys);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onSelectionChange(next);
  };

  // En modo apilado los roles se declaran a mano: `display: block` puede quitar la semántica de tabla.
  const role = (value: string) => (stacked ? value : undefined);

  const emptyContent = emptyState ?? <EmptyState title={labels.empty} size="sm" />;
  const isEmpty = !loading && data.length === 0;
  const emptyAsBlock = isCard && !stacked;
  
  if (loading && emptyAsBlock) {
    return (
      <div
        className={cx(styles.wrapper, styles["ui-table-card"], styles["ui-table-card-loading"], className)}
        data-variant={variant}
        role="status"
        aria-busy="true"
        style={{ "--tbl-skeleton-rows": loadingRows } as CSSProperties}
      >
        <span className="ui-sr-only">{ariaLabel ? `${ariaLabel}: ${labels.loading}` : labels.loading}</span>
        <Skeleton variant="rect" className={styles["ui-table-skeleton-fill"]} />
      </div>
    );
  }

  return (
    <div
      className={cx(
        styles.wrapper,
        isCard && styles["ui-table-card"],
        stacked && styles.stackedWrapper,
        className,
      )}
      data-variant={variant}
      // En modo scroll el contenedor se desplaza: debe poder enfocarse con teclado y tener nombre.
      tabIndex={stacked ? undefined : 0}
      role={stacked ? undefined : "region"}
      aria-label={stacked ? undefined : labels.scrollRegion}
    >
      {bulkActions && selectedCount > 0 && (
        <div className={styles.bulkBar}>
          <span className={styles.bulkCount} aria-live="polite">
            {selectedCount} {selectedCount === 1 ? "seleccionada" : "seleccionadas"}
          </span>
          <div className={styles.bulkActions}>{bulkActions(selectedKeys!)}</div>
        </div>
      )}
      <table
        className={cx(
          styles.table,
          resolvedDensity === "spacious"
            ? styles["ui-density-spacious"]
            : styles[`density-${resolvedDensity}`],
          hoverMode === "plain" && styles.hoverable,
          hoverMode === "accent" && styles["ui-table-accent"],
          resolvedStriped && styles.striped,
          stickyHeader && styles.stickyHeader,
          stacked && styles.stacked,
          accordion && styles["ui-table-accordion"],
        )}
        aria-label={ariaLabel ?? (loading ? labels.loading : undefined)}
        aria-busy={loading || undefined}
        role={role("table")}
      >
        <thead className={styles.thead} role={role("rowgroup")}>
          <tr role={role("row")}>
            {expandable && (
              <th className={cx(styles.th, styles.expandCell)} aria-hidden="true" role={role("columnheader")} />
            )}
            {selectable && (
              <th className={cx(styles.th, styles.selectCell)} role={role("columnheader")}>
                <Checkbox
                  size="sm"
                  checked={allSelected}
                  onChange={toggleAll}
                  disabled={loading}
                  aria-label={labels.selectAll}
                />
              </th>
            )}
            {columns.map((col) => {
              const isSorted = sort?.key === col.key;
              const sortDir = isSorted ? sort!.direction : null;
              return (
                <th
                  key={col.key}
                  className={cx(
                    styles.th,
                    alignClass(col.align),
                    col.truncate && styles.truncate,
                  )}
                  style={{ width: col.width, minWidth: col.minWidth }}
                  aria-sort={
                    col.sortable
                      ? sortDir === null
                        ? "none"
                        : sortDir === "asc"
                          ? "ascending"
                          : "descending"
                      : undefined
                  }
                  role={role("columnheader")}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      className={cx(styles.thContent, styles.sortable)}
                      onClick={() => handleSort(col)}
                    >
                      {col.header}
                      <SortIcon state={sortDir} />
                    </button>
                  ) : (
                    <span className={styles.thContent}>{col.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody role={role("rowgroup")}>
          {loading ? (
            <SkeletonRows
              rows={loadingRows}
              columns={columns.length}
              selectable={selectable}
              expandable={expandable}
            />
          ) : data.length === 0 ? (
            emptyAsBlock ? null : (
              <tr className={stacked ? styles.emptyRow : undefined} role={role("row")}>
                <td className={styles.state} colSpan={totalCols} role={role("cell")}>
                  {emptyContent}
                </td>
              </tr>
            )
          ) : (
            data.map((row, rowIndex) => {
              const key = getKey(row, rowIndex);
              const isSelected = selectable && selectedKeys!.has(key);
              const detail = expandedContent?.(row, rowIndex);
              const open = !!abiertas?.has(key);
              const isExpanded = expandable && !!detail && open;
              const footer = accordion ? rowFooter?.(row, rowIndex) : null;
              const hasFooter = footer !== null && footer !== undefined && footer !== false;
              const bodyCols = columns.filter((c) => !clavesResumen.has(c.key));
              const rowId = `${baseId}-${rowIndex}`;
              const cellId = (colIndex: number) => `${rowId}-c${colIndex}`;
              const footerId = `${rowId}-footer`;
              const detailId = `${rowId}-detail`;
              const summaryIds = columns
                .map((c, i) => (clavesResumen.has(c.key) ? cellId(i) : null))
                .filter((id): id is string => id !== null);
              const bodyIds = [
                ...columns.map((c, i) => (clavesResumen.has(c.key) ? null : cellId(i))),
                hasFooter ? footerId : null,
                isExpanded ? detailId : null,
              ].filter((id): id is string => id !== null);
              // Sin nada que mostrar al abrir, la tarjeta no es desplegable.
              const hasToggle = accordion && (bodyCols.length > 0 || hasFooter || !!detail);
              let colResumen = selectable ? 1 : 0;
              return (
                <Fragment key={key}>
                  <tr
                    className={cx(
                      styles.row,
                      onRowClick && styles.clickableRow,
                      isSelected && styles.selected,
                      isExpanded && styles.expandedRow,
                      accordion && styles["ui-table-acc-row"],
                      hasToggle && styles["ui-table-acc-has-toggle"],
                    )}
                    data-accordion-open={accordion && open ? "true" : undefined}
                    style={accordion ? ({ "--tbl-acc-template": plantillaTarjeta } as CSSProperties) : undefined}
                    onClick={
                      onRowClick ? () => onRowClick(row, rowIndex) : undefined
                    }
                    role={role("row")}
                  >
                    {hasToggle && (
                      <td
                        className={styles["ui-table-acc-toggle-cell"]}
                        // Abrir o cerrar la tarjeta no es "hacer clic en la fila".
                        onClick={(e) => e.stopPropagation()}
                        role={role("cell")}
                      >
                        <button
                          type="button"
                          className={styles["ui-table-acc-toggle"]}
                          aria-expanded={open}
                          aria-controls={bodyIds.join(" ") || undefined}
                          aria-labelledby={summaryIds.length > 0 ? summaryIds.join(" ") : undefined}
                          aria-label={summaryIds.length > 0 ? undefined : labels.toggleCard}
                          onClick={() => toggleExpanded(key)}
                        >
                          <ChevronDown className={styles["ui-table-acc-chevron"]} aria-hidden="true" />
                        </button>
                      </td>
                    )}
                    {expandable && (
                      <td
                        className={cx(styles.td, styles.expandCell)}
                        onClick={(e) => e.stopPropagation()}
                        role={role("cell")}
                      >
                        {detail != null && (
                          <button
                            type="button"
                            className={cx(styles.expandBtn, isExpanded && styles.expanded)}
                            onClick={() => toggleExpanded(key)}
                            aria-label={isExpanded ? labels.collapseRow : labels.expandRow}
                            aria-expanded={isExpanded}
                          >
                            <ChevronRight />
                          </button>
                        )}
                      </td>
                    )}
                    {selectable && (
                      <td
                        className={cx(styles.td, styles.selectCell)}
                        onClick={(e) => e.stopPropagation()}
                        role={role("cell")}
                      >
                        <Checkbox
                          size="sm"
                          checked={isSelected}
                          onChange={() => toggleRow(key)}
                          aria-label={labels.selectRow}
                        />
                      </td>
                    )}
                    {columns.map((col, colIndex) => {
                      const esResumen = accordion && clavesResumen.has(col.key);
                      if (esResumen) colResumen += 1;
                      return (
                        <td
                          key={col.key}
                          id={accordion ? cellId(colIndex) : undefined}
                          className={cx(
                            styles.td,
                            alignClass(col.align),
                            col.truncate && styles.truncate,
                            accordion && (esResumen ? styles["ui-table-acc-summary"] : styles["ui-table-acc-body"]),
                            esResumen && colResumen > (selectable ? 1 : 0) + 1 && styles["ui-table-acc-summary-end"],
                          )}
                          style={
                            esResumen
                              ? ({
                                  ...(col.minWidth ? { minWidth: col.minWidth } : {}),
                                  "--tbl-acc-col": colResumen,
                                } as CSSProperties)
                              : col.minWidth
                                ? { minWidth: col.minWidth }
                                : undefined
                          }
                          data-label={stacked && !esResumen ? columnLabel(col) : undefined}
                          role={role("cell")}
                        >
                          {col.cell
                            ? col.cell(row, rowIndex)
                            : col.accessor
                              ? (row[col.accessor] as ReactNode)
                              : null}
                        </td>
                      );
                    })}
                    {hasFooter && (
                      <td id={footerId} className={styles["ui-table-acc-footer"]} role={role("cell")}>
                        {footer}
                      </td>
                    )}
                  </tr>
                  {isExpanded && (
                    <tr className={styles.detailRow} role={role("row")}>
                      <td id={detailId} className={styles.detailCell} colSpan={totalCols} role={role("cell")}>
                        {detail}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })
          )}
        </tbody>
      </table>
      {isEmpty && emptyAsBlock && <div className={styles["ui-table-empty"]}>{emptyContent}</div>}
    </div>
  );
}
