import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ElementType, type ReactNode } from "react";
import { Skeleton } from "../Skeleton";
import styles from "./MessageIntegrated.module.css";
import { groupMessages, mismoAutor } from "./groupMessages";
import type { BubbleLabels, ListLabels } from "./labels";
import type { Mensaje, MensajePendiente } from "./types";
import { capitalizar, cx, etiquetaDia, formatHora, isNearBottom, umbralCercaDelFinal } from "./utils";

/** Ventana por defecto de una racha: 5 minutos. */
export const VENTANA_RACHA_MS = 5 * 60 * 1000;

export interface IntegratedThreadProps {
  /** Mensajes ya ordenados por `secuencia` y sin repetidos. */
  mensajes: Mensaje[];
  isOwn: (mensaje: Mensaje) => boolean;
  pendientes: MensajePendiente[];
  labels: ListLabels & BubbleLabels;
  renderAudit?: (mensaje: Mensaje) => ReactNode;
  renderAttachments?: (mensaje: Mensaje) => ReactNode;
  ultimaSecuenciaLeida?: number;
  loading: boolean;
  emptyState?: ReactNode;
  hayMas: boolean;
  onCargarAnteriores?: () => void;
  loadingPrevious: boolean;
  autoScroll: boolean;
  scrollThreshold?: number;
  groupWindowMs: number;
  showAuthor: boolean;
  locale?: string;
  formatTime?: (iso: string) => string;
  formatDay?: (fecha: Date, ahora: Date) => string;
  dayHeadingLevel: 2 | 3 | 4 | 5 | 6;
}

interface Racha {
  own: boolean;
  mensajes: Mensaje[];
  /** Antes de esta racha va el divisor de mensajes nuevos. */
  marcaNuevos: boolean;
}

interface Dia {
  clave: string;
  fecha: Date;
  rachas: Racha[];
}

/** Burbujas de carga de distinto ancho y lado, como una conversación. */
function Esqueleto({ nombre }: { nombre: string }) {
  const burbujas: Array<{ ancho: string; alto: string; lado: "start" | "end" }> = [
    { ancho: "60%", alto: "2.5rem", lado: "start" },
    { ancho: "80%", alto: "3.5rem", lado: "end" },
    { ancho: "50%", alto: "2.5rem", lado: "start" },
  ];
  return (
    <div className={styles["ui-msg-skeleton"]} role="status" aria-label={nombre}>
      {burbujas.map((b, i) => (
        <Skeleton
          key={i}
          variant="rect"
          width={b.ancho}
          height={b.alto}
          style={{ borderRadius: "var(--ui-radius-2xl)", alignSelf: b.lado === "start" ? "flex-start" : "flex-end" }}
        />
      ))}
    </div>
  );
}

function Burbuja({
  own,
  ultima,
  atenuada = false,
  children,
}: {
  own: boolean;
  ultima: boolean;
  atenuada?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cx(styles["ui-msg-bubble"], own ? styles["ui-msg-own"] : styles["ui-msg-other"], ultima && styles["ui-msg-last"], atenuada && styles["ui-msg-dimmed"])}>
      {children}
    </div>
  );
}

/**
 * Hilo `variant="integrated"`: sin fondo, bordes ni divisores. Los mensajes van sobre la superficie del
 * contenedor; el día es un texto centrado y cada racha lleva una sola hora arriba de su primer mensaje.
 */
export function IntegratedThread({
  mensajes,
  isOwn,
  pendientes,
  labels,
  renderAudit,
  renderAttachments,
  ultimaSecuenciaLeida,
  loading,
  emptyState,
  hayMas,
  onCargarAnteriores,
  loadingPrevious,
  autoScroll,
  scrollThreshold,
  groupWindowMs,
  showAuthor,
  locale,
  formatTime,
  formatDay,
  dayHeadingLevel,
}: IntegratedThreadProps) {
  const baseId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const cercaDelFinal = useRef(true);
  const previo = useRef<{ primera: number | null; total: number } | null>(null);
  const [sinLeer, setSinLeer] = useState(0);

  const primera = mensajes.length > 0 ? mensajes[0].secuencia : null;
  const total = mensajes.length + pendientes.length;
  const ultimo = mensajes[mensajes.length - 1];
  const ultimoEsPropio = pendientes.length > 0 || (ultimo !== undefined && isOwn(ultimo));
  const vacio = total === 0;

  const primerNuevo = mensajes.find(
    (m) => ultimaSecuenciaLeida !== undefined && m.secuencia > ultimaSecuenciaLeida,
  );

  const dias = useMemo<Dia[]>(() => {
    // Una racha son mensajes seguidos del mismo lado, del mismo día y a no más de `groupWindowMs`.
    // Con `showAuthor`, además, del mismo autor: el nombre va una vez por racha.
    const grupos = groupMessages(mensajes, {
      ventanaMs: groupWindowMs,
      mismoLado: (a, b) => isOwn(a) === isOwn(b) && (!showAuthor || mismoAutor(a, b)),
    });
    return grupos.map((grupo) => {
      const rachas: Racha[] = [];
      for (const { mensaje, groupPosition } of grupo.items) {
        const nuevo = mensaje.id === primerNuevo?.id;
        const abre = groupPosition === "first" || groupPosition === "single" || nuevo;
        if (abre || rachas.length === 0) {
          rachas.push({ own: isOwn(mensaje), mensajes: [mensaje], marcaNuevos: nuevo });
        } else {
          rachas[rachas.length - 1].mensajes.push(mensaje);
        }
      }
      return { clave: grupo.dia, fecha: new Date(grupo.items[0].mensaje.creadoEn), rachas };
    });
  }, [mensajes, isOwn, groupWindowMs, showAuthor, primerNuevo?.id]);

  // Desplazamiento: al abrir baja al final; al llegar algo nuevo baja solo si se estaba al final (o es
  // propio); al anteponer historia se conserva el punto que se leía.
  const alturaPrevia = useRef(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (loading || vacio) {
      previo.current = null;
      return;
    }
    const antes = previo.current;
    if (antes === null) {
      if (autoScroll) el.scrollTop = el.scrollHeight;
      cercaDelFinal.current = true;
    } else if (primera !== null && antes.primera !== null && primera < antes.primera) {
      el.scrollTop += el.scrollHeight - alturaPrevia.current;
    } else if (total > antes.total && autoScroll) {
      if (cercaDelFinal.current || ultimoEsPropio) {
        el.scrollTop = el.scrollHeight;
        setSinLeer(0);
      } else {
        setSinLeer((n) => n + (total - antes.total));
      }
    }
    previo.current = { primera, total };
    alturaPrevia.current = el.scrollHeight;
    // `ultimoEsPropio` solo importa cuando llega algo nuevo: se lee con el valor de ese render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, vacio, primera, total]);

  // Si el contenedor cambia de tamaño (p. ej. el panel se abre después de montar el hilo) y se estaba
  // al final, se sigue al final. Sin ResizeObserver (jsdom) no hace nada.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observador = new ResizeObserver(() => {
      if (autoScroll && cercaDelFinal.current) el.scrollTop = el.scrollHeight;
    });
    observador.observe(el);
    return () => observador.disconnect();
  }, [autoScroll]);

  const alDesplazar = () => {
    const el = ref.current;
    if (!el) return;
    cercaDelFinal.current = isNearBottom(el, scrollThreshold ?? umbralCercaDelFinal());
    if (cercaDelFinal.current) setSinLeer(0);
  };

  const ahora = new Date();
  const hora = (iso: string) => (formatTime ? formatTime(iso) : formatHora(iso, locale));
  const etiquetaDelDia = (fecha: Date) =>
    formatDay
      ? formatDay(fecha, ahora)
      : capitalizar(etiquetaDia(fecha, ahora, { today: labels.today, yesterday: labels.yesterday }, locale));
  const Encabezado = `h${dayHeadingLevel}` as ElementType;

  return (
    <div className={styles["ui-msg-wrap"]}>
      <div
        ref={ref}
        className={styles["ui-msg-log"]}
        tabIndex={0}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label={labels.messages}
        aria-busy={loading || undefined}
        onScroll={alDesplazar}
      >
        {hayMas && onCargarAnteriores && !loading && (
          <button type="button" className={styles["ui-msg-load-more"]} disabled={loadingPrevious} onClick={onCargarAnteriores}>
            {loadingPrevious ? labels.loadingPrevious : labels.loadPrevious}
          </button>
        )}
        {loading ? (
          <Esqueleto nombre={labels.loadingMessages} />
        ) : vacio ? (
          (emptyState ?? <p className={styles["ui-msg-empty"]}>{labels.empty}</p>)
        ) : (
          <>
            {dias.map((dia, indice) => {
              const etiqueta = Number.isNaN(dia.fecha.getTime()) ? "" : etiquetaDelDia(dia.fecha);
              const idEncabezado = `${baseId}-dia-${indice}`;
              return (
                <section
                  key={dia.clave || `sin-dia-${indice}`}
                  className={styles["ui-msg-day"]}
                  aria-labelledby={etiqueta ? idEncabezado : undefined}
                >
                  {etiqueta && (
                    <Encabezado id={idEncabezado} className={styles["ui-msg-day-label"]}>
                      {etiqueta}
                    </Encabezado>
                  )}
                  {dia.rachas.map((racha) => {
                    const primero = racha.mensajes[0];
                    const alias = primero.aliasMostrado;
                    return (
                      <Fragment key={primero.id}>
                        {racha.marcaNuevos && <div className={styles["ui-msg-unread"]}>{labels.unreadDivider}</div>}
                        <div className={cx(styles["ui-msg-streak"], racha.own ? styles["ui-msg-streak-own"] : styles["ui-msg-streak-other"])}>
                          <div className={styles["ui-msg-meta"]}>
                            {showAuthor && !racha.own && alias && <span className={styles["ui-msg-author"]}>{alias}</span>}
                            <time dateTime={primero.creadoEn} className={styles["ui-msg-time"]}>
                              {hora(primero.creadoEn)}
                            </time>
                          </div>
                          {racha.mensajes.map((mensaje, i) => {
                            const auditoria = renderAudit?.(mensaje);
                            return (
                              <Burbuja key={mensaje.id} own={racha.own} ultima={i === racha.mensajes.length - 1}>
                                <span className={styles["ui-msg-body"]}>{mensaje.cuerpo}</span>
                                {renderAttachments?.(mensaje)}
                                {auditoria && <div className={styles["ui-msg-audit"]}>{auditoria}</div>}
                              </Burbuja>
                            );
                          })}
                        </div>
                      </Fragment>
                    );
                  })}
                </section>
              );
            })}
            {pendientes.length > 0 && (
              <div className={cx(styles["ui-msg-streak"], styles["ui-msg-streak-own"])}>
                {pendientes.map((pendiente) => (
                  <Fragment key={pendiente.clientMessageId}>
                    <Burbuja own ultima atenuada>
                      <span className={styles["ui-msg-body"]}>{pendiente.cuerpo}</span>
                    </Burbuja>
                    <div className={cx(styles["ui-msg-delivery"], styles["ui-msg-streak-own"])}>
                      {pendiente.deliveryStatus === "failed" ? (
                        <span className={styles["ui-msg-failed"]} role="alert">
                          {labels.failed}
                          {pendiente.deliveryError ? `: ${pendiente.deliveryError}` : ""}
                          {pendiente.onRetry && (
                            <button type="button" className={styles["ui-msg-retry"]} onClick={pendiente.onRetry}>
                              {labels.retry}
                            </button>
                          )}
                        </span>
                      ) : (
                        <span>{labels.sending}</span>
                      )}
                    </div>
                  </Fragment>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      {sinLeer > 0 && (
        <button
          type="button"
          className={styles["ui-msg-new-messages"]}
          onClick={() => {
            const el = ref.current;
            if (el) el.scrollTop = el.scrollHeight;
            setSinLeer(0);
          }}
        >
          {labels.newMessages(sinLeer)}
        </button>
      )}
    </div>
  );
}
