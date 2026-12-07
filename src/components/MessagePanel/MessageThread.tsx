import { Fragment, useMemo, type ReactNode } from "react";
import { MessageBubble, MessageDayDivider, MessageList, type MessageListProps } from "./MessageList";
import { groupMessages } from "./groupMessages";
import { IntegratedThread, VENTANA_RACHA_MS } from "./IntegratedThread";
import { BUBBLE_LABELS, LIST_LABELS, resolverLabels, type BubbleLabels, type ListLabels } from "./labels";
import type { MensajePendiente, Mensaje } from "./types";
import { etiquetaDia } from "./utils";

export type MessageThreadVariant = "default" | "integrated";

export interface MessageThreadProps
  extends Omit<MessageListProps, "children" | "ultimoEsPropio" | "ultimaSecuencia" | "empty" | "labels"> {
  /**
   * `default` (por defecto): lista con fondo propio, divisores de día y burbujas agrupadas por autor.
   * `integrated`.
   */
  variant?: MessageThreadVariant;
  /** Textos en español. */
  labels?: Partial<ListLabels & BubbleLabels>;
  /** Idioma de las horas y los días. Por defecto: `es-MX`. */
  locale?: string;
  /** Formateador propio de la hora de un mensaje. */
  formatTime?: (iso: string) => string;
  /** Formateador propio del texto del día (`variant="integrated"`). Sustituye a «Hoy», «Ayer» y a la fecha larga. */
  formatDay?: (fecha: Date, ahora: Date) => string;
  /** `variant="integrated"`. */
  groupWindowMs?: number;
  /** `variant="integrated"`: muestra el nombre del otro lado arriba de cada racha. */
  showAuthor?: boolean;
  /** `variant="integrated"`: distancia en px al fondo desde la que se sigue bajando con cada mensaje nuevo. Por defecto: 4 rem. */
  scrollThreshold?: number;
  /** `variant="integrated"`: nivel del encabezado de cada día (`h2` a `h6`). Por defecto: 3. */
  dayHeadingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Mensajes confirmados por el servidor. Se ordenan por `secuencia`, nunca por `creadoEn`. */
  mensajes: Mensaje[];
  /** Si el mensaje lo envió el visor actual (por ejemplo, `actorReal` igual al sujeto). */
  isOwn: (mensaje: Mensaje) => boolean;
  /** Envíos optimistas que aún no tienen `secuencia`. Se quitan cuando llega su `clientMessageId`. */
  pendientes?: MensajePendiente[];
  /** Contenido de auditoría por mensaje (actor real, rol). Solo se muestra si se pasa. */
  renderAudit?: (mensaje: Mensaje) => ReactNode;
  /** Adjuntos ya resueltos por mensaje. */
  renderAttachments?: (mensaje: Mensaje) => ReactNode;
  /** Última `secuencia` leída por el visor. Los mensajes posteriores llevan el divisor "Mensajes nuevos". */
  ultimaSecuenciaLeida?: number;
  /** Sin mensajes ni pendientes, en lugar de la lista vacía por defecto. */
  emptyState?: ReactNode;
}

/** Ordena por `secuencia` ascendente y descarta ids repetidos (se queda la primera aparición). */
function ordenarYDeduplicar(mensajes: Mensaje[]): Mensaje[] {
  const vistos = new Set<string>();
  const unicos = mensajes.filter((m) => {
    if (vistos.has(m.id)) return false;
    vistos.add(m.id);
    return true;
  });
  return [...unicos].sort((a, b) => a.secuencia - b.secuencia);
}

/** Lista de mensajes con agrupación, divisores de día, mensajes nuevos y envíos pendientes. */
export function MessageThread({
  mensajes,
  isOwn,
  pendientes = [],
  renderAudit,
  renderAttachments,
  ultimaSecuenciaLeida,
  labels: labelsPersonalizadas,
  loading = false,
  emptyState,
  variant = "default",
  locale,
  formatTime,
  formatDay,
  groupWindowMs = VENTANA_RACHA_MS,
  showAuthor = false,
  scrollThreshold,
  dayHeadingLevel = 3,
  ...resto
}: MessageThreadProps) {
  const labels = resolverLabels({ ...LIST_LABELS, ...BUBBLE_LABELS }, labelsPersonalizadas);

  const ordenados = useMemo(() => ordenarYDeduplicar(mensajes), [mensajes]);
  const grupos = useMemo(() => groupMessages(ordenados), [ordenados]);

  // Un pendiente se descarta cuando el servidor confirma un mensaje con su mismo clientMessageId.
  const confirmados = new Set(ordenados.map((m) => m.clientMessageId));
  const pendientesVisibles = pendientes.filter((p) => !confirmados.has(p.clientMessageId));

  const ultimo = ordenados[ordenados.length - 1];
  const ultimoEsPropio = pendientesVisibles.length > 0 || (ultimo !== undefined && isOwn(ultimo));
  if (variant === "integrated") {
    return (
      <IntegratedThread
        mensajes={ordenados}
        isOwn={isOwn}
        pendientes={pendientesVisibles}
        labels={labels}
        renderAudit={renderAudit}
        renderAttachments={renderAttachments}
        ultimaSecuenciaLeida={ultimaSecuenciaLeida}
        loading={loading}
        emptyState={emptyState}
        hayMas={resto.hayMas ?? false}
        onCargarAnteriores={resto.onCargarAnteriores}
        loadingPrevious={resto.loadingPrevious ?? false}
        autoScroll={resto.autoScroll ?? true}
        scrollThreshold={scrollThreshold}
        groupWindowMs={groupWindowMs}
        showAuthor={showAuthor}
        locale={locale}
        formatTime={formatTime}
        formatDay={formatDay}
        dayHeadingLevel={dayHeadingLevel}
      />
    );
  }

  const ahora = new Date();

  // Solo el primer mensaje posterior a la última secuencia leída lleva el divisor.
  const primerNuevo = ordenados.find(
    (m) => ultimaSecuenciaLeida !== undefined && m.secuencia > ultimaSecuenciaLeida,
  );
  const vacio = ordenados.length === 0 && pendientesVisibles.length === 0;

  return (
    <MessageList
      {...resto}
      labels={labelsPersonalizadas}
      loading={loading}
      empty={!loading && vacio}
      emptyState={emptyState}
      ultimaSecuencia={ultimo?.secuencia}
      ultimoEsPropio={ultimoEsPropio}
    >
      {grupos.map((grupo, indice) => {
        const primero = grupo.items[0]?.mensaje;
        return (
          <Fragment key={grupo.dia || `sin-dia-${indice}`}>
            {primero && (
              <MessageDayDivider>
                {formatDay
                  ? formatDay(new Date(primero.creadoEn), ahora)
                  : etiquetaDia(
                      new Date(primero.creadoEn),
                      ahora,
                      { today: labels.today, yesterday: labels.yesterday },
                      locale,
                    )}
              </MessageDayDivider>
            )}
            {grupo.items.map(({ mensaje, groupPosition }) => {
              const debeMarcarNuevos = mensaje.id === primerNuevo?.id;
              return (
                <Fragment key={mensaje.id}>
                  {debeMarcarNuevos && <MessageDayDivider>{labels.unreadDivider}</MessageDayDivider>}
                  <MessageBubble
                    mensaje={mensaje}
                    own={isOwn(mensaje)}
                    groupPosition={groupPosition}
                    adjuntos={renderAttachments?.(mensaje)}
                    locale={locale}
                    formatTime={formatTime}
                    labels={labelsPersonalizadas}
                    slotAuditoria={renderAudit?.(mensaje)}
                  />
                </Fragment>
              );
            })}
          </Fragment>
        );
      })}
      {pendientesVisibles.map((pendiente) => (
        <MessageBubble
          key={pendiente.clientMessageId}
          own
          creadoEn={pendiente.creadoEn}
          deliveryStatus={pendiente.deliveryStatus}
          deliveryError={pendiente.deliveryError}
          onRetry={pendiente.onRetry}
          labels={labelsPersonalizadas}
        >
          {pendiente.cuerpo}
        </MessageBubble>
      ))}
    </MessageList>
  );
}
