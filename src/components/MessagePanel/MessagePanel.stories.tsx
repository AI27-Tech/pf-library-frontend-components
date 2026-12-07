import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConversationStatus } from "./ConversationStatus";
import { MessageAttachment } from "./MessageAttachment";
import { MessageComposer } from "./MessageComposer";
import { MessageDock, MessageDockBar, type DockConversation } from "./MessageDock";
import { MessagePanel } from "./MessagePanel";
import { MessageThread } from "./MessageThread";
import { useMessageDock } from "./useMessageDock";
import type { EstadoConversacion, Mensaje, MensajePendiente } from "./types";
import { generarClientMessageId } from "./utils";
import { responsiveStory } from "../../stories/responsiveStory";
import { Inline } from "../Layout";
import { Sidebar, SidebarItem } from "../Sidebar";
import { House, Truck } from "lucide-react";

const meta = {
  title: "Components/MessagePanel",
  component: MessagePanel,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  args: { name: "Central C4" },
} satisfies Meta<typeof MessagePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Actor del visor en las historias. Los mensajes con este `actorReal` se muestran propios. */
const VISOR = "ejecutivo-ana";

const hace = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString();

function mensaje(
  secuencia: number,
  cuerpo: string,
  minutos: number,
  extra: Partial<Mensaje> = {},
): Mensaje {
  return {
    id: `m-${secuencia}`,
    conversacionId: "conv-1",
    secuencia,
    clientMessageId: `cmid-${secuencia}`,
    audienciaAutor: "Interno",
    aliasMostrado: "Central C4",
    cuerpo,
    creadoEn: hace(minutos),
    actorReal: "otro-operador",
    ...extra,
  };
}

const propio = (secuencia: number, cuerpo: string, minutos: number, extra: Partial<Mensaje> = {}): Mensaje =>
  mensaje(secuencia, cuerpo, minutos, { actorReal: VISOR, aliasMostrado: "Yo", rolAlEnviar: "ejecutivo", ...extra });

const isOwn = (m: Mensaje) => m.actorReal === VISOR;

const hilo: Mensaje[] = [
  mensaje(1, "Unidad TTR-8821 entrando a Arco Norte.", 42, { aliasMostrado: "Central C4", audienciaAutor: "Cliente" }),
  mensaje(2, "Confirmado, escolta enlazada.", 41),
  mensaje(3, "Llegamos a la caseta 3.", 12),
  propio(4, "Recibido. Sigue el enlace.", 11),
  propio(5, "Cualquier cambio avísame.", 10),
  propio(6, "Ok, gracias.", 2),
];

/** Estado mínimo para que la conversación de demo responda a los envíos. */
function useConversacion(inicial: Mensaje[]) {
  const [mensajes, setMensajes] = useState(inicial);
  const enviar = (cuerpo: string) => {
    setMensajes((prev) => [
      ...prev,
      propio(prev.length + 1, cuerpo, 0),
    ]);
  };
  return { mensajes, enviar };
}

function Compositor({
  onSend,
  estado = "abierta",
  sending = false,
  maxLength,
  onAttach,
}: {
  onSend: (cuerpo: string) => void;
  estado?: EstadoConversacion;
  sending?: boolean;
  maxLength?: number;
  onAttach?: () => void;
}) {
  const [borrador, setBorrador] = useState("");
  return (
    <MessageComposer
      value={borrador}
      onChange={setBorrador}
      onSend={(envio) => {
        onSend(envio.cuerpo);
        setBorrador("");
      }}
      estadoConversacion={estado}
      sending={sending}
      maxLength={maxLength}
      onAttach={onAttach}
    />
  );
}

/** Panel con hilo y compositor funcionales, sin estado externo. */
function PanelDemo(
  props: Partial<ComponentProps<typeof MessagePanel>> & {
    inicial?: Mensaje[];
    estado?: EstadoConversacion;
    adjuntos?: (mensaje: Mensaje) => ReactNode;
  },
) {
  const { inicial = hilo, estado = "abierta", adjuntos, ...resto } = props;
  const { mensajes, enviar } = useConversacion(inicial);
  return (
    <MessagePanel
      name="Central C4"
      subtitle="Viaje 1042"
      avatar={{ name: "Central C4" }}
      presence="online"
      {...resto}
      composer={
        <Compositor onSend={enviar} estado={estado} maxLength={500} />
      }
    >
      <MessageThread mensajes={mensajes} isOwn={isOwn} ultimaSecuenciaLeida={4} renderAttachments={adjuntos} />
    </MessagePanel>
  );
}

/** Panel expandido con el hilo completo. */
export const Abierto: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 16, bottom: 0 }}>
      <PanelDemo />
    </div>
  ),
};

/** Minimizado: solo queda la barra de encabezado. */
export const Minimizado: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 16, bottom: 0 }}>
      <PanelDemo defaultOpen={false} />
    </div>
  ),
};

/** Controlado: el estado `open` lo guarda el consumidor. */
export const Controlado: Story = {
  render: () => {
    const [abierto, setAbierto] = useState(true);
    return (
      <div style={{ position: "fixed", right: 16, bottom: 0, display: "grid", gap: 8 }}>
        <button type="button" onClick={() => setAbierto((v) => !v)}>
          Cambiar desde fuera ({abierto ? "abierto" : "minimizado"})
        </button>
        <PanelDemo open={abierto} onOpenChange={setAbierto} />
      </div>
    );
  },
};

/** Barra de herramientas y aviso de estado, con `toolbar` y `notice`. */
export const ConToolbarYAviso: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 16, bottom: 0 }}>
      <PanelDemo
        toolbar={<button type="button">Reclamar</button>}
        notice={<span>Otro ejecutivo tiene el reclamo. Espera a que lo libere.</span>}
      />
    </div>
  ),
};

/** Sin permiso de escritura: el campo queda deshabilitado con el texto de solo lectura. */
export const SoloLectura: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 16, bottom: 0 }}>
      <PanelDemo
        estado="solo_lectura"
        toolbar={<ConversationStatus estado="solo_lectura" reclamadaPor="Ana Ruiz" />}
      />
    </div>
  ),
};

/** Conversación cerrada: lectura sin escritura. */
export const Cerrada: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 16, bottom: 0 }}>
      <PanelDemo
        estado="cerrada"
        toolbar={<ConversationStatus estado="cerrada" reclamadaPor={null} atendida />}
      />
    </div>
  ),
};

/** Carga inicial: esqueletos en lugar del hilo. */
export const Cargando: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 16, bottom: 0 }}>
      <MessagePanel name="Central C4">
        <MessageThread mensajes={[]} isOwn={isOwn} loading />
      </MessagePanel>
    </div>
  ),
};

/** Sin mensajes: texto de lista vacía por defecto. */
export const Vacio: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 16, bottom: 0 }}>
      <MessagePanel name="Central C4">
        <MessageThread mensajes={[]} isOwn={isOwn} />
      </MessagePanel>
    </div>
  ),
};

/** Envíos en curso y fallidos, con reintento. */
export const MensajesFallidosYEnviando: Story = {
  render: () => {
    const pendientes: MensajePendiente[] = [
      { clientMessageId: generarClientMessageId(), cuerpo: "Revisa la caseta 4", creadoEn: hace(0), deliveryStatus: "sending" },
      {
        clientMessageId: generarClientMessageId(),
        cuerpo: "Confirma la hora de salida",
        creadoEn: hace(0),
        deliveryStatus: "failed",
        deliveryError: "Sin conexión",
        onRetry: () => undefined,
      },
    ];
    return (
      <div style={{ position: "fixed", right: 16, bottom: 0 }}>
        <MessagePanel name="Central C4" composer={<Compositor onSend={() => undefined} sending />}>
          <MessageThread mensajes={hilo} isOwn={isOwn} pendientes={pendientes} />
        </MessagePanel>
      </div>
    );
  },
};

/** Adjuntos con los tres estados: listo, subiendo y con error. */
export const ConAdjuntos: Story = {
  render: () => {
    const adjuntos: Mensaje[] = [
      propio(1, "Manifiesto de carga adjunto.", 5),
      mensaje(2, "Foto del sello.", 4, { actorReal: "otro-operador" }),
    ];
    return (
      <div style={{ position: "fixed", right: 16, bottom: 0 }}>
        <MessagePanel name="Central C4" composer={<Compositor onSend={() => undefined} />}>
          <MessageThread
            mensajes={adjuntos}
            isOwn={isOwn}
            renderAttachments={(m) =>
              m.secuencia === 1 ? (
                <MessageAttachment nombre="manifiesto-carga.pdf" tamano={248_000} tipoMedio="application/pdf" onOpen={() => undefined} />
              ) : (
                <>
                  <MessageAttachment nombre="sello.jpg" tamano={1_400_000} tipoMedio="image/jpeg" estado="uploading" />
                  <MessageAttachment nombre="video.mp4" tamano={52_000_000} tipoMedio="video/mp4" estado="error" />
                </>
              )
            }
          />
        </MessagePanel>
      </div>
    );
  },
};

/** Auditoría por mensaje, visible solo cuando el consumidor la pasa. */
export const ConAuditoria: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 16, bottom: 0 }}>
      <MessagePanel name="Central C4">
        <MessageThread
          mensajes={hilo}
          isOwn={isOwn}
          renderAudit={(m) => (m.rolAlEnviar ? `${m.rolAlEnviar} · ${m.actorReal}` : null)}
        />
      </MessagePanel>
    </div>
  ),
};

/** Cadena de 500 caracteres sin espacios: fuerza el desborde si la burbuja no parte el texto. */
const CADENA_500 = "ABCDEFGHIJ".repeat(50);

const burbujasMobile: Mensaje[] = [
  mensaje(1, CADENA_500, 6, { aliasMostrado: "Central C4", audienciaAutor: "Cliente" }),
  propio(2, CADENA_500, 5),
  mensaje(3, "Adjunto el reporte final.", 4),
];

const bubbleMobileStory: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 0, bottom: 0 }}>
      <MessagePanel name="Central C4">
        <MessageThread
          mensajes={burbujasMobile}
          isOwn={isOwn}
          renderAttachments={(m) =>
            m.secuencia === 2 ? (
              <MessageAttachment
                nombre="reporte-de-evidencia-viaje-VJ-2026-000481-cierre-final.pdf"
                tamano={248_000}
                tipoMedio="application/pdf"
                onOpen={() => undefined}
              />
            ) : null
          }
        />
      </MessagePanel>
    </div>
  ),
};

/** Móvil: burbujas con cadena de 500 caracteres y adjunto con nombre largo. Las burbujas no pasan del 85 % del ancho. */
export const BubbleMobile: Story = responsiveStory("mobile", bubbleMobileStory);

/** Borrador largo (cerca del límite de 500) con adjuntos pendientes: uno subiendo y uno con error. */
function ComposerMobileDemo() {
  const [borrador, setBorrador] = useState(
    "Confirmo la salida de la unidad TTR-8821 desde la caseta 3 a las 14:30. Llevamos sello verificado y custodio a bordo. ".repeat(4),
  );
  return (
    <MessagePanel
      name="Central C4"
      composer={
        <>
          <Inline gap={2}>
            <MessageAttachment nombre="sello-caseta-3.jpg" tamano={1_400_000} tipoMedio="image/jpeg" estado="uploading" />
            <MessageAttachment nombre="video-descarga.mp4" tamano={52_000_000} tipoMedio="video/mp4" estado="error" />
          </Inline>
          <MessageComposer
            value={borrador}
            onChange={setBorrador}
            onSend={() => setBorrador("")}
            maxLength={500}
            onAttach={() => undefined}
          />
        </>
      }
    >
      <MessageThread mensajes={hilo} isOwn={isOwn} />
    </MessagePanel>
  );
}

const composerMobileStory: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 0, bottom: 0 }}>
      <ComposerMobileDemo />
    </div>
  ),
};

/** Móvil: compositor con borrador largo, contador y adjuntos pendientes, anclado abajo. */
export const ComposerMobile: Story = responsiveStory("mobile", composerMobileStory);

/**
 * Hilo de 22 mensajes. La antigüedad recorre los días sin seguir el orden de `secuencia`
 * (paso de 7 sobre 22 posiciones), así que `creadoEn` queda desordenado a propósito.
 */
const hiloMovil: Mensaje[] = Array.from({ length: 22 }, (_, i) => {
  const secuencia = i + 1;
  const minutos = ((i * 7) % 22) * 200 + 5;
  const cuerpo = `Mensaje ${secuencia}: reporte de la unidad TTR-8821 en el punto de control ${secuencia}.`;
  return i % 3 === 1 ? propio(secuencia, cuerpo, minutos) : mensaje(secuencia, cuerpo, minutos);
});

const threadMobileStory: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 0, bottom: 0 }}>
      <MessagePanel name="Central C4">
        <MessageThread mensajes={hiloMovil} isOwn={isOwn} ultimaSecuenciaLeida={15} />
      </MessagePanel>
    </div>
  ),
};

/** Móvil: hilo de 22 mensajes en varios días, con `creadoEn` desordenado respecto a `secuencia`. */
export const ThreadMobile: Story = responsiveStory("mobile", threadMobileStory);

/** Panel de un viaje con hilo largo, compositor y un adjunto. Es la misma vista en móvil y en tablet. */
const panelViajeStory: Story = {
  render: () => (
    <div style={{ position: "fixed", right: 0, bottom: 0 }}>
      <PanelDemo
        subtitle="Viaje 1042"
        inicial={hiloMovil}
        adjuntos={(m) =>
          m.secuencia === 3 ? (
            <MessageAttachment
              nombre="bitacora-unidad-TTR-8821.pdf"
              tamano={248_000}
              tipoMedio="application/pdf"
              onOpen={() => undefined}
            />
          ) : null
        }
      />
    </div>
  ),
};

/** Móvil: el panel ocupa toda la pantalla; el compositor queda visible sobre el teclado. */
export const Mobile: Story = responsiveStory("mobile", panelViajeStory);

/** Tablet: el mismo panel en 768 px, con su tamaño de ventana flotante. */
export const Tablet: Story = responsiveStory("tablet", panelViajeStory);

/** Ancho angosto: el panel ocupa lo que haya disponible. */
export const VistaAngosta: Story = {
  render: () => (
    <div style={{ width: 340, height: 520, position: "fixed", right: 0, bottom: 0 }}>
      <PanelDemo />
    </div>
  ),
};

/* ── Muelle ─────────────────────────────────────────────────────────────── */

const conversacionesDemo = [
  "Central C4",
  "Despacho Bajío",
  "Escolta 07",
  "Escolta 12",
  "Operación Norte",
  "Cliente Logística",
];

function MuelleDemo({ total, capacidad = 3 }: { total: number; capacidad?: number }) {
  const nombres = conversacionesDemo.slice(0, total);
  const dock = useMessageDock({ maxPanels: capacidad });
  const [mensajes, setMensajes] = useState<Record<string, Mensaje[]>>(
    Object.fromEntries(nombres.map((n, i) => [`c${i}`, [mensaje(1, `Mensaje de prueba en ${n}`, 4 + i)]])),
  );

  // Al montar se abren todas, para que el muelle muestre el overflow.
  useEffect(() => {
    [...nombres.keys()].reverse().forEach((i) => dock.open(`c${i}`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filas: DockConversation[] = nombres.map((n, i) => ({
    id: `c${i}`,
    name: n,
    preview: `Mensaje de prueba en ${n}`,
    lastMessageAt: hace(4 + i),
    unread: i < 2,
  }));

  const porId = (id: string) => nombres[Number(id.slice(1))];
  const panelesAbiertos = dock.panels.map((p) => ({ ...p, nombre: porId(p.id) }));
  const enOverflow = dock.overflow.map((id) => ({ id, nombre: porId(id) }));

  return (
    <div style={{ height: 520, padding: "1rem", color: "var(--ui-color-text-muted)" }}>
      Área de la app. Las conversaciones se anclan abajo a la derecha.
      <MessageDock
        overflowCount={enOverflow.length}
        overflow={enOverflow.map((c) => (
          <button key={c.id} type="button" onClick={() => dock.open(c.id)} style={{ padding: 8, textAlign: "left" }}>
            {c.nombre}
          </button>
        ))}
        bar={
          <MessageDockBar
            open={dock.barOpen}
            onToggle={dock.toggleBar}
            unreadCount={filas.filter((f) => f.unread).length}
            conversations={filas}
            onSelect={(id) => dock.open(id)}
          />
        }
      >
        {panelesAbiertos.map((p) => (
          <MessagePanel
            key={p.id}
            name={p.nombre}
            open={!p.minimized}
            onOpenChange={() => dock.toggle(p.id)}
            onClose={() => dock.close(p.id)}
            composer={
              <Compositor
                onSend={(cuerpo) =>
                  setMensajes((prev) => ({
                    ...prev,
                    [p.id]: [...(prev[p.id] ?? []), propio((prev[p.id]?.length ?? 0) + 1, cuerpo, 0)],
                  }))
                }
              />
            }
          >
            <MessageThread mensajes={mensajes[p.id] ?? []} isOwn={isOwn} />
          </MessagePanel>
        ))}
      </MessageDock>
    </div>
  );
}

/** Muelle con una conversación abierta. */
export const Muelle1: Story = {
  render: () => <MuelleDemo total={1} />,
};

/** Muelle con tres conversaciones, todas caben. */
export const Muelle3: Story = {
  render: () => <MuelleDemo total={3} />,
};

/** Muelle con seis conversaciones: tres visibles y el resto en el chip "+N". */
export const Muelle6: Story = {
  render: () => <MuelleDemo total={6} />,
};

/** Barra de mensajería con no leídos y vista previa, sin muelle. */
export const BarraConNoLeidos: Story = {
  render: () => {
    const conversaciones: DockConversation[] = [
      { id: "a", name: "Central C4", preview: "Confirmado, escolta enlazada.", lastMessageAt: hace(3), unread: true },
      { id: "b", name: "Despacho Bajío", preview: "¿Estatus de la ruta 12?", lastMessageAt: hace(70), unread: false },
    ];
    return (
      <div style={{ position: "fixed", right: 16, bottom: 0 }}>
        <MessageDockBar open unreadCount={1} conversations={conversaciones} />
      </div>
    );
  },
};

/* ── Muelle en móvil y tablet: un panel expandido, el resto en la barra ───── */

/**
 * Muelle con cuatro conversaciones y un borrador en cada una. Los borradores viven en el
 * demo, no en el panel, así que sobreviven cuando el panel pasa a overflow.
 */
function DockDemo({ total = 4 }: { total?: number }) {
  const nombres = conversacionesDemo.slice(0, total);
  const dock = useMessageDock();
  const [borradores, setBorradores] = useState<Record<string, string>>(() =>
    Object.fromEntries(nombres.map((n, i) => [`c${i}`, `Borrador pendiente para ${n}`])),
  );
  const [mensajes, setMensajes] = useState<Record<string, Mensaje[]>>(() =>
    Object.fromEntries(nombres.map((n, i) => [`c${i}`, [mensaje(1, `Mensaje de prueba en ${n}`, 4 + i)]])),
  );

  // Abre solo la primera conversación; el resto queda en la barra hasta que el usuario la elija.
  useEffect(() => {
    dock.open("c0");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filas: DockConversation[] = nombres.map((n, i) => ({
    id: `c${i}`,
    name: n,
    preview: `Mensaje de prueba en ${n}`,
    lastMessageAt: hace(4 + i),
    unread: i === 1,
  }));

  const porId = (id: string) => nombres[Number(id.slice(1))];
  const enOverflow = dock.overflow.map((id) => ({ id, nombre: porId(id) }));

  return (
    <main style={{ height: 520, padding: "1rem", color: "var(--ui-color-text-muted)" }}>
      Área de la app. Las conversaciones se anclan abajo a la derecha.
      <MessageDock
        overflowCount={enOverflow.length}
        overflow={enOverflow.map((c) => (
          <button key={c.id} type="button" onClick={() => dock.open(c.id)} style={{ padding: 8, textAlign: "left" }}>
            {c.nombre}
          </button>
        ))}
        bar={
          <MessageDockBar
            open={dock.barOpen}
            onToggle={dock.toggleBar}
            unreadCount={filas.filter((f) => f.unread).length}
            conversations={filas}
            onSelect={(id) => dock.open(id)}
          />
        }
      >
        {dock.panels.map((p) => (
          <MessagePanel
            key={p.id}
            name={porId(p.id)}
            open={!p.minimized}
            onOpenChange={() => dock.toggle(p.id)}
            onClose={() => dock.close(p.id)}
            composer={
              <MessageComposer
                value={borradores[p.id] ?? ""}
                onChange={(valor) => setBorradores((prev) => ({ ...prev, [p.id]: valor }))}
                onSend={(envio) => {
                  setMensajes((prev) => ({
                    ...prev,
                    [p.id]: [...(prev[p.id] ?? []), propio((prev[p.id]?.length ?? 0) + 1, envio.cuerpo, 0)],
                  }));
                  setBorradores((prev) => ({ ...prev, [p.id]: "" }));
                }}
                maxLength={500}
              />
            }
          >
            <MessageThread mensajes={mensajes[p.id] ?? []} isOwn={isOwn} />
          </MessagePanel>
        ))}
      </MessageDock>
    </main>
  );
}

const dockMobileStory: Story = {
  render: () => <DockDemo total={4} />,
};

/** Móvil: cuatro conversaciones con borrador. Al abrir una segunda, la primera se minimiza y su borrador se conserva. */
export const DockMobile: Story = responsiveStory("mobile", dockMobileStory);

const dockTabletStory: Story = {
  render: () => <DockDemo total={4} />,
};

/** Tablet: un panel expandido y el resto como pestañas en la barra. */
export const DockTablet: Story = responsiveStory("tablet", dockTabletStory);

// ─────────────────────────────────────────────────────────────────────────────
// Panel flotante (variant="floating")
// ─────────────────────────────────────────────────────────────────────────────

/** Página de ejemplo: barra flotante, contenido y panel flotante son hermanos en un flex en fila. */
function PaginaFlotante(props: Partial<ComponentProps<typeof MessagePanel>>) {
  const [barraContraida, setBarraContraida] = useState(true);
  return (
    <div style={{ display: "flex", minHeight: "100dvh" }}>
      <Sidebar
        variant="floating"
        aria-label="Principal"
        header={<strong>AI27</strong>}
        collapsed={barraContraida}
        onToggleCollapse={() => setBarraContraida((valor) => !valor)}
      >
        <SidebarItem icon={<House />} label="Inicio" active>Inicio</SidebarItem>
        <SidebarItem icon={<Truck />} label="Viajes">Viajes</SidebarItem>
      </Sidebar>
      <main style={{ flex: 1, minWidth: 0, padding: "var(--ui-space-5)" }}>
        Contenido de la página: el panel de mensajes empuja este contenido cuando es una columna.
      </main>
      <PanelDemo variant="floating" {...props} />
    </div>
  );
}

/**
 * Panel flotante en una página de dos columnas, junto a la barra flotante. `collapsedAs`, `anchor` y
 * `unreadCount` se cambian desde los controles. Cambia el tema desde la barra de Storybook.
 */
export const Flotante: Story = {
  args: { variant: "floating", collapsedAs: "auto", anchor: "bottom", unreadCount: 0 },
  argTypes: {
    collapsedAs: { control: "inline-radio", options: ["auto", "column", "bubble"] },
    anchor: { control: "inline-radio", options: ["top", "bottom"] },
    unreadCount: { control: { type: "number", min: 0 } },
  },
  render: (args) => (
    <PaginaFlotante collapsedAs={args.collapsedAs} anchor={args.anchor} unreadCount={args.unreadCount} />
  ),
};

/** Contraído como franja de 72 px con mensajes sin leer. El botón va al inicio (`anchor="top"`) o al final. */
export const FlotanteFranja: Story = {
  render: () => <PaginaFlotante defaultOpen={false} anchor="top" unreadCount={3} />,
};

/** Contraído como burbuja: no ocupa lugar. Arriba con 1 mensaje y abajo con 10 (se muestra "9+"). */
export const FlotanteBurbujas: Story = {
  render: () => (
    <div style={{ minHeight: "100dvh", padding: "var(--ui-space-5)" }}>
      La burbuja flota a 16 px del borde derecho y no ocupa lugar.
      <PanelDemo variant="floating" collapsedAs="bubble" defaultOpen={false} anchor="top" unreadCount={1} name="Arriba" />
      <PanelDemo variant="floating" collapsedAs="bubble" defaultOpen={false} anchor="bottom" unreadCount={10} name="Abajo" />
    </div>
  ),
};

const flotanteHojaStory: Story = {
  render: () => <PaginaFlotante defaultOpen />,
};

/** A 768 px la hoja se superpone al contenido, sin velo: la página se sigue leyendo y pulsando. Escape la cierra. */
export const FlotanteHoja: Story = responsiveStory("tablet", flotanteHojaStory);

// ─────────────────────────────────────────────────────────────────────────────
// variant="integrated": hilo y compositor sin fondo, bordes ni divisores propios
// ─────────────────────────────────────────────────────────────────────────────
const dia9 = (h: number, min: number) => new Date(2026, 10, 9, h, min).toISOString();
const hiloIntegrado: Mensaje[] = [
  mensaje(1, "Buenas tardes. Les escribo para informar que el operador reportó una demora en la caseta de peaje y que el cliente final pidió adelantar la ventana de entrega.\n\nPor favor confirmen si la patrulla puede acompañar a la unidad hasta el almacén de destino.", 0, {
    creadoEn: dia9(8, 5),
    actorReal: VISOR,
  }),
  mensaje(2, "Recibido. Aquí está el comprobante: https://ejemplo.test/comprobantes/2026/11/09/verificacion-de-ruta-y-ventana-de-entrega-0123456789abcdefghijklmnopqrstuvwxyz", 0, {
    creadoEn: dia9(8, 20),
  }),
  mensaje(3, "Confirmado, la patrulla sale en 10 minutos.", 0, { creadoEn: dia9(8, 22) }),
  mensaje(4, "Les aviso al llegar.", 0, { creadoEn: dia9(8, 23) }),
  mensaje(5, "Perfecto, gracias.", 0, { creadoEn: dia9(8, 31), actorReal: VISOR }),
];

/** Conversación completa con el hilo y el compositor integrados dentro de una sola tarjeta. */
function ConversacionIntegrada({
  inicial = hiloIntegrado,
  estado = "abierta",
  loading = false,
  hayMas = true,
  showAuthor = false,
  alto = "32rem",
}: {
  inicial?: Mensaje[];
  estado?: EstadoConversacion;
  loading?: boolean;
  hayMas?: boolean;
  showAuthor?: boolean;
  alto?: string;
}) {
  const [mensajes, setMensajes] = useState(inicial);
  const [borrador, setBorrador] = useState("");
  const [pendientes, setPendientes] = useState<MensajePendiente[]>([]);
  const [cargando, setCargando] = useState(false);
  return (
    <section
      aria-label="Conversación"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--ui-space-3)",
        height: alto,
        padding: "var(--ui-space-4)",
        borderRadius: "var(--ui-radius-2xl)",
        backgroundColor: "var(--ui-color-surface-container)",
        color: "var(--ui-color-text)",
        boxSizing: "border-box",
      }}
    >
      <header>
        <strong>AI27 Operaciones</strong>
        <div style={{ color: "var(--ui-color-text-muted)", fontSize: "var(--ui-font-size-md)" }}>viaje-9</div>
      </header>
      <MessageThread
        variant="integrated"
        mensajes={mensajes}
        isOwn={isOwn}
        pendientes={pendientes}
        loading={loading}
        hayMas={hayMas}
        loadingPrevious={cargando}
        showAuthor={showAuthor}
        onCargarAnteriores={() => {
          setCargando(true);
          setTimeout(() => {
            const menor = Math.min(...mensajes.map((m) => m.secuencia));
            setMensajes((prev) => [
              mensaje(menor - 2, "Mensaje anterior.", 0, { creadoEn: new Date(2026, 10, 8, 17, 0).toISOString() }),
              mensaje(menor - 1, "Otro mensaje anterior.", 0, { creadoEn: new Date(2026, 10, 8, 17, 2).toISOString() }),
              ...prev,
            ]);
            setCargando(false);
          }, 600);
        }}
      />
      <MessageComposer
        variant="integrated"
        value={borrador}
        onChange={setBorrador}
        estadoConversacion={estado}
        disabled={loading}
        onSend={(envio) => {
          setBorrador("");
          const pendiente: MensajePendiente = {
            clientMessageId: envio.clientMessageId,
            cuerpo: envio.cuerpo,
            creadoEn: new Date().toISOString(),
            deliveryStatus: "sending",
          };
          setPendientes((p) => [...p, pendiente]);
          setTimeout(() => {
            setPendientes((p) => p.filter((x) => x.clientMessageId !== envio.clientMessageId));
            setMensajes((prev) => [
              ...prev,
              propio(Math.max(...prev.map((m) => m.secuencia)) + 1, envio.cuerpo, 0, {
                clientMessageId: envio.clientMessageId,
              }),
            ]);
          }, 1000);
        }}
      />
    </section>
  );
}

export const Integrada: Story = {
  render: () => <ConversacionIntegrada />,
  decorators: [(Historia) => <div style={{ maxWidth: "26rem", padding: "1rem" }}><Historia /></div>],
};

export const IntegradaCargando: Story = {
  render: () => <ConversacionIntegrada loading />,
  decorators: [(Historia) => <div style={{ maxWidth: "26rem", padding: "1rem" }}><Historia /></div>],
};

export const IntegradaVacia: Story = {
  render: () => <ConversacionIntegrada inicial={[]} hayMas={false} />,
  decorators: [(Historia) => <div style={{ maxWidth: "26rem", padding: "1rem" }}><Historia /></div>],
};

export const IntegradaConAutor: Story = {
  render: () => (
    <ConversacionIntegrada
      showAuthor
      inicial={[
        ...hiloIntegrado.slice(0, 2),
        mensaje(3, "Soy Luis, de monitoreo.", 0, { creadoEn: dia9(8, 22), aliasMostrado: "Luis (monitoreo)", actorReal: "luis" }),
        ...hiloIntegrado.slice(4),
      ]}
    />
  ),
  decorators: [(Historia) => <div style={{ maxWidth: "26rem", padding: "1rem" }}><Historia /></div>],
};

export const CompositorIntegrado: Story = {
  render: () => {
    const [valor, setValor] = useState("Primera línea\nSegunda línea\nTercera línea\nCuarta línea\nQuinta línea\nSexta línea\nSéptima línea");
    return (
      <div style={{ maxWidth: "26rem", padding: "1rem" }}>
        <MessageComposer variant="integrated" value={valor} onChange={setValor} onSend={() => setValor("")} onAttach={() => undefined} maxLength={200} />
      </div>
    );
  },
};
