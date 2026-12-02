import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Activity, Clock, Radio, Route, ShieldCheck, Truck, TriangleAlert } from "lucide-react";
import { Stat, StatGroup } from "./Stat";
import { Grid } from "../Layout";
import { responsiveStory } from "../../stories/responsiveStory";
import { LONG_NUMBER } from "../../stories/responsiveFixtures";

const meta = {
  title: "Components/Stat",
  component: Stat,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Solo valor. */
export const Basic: Story = {
  args: { label: "Viajes activos", value: "24" },
};

/** Con icono y texto de apoyo. */
export const WithIconAndHelp: Story = {
  args: {
    label: "Unidades en ruta",
    value: "18",
    icon: <Truck />,
    helpText: "De 22 unidades asignadas",
  },
};

/** Tendencia al alza: en verde. */
export const TrendUp: Story = {
  args: {
    label: "Viajes cerrados",
    value: "312",
    trend: { direction: "up", value: "+12 %" },
  },
};

/** Tendencia a la baja: en rojo. */
export const TrendDown: Story = {
  args: {
    label: "Viajes cerrados",
    value: "280",
    trend: { direction: "down", value: "-6 %" },
  },
};

/** Sin cambio: en color atenuado. */
export const TrendFlat: Story = {
  args: {
    label: "Incidencias",
    value: "0",
    trend: { direction: "flat", value: "Sin cambio" },
  },
};

/** Con `invertTrend`, subir se ve en rojo: por ejemplo, un tiempo de respuesta. */
export const InvertedTrend: Story = {
  args: {
    label: "Tiempo de respuesta",
    value: "14 min",
    icon: <Clock />,
    trend: { direction: "up", value: "+3 min" },
    invertTrend: true,
    helpText: "Promedio de la semana",
  },
};

/** Estado de carga con esqueletos. */
export const Loading: Story = {
  args: { label: "Viajes activos", value: "", loading: true },
};

/** Varias métricas en una rejilla. */
export const Group: Story = {
  args: { label: "Viajes activos", value: "24" },
  render: () => (
    <Grid minItemWidth="12rem" gap={3} style={{ maxWidth: 720 }}>
      <Stat label="Viajes activos" value="24" trend={{ direction: "up", value: "+3" }} />
      <Stat label="Unidades" value="18" trend={{ direction: "flat", value: "0" }} />
      <Stat label="Incidencias" value="2" trend={{ direction: "down", value: "-1" }} invertTrend />
    </Grid>
  ),
};

const mobileStory: Story = {
  args: { label: "Viajes activos", value: LONG_NUMBER },
  render: (args) => (
    <main>
      <Grid columns={2} gap={3}>
        <Stat
          {...args}
          trend={{ direction: "up", value: "+12 %" }}
          helpText="Respecto al mes anterior"
        />
        <Stat
          label="Tiempo de respuesta"
          value="14 min"
          trend={{ direction: "down", value: "-3 min" }}
          invertTrend
        />
        <Stat label="Unidades en ruta" value="" loading />
      </Grid>
    </main>
  ),
};

/** Móvil: una cifra de 16 dígitos se muestra completa; la tendencia y el estado de carga conservan su forma. */
export const Mobile: Story = responsiveStory("mobile", mobileStory);
// ─────────────────────────────────────────────────────────────────────────────
// Variante gradient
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

/** Ancho fijo para ver cómo responde el grupo a su contenedor. */
function Width({ px, children }: { px: number; children: ReactNode }) {
  return <div style={{ width: px, maxWidth: "none" }}>{children}</div>;
}

/** Mapa tono de la librería. */
const TONES = [
  { tone: "brand", label: "Monitoreos activos", value: 7, icon: <Radio /> },
  { tone: "primary", label: "Viajes del mes", value: 128, icon: <Route /> },
  { tone: "success", label: "Monto asegurado", value: "$18.7 M", icon: <ShieldCheck />, helpText: "En 13 viajes" },
  { tone: "danger", label: "Incidencias actuales", value: 8, icon: <TriangleAlert />, helpText: "5 incidencias · 3 emergencias" },
] as const;

/** Tono de advertencia. */
const WARNING_TONE = { tone: "warning", label: "Entregas por vencer", value: 3, icon: <Clock />, helpText: "En las próximas 24 h" } as const;

const gradientMeta = {
  parameters: { layout: "padded" },
  args: { label: "Monitoreos activos", value: 7, icon: <Radio />, variant: "gradient" as const },
};

/** Un tono predefinido. */
export const Gradient: Story = {
  ...gradientMeta,
  args: { ...gradientMeta.args, tone: "brand", helpText: "En 13 viajes" },
  argTypes: {
    tone: { control: "inline-radio", options: ["brand", "primary", "success", "warning", "danger"] },
    size: { control: "inline-radio", options: [undefined, "lg", "md"] },
    gradientColor: { control: "text" },
  },
  render: (args) => (
    <div style={{ width: 270 }}>
      <Stat {...args} />
    </div>
  ),
};

export const GradientTones: Story = {
  ...gradientMeta,
  render: () => (
    <div style={{ display: "grid", gap: "var(--ui-space-4)" }}>
      {(["dark", "light"] as const).map((theme) => (
        <ThemePanel key={theme} theme={theme}>
          <StatGroup aria-label={`Tonos, tema ${theme}`}>
            {[...TONES, WARNING_TONE].map(({ tone, ...rest }) => (
              <Stat key={tone} variant="gradient" tone={tone} {...rest} />
            ))}
          </StatGroup>
        </ThemePanel>
      ))}
    </div>
  ),
};

export const GradientCustomColor: Story = {
  ...gradientMeta,
  render: () => (
    <div style={{ display: "grid", gap: "var(--ui-space-4)" }}>
      {(["dark", "light"] as const).map((theme) => (
        <ThemePanel key={theme} theme={theme}>
          <StatGroup aria-label={`Colores propios, tema ${theme}`}>
            <Stat variant="gradient" gradientColor="#0ea5e9" icon={<Activity />} label="Celeste" value={42} />
            <Stat variant="gradient" gradientColor="#a855f7" icon={<Activity />} label="Violeta" value={42} />
            <Stat variant="gradient" gradientColor="#facc15" icon={<Activity />} label="Amarillo (claro)" value={42} helpText="Se oscurece para mantener el contraste" />
            <Stat variant="gradient" gradientColor="var(--ui-color-warning)" icon={<Activity />} label="Token del tema" value={42} />
          </StatGroup>
        </ThemePanel>
      ))}
    </div>
  ),
};

/** Con y sin descripción bajo la cifra. */
export const GradientWithAndWithoutDescription: Story = {
  ...gradientMeta,
  render: () => (
    <StatGroup aria-label="Con y sin descripción">
      <Stat variant="gradient" tone="success" icon={<ShieldCheck />} label="Con descripción" value="$18.7 M" size="lg" helpText="En 13 viajes" />
      <Stat variant="gradient" tone="success" icon={<ShieldCheck />} label="Sin descripción" value={7} />
    </StatGroup>
  ),
};

/** Cifra numérica. */
export const GradientFigureSizes: Story = {
  ...gradientMeta,
  render: () => (
    <StatGroup aria-label="Tamaños de cifra">
      <Stat variant="gradient" tone="brand" icon={<Radio />} label="Número: lg por defecto" value={7} />
      <Stat variant="gradient" tone="brand" icon={<Radio />} label="Texto: md por defecto" value="$18.7 M" />
      <Stat variant="gradient" tone="brand" icon={<Radio />} label="Texto forzado a lg" value="$18.7 M" size="lg" />
      <Stat variant="gradient" tone="brand" icon={<Radio />} label="Número forzado a md" value={7} size="md" />
    </StatGroup>
  ),
};

export const GradientLoading: Story = {
  ...gradientMeta,
  render: () => (
    <div style={{ display: "grid", gap: "var(--ui-space-4)" }}>
      {(["dark", "light"] as const).map((theme) => (
        <ThemePanel key={theme} theme={theme}>
          <StatGroup aria-label={`Cargando, tema ${theme}`}>
            {TONES.map(({ tone, label, value }) => (
              <Stat key={tone} variant="gradient" tone={tone} label={label} value={value} loading />
            ))}
          </StatGroup>
        </ThemePanel>
      ))}
    </div>
  ),
};

export const GradientClickable: Story = {
  ...gradientMeta,
  render: () => (
    <StatGroup aria-label="Tarjetas con acción">
      <Stat variant="gradient" tone="brand" icon={<Radio />} label="Monitoreos activos" value={7} onClick={() => alert("Ver monitoreos")} />
      <Stat variant="gradient" tone="danger" icon={<TriangleAlert />} label="Incidencias" value={8} helpText="Toca para abrir" onClick={() => alert("Ver incidencias")} />
    </StatGroup>
  ),
};

const GROUP_CARDS = (
  <>
    {TONES.map(({ tone, ...rest }) => (
      <Stat key={tone} variant="gradient" tone={tone} {...rest} />
    ))}
  </>
);

export const GradientGroupWidths: Story = {
  ...gradientMeta,
  render: () => (
    <div style={{ display: "grid", gap: "var(--ui-space-6)", overflowX: "auto" }}>
      {[1128, 968, 572, 247].map((px) => (
        <div key={px}>
          <p style={{ margin: "0 0 var(--ui-space-2)", color: "var(--ui-color-text-muted)" }}>
            Contenedor de {px} px
          </p>
          <Width px={px}>
            <StatGroup aria-label={`Resumen a ${px} px`}>{GROUP_CARDS}</StatGroup>
          </Width>
        </div>
      ))}
    </div>
  ),
};
