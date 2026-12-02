import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Map as MapIcon, Truck, Users } from "lucide-react";
import { Tab, TabList, TabPanel, Tabs } from "./Tabs";
import { responsiveStory } from "../../stories/responsiveStory";

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No controlado: `defaultValue` fija la pestaña inicial. */
export const Uncontrolled: Story = {
  render: () => (
    <Tabs defaultValue="resumen" style={{ maxWidth: 560 }}>
      <TabList aria-label="Secciones">
        <Tab value="resumen">Resumen</Tab>
        <Tab value="unidades">Unidades</Tab>
        <Tab value="ruta">Ruta</Tab>
      </TabList>
      <TabPanel value="resumen">Contenido del resumen.</TabPanel>
      <TabPanel value="unidades">Contenido de las unidades.</TabPanel>
      <TabPanel value="ruta">Contenido de la ruta.</TabPanel>
    </Tabs>
  ),
};

/** Controlado: el estado vive en el consumidor. */
export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("unidades");
    return (
      <Tabs value={value} onChange={setValue} style={{ maxWidth: 560 }}>
        <TabList aria-label="Secciones">
          <Tab value="resumen">Resumen</Tab>
          <Tab value="unidades">Unidades</Tab>
        </TabList>
        <TabPanel value="resumen">Resumen. Activa: {value}</TabPanel>
        <TabPanel value="unidades">Unidades. Activa: {value}</TabPanel>
      </Tabs>
    );
  },
};

/** Iconos e insignias en las pestañas. */
export const WithIconsAndBadges: Story = {
  render: () => (
    <Tabs defaultValue="unidades" style={{ maxWidth: 560 }}>
      <TabList aria-label="Secciones">
        <Tab value="unidades" icon={<Truck />} badge={4}>Unidades</Tab>
        <Tab value="custodios" icon={<Users />} badge={12}>Custodios</Tab>
        <Tab value="mapa" icon={<MapIcon />}>Mapa</Tab>
      </TabList>
      <TabPanel value="unidades">Cuatro unidades asignadas.</TabPanel>
      <TabPanel value="custodios">Doce custodios disponibles.</TabPanel>
      <TabPanel value="mapa">Vista de mapa.</TabPanel>
    </Tabs>
  ),
};

/** Pestaña deshabilitada: no recibe foco y se omite con las flechas. */
export const WithDisabledTab: Story = {
  render: () => (
    <Tabs defaultValue="resumen" style={{ maxWidth: 560 }}>
      <TabList aria-label="Secciones">
        <Tab value="resumen">Resumen</Tab>
        <Tab value="historial" disabled>Historial</Tab>
        <Tab value="notas">Notas</Tab>
      </TabList>
      <TabPanel value="resumen">Usa las flechas: se salta Historial.</TabPanel>
      <TabPanel value="notas">Notas del viaje.</TabPanel>
    </Tabs>
  ),
};

/** Muchas pestañas: la lista se desplaza en horizontal. */
export const Overflow: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <Tabs defaultValue="p1">
        <TabList aria-label="Secciones">
          {Array.from({ length: 8 }, (_, i) => (
            <Tab key={i} value={`p${i + 1}`}>Pestaña {i + 1}</Tab>
          ))}
        </TabList>
        {Array.from({ length: 8 }, (_, i) => (
          <TabPanel key={i} value={`p${i + 1}`}>Contenido {i + 1}</TabPanel>
        ))}
      </Tabs>
    </div>
  ),
};

const pestanasViaje: Array<[string, string]> = [
  ["resumen", "Resumen"],
  ["bitacora", "Bitácora"],
  ["evidencias", "Evidencias"],
  ["incidencias", "Incidencias"],
  ["unidades", "Unidades"],
  ["custodios", "Custodios"],
  ["operadores", "Operadores"],
  ["cruces", "Cruces"],
  ["paradas", "Paradas"],
  ["estadias", "Estadías"],
  ["documentos", "Documentos"],
  ["cierre", "Cierre"],
];

const mobileStory: Story = {
  render: () => (
    <main>
      <Tabs defaultValue="cierre">
        <TabList aria-label="Secciones del viaje">
          {pestanasViaje.map(([value, label]) => (
            <Tab key={value} value={value}>
              {label}
            </Tab>
          ))}
        </TabList>
        {pestanasViaje.map(([value, label]) => (
          <TabPanel key={value} value={value}>
            Contenido de {label.toLowerCase()} del viaje.
          </TabPanel>
        ))}
      </Tabs>
    </main>
  ),
};

/** Móvil: doce pestañas en una fila que se desplaza; la activa, al final, queda visible al abrir. */
export const Mobile: Story = responsiveStory("mobile", mobileStory);

// ─────────────────────────────────────────────────────────────────────────────
// Variante line, conteo, ranura trailing, foco, activación manual y panel compartido
// ─────────────────────────────────────────────────────────────────────────────

function ThemePanel({ theme, children }: { theme: "dark" | "light"; children: ReactNode }) {
  return (
    <div
      data-theme={theme}
      style={{
        padding: "var(--ui-space-5)",
        background: "var(--ui-color-surface-muted)",
        color: "var(--ui-color-text)",
      }}
    >
      {children}
    </div>
  );
}

function BothThemes({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "grid", gap: "var(--ui-space-4)" }}>
      {(["dark", "light"] as const).map((theme) => (
        <ThemePanel key={theme} theme={theme}>
          {children}
        </ThemePanel>
      ))}
    </div>
  );
}

const filtros: Array<[string, string, number]> = [
  ["todos", "Todos", 15],
  ["solicitado", "Solicitado", 2],
  ["transito", "En tránsito", 7],
  ["entregado", "Entregado", 4],
  ["cerrado", "Cerrado", 2],
];

export const ThinVersion: Story = {
  render: () => {
    const [value, setValue] = useState("todos");
    return (
      <BothThemes>
        <Tabs variant="line" sharedPanel value={value} onChange={setValue}>
          <TabList aria-label="Estado del viaje">
            {filtros.map(([v, label, count]) => (
              <Tab key={v} value={v} count={count}>{label}</Tab>
            ))}
          </TabList>
          <TabPanel>Viajes con el filtro «{value}».</TabPanel>
        </Tabs>
      </BothThemes>
    );
  },
};

export const ThinVersionLoading: Story = {
  render: () => (
    <BothThemes>
      <Tabs variant="line" sharedPanel loading>
        <TabList aria-label="Estado del viaje">
          {filtros.map(([v, label, count]) => (
            <Tab key={v} value={v} count={count}>{label}</Tab>
          ))}
        </TabList>
      </Tabs>
    </BothThemes>
  ),
};
