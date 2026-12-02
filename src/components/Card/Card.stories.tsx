import { HardDrive, ShieldCheck } from "lucide-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, CardHeader, CardBody, CardFooter } from "./Card";
import { Button } from "../Button";
import { responsiveStory } from "../../stories/responsiveStory";
import { LONG_NUMBER, LONG_TOKEN, viaje } from "../../stories/responsiveFixtures";

const meta = {
  title: "Components/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { variant: "outlined", padding: "md" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["outlined", "elevated", "filled", "gradient"],
    },
    tone: {
      control: "inline-radio",
      options: ["brand", "primary", "success", "warning", "danger"],
      description: "Color predefinido. Solo con `variant=\"gradient\"`.",
    },
    gradientColor: {
      control: "text",
      description: "Color principal del degradado (cualquier color CSS). Gana sobre `tone`.",
    },
    padding: {
      control: "inline-radio",
      options: ["none", "sm", "md", "lg"],
    },
  },
  decorators: [
    (Story, context) =>
      // Las Responsive_Story ocupan el viewport; el resto mantiene el ancho fijo de 320 px.
      context.parameters.responsive === true ? (
        <Story />
      ) : (
        <div style={{ width: 320 }}>
          <Story />
        </div>
      ),
  ],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader title="Título de la tarjeta" subtitle="Texto de apoyo" />
      <CardBody>
        Este es el cuerpo de la tarjeta. Úsalo para cualquier contenido que necesites mostrar.
      </CardBody>
    </Card>
  ),
};

export const WithFooter: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader title="Confirmar acción" subtitle="Esto no se puede deshacer" />
      <CardBody>¿Está seguro de que desea eliminar este elemento?</CardBody>
      <CardFooter>
        <Button variant="ghost">Cancelar</Button>
        <Button variant="danger">Eliminar</Button>
      </CardFooter>
    </Card>
  ),
};

export const WithMediaAndAction: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader
        title="Almacenamiento"
        subtitle="72% usado"
        media={<HardDrive />}
        action={<Button size="sm" variant="outline">Gestionar</Button>}
      />
      <CardBody>Estás usando 7.2 GB de tu plan de 10 GB.</CardBody>
    </Card>
  ),
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["outlined", "elevated", "filled"] as const).map((v) => (
        <Card key={v} variant={v}>
          <CardHeader title={v} subtitle="Variante de tarjeta" />
          <CardBody>Contenido para la variante {v}.</CardBody>
        </Card>
      ))}
    </div>
  ),
};

export const Gradient: Story = {
  args: { variant: "gradient", tone: "brand" },
  render: (args) => (
    <Card {...args}>
      <CardHeader title="Monto asegurado" media={<ShieldCheck />} />
      <CardBody>En 13 viajes</CardBody>
    </Card>
  ),
};

export const GradientColors: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--ui-space-4)", width: 640 }}>
      {(["dark", "light"] as const).map((theme) => (
        <div
          key={theme}
          data-theme={theme}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "var(--ui-space-4)",
            padding: "var(--ui-space-5)",
            background: "var(--ui-color-surface-muted)",
            color: "var(--ui-color-text)",
          }}
        >
          {(["brand", "primary", "success", "warning", "danger"] as const).map((tone) => (
            <Card key={tone} variant="gradient" tone={tone}>
              <CardHeader title={tone} media={<ShieldCheck />} />
            </Card>
          ))}
          <Card variant="gradient" gradientColor="#0ea5e9">
            <CardHeader title="#0ea5e9" media={<ShieldCheck />} />
          </Card>
        </div>
      ))}
    </div>
  ),
};

export const Clickable: Story = {
  render: (args) => (
    <Card {...args} onClick={() => alert("Tarjeta clickeada")}>
      <CardHeader title="Tarjeta clickeable" subtitle="Presiona Enter o Espacio" />
      <CardBody>Toda la tarjeta actúa como un botón.</CardBody>
    </Card>
  ),
};

const mobileStory: Story = {
  render: (args) => (
    <main>
      <Card {...args}>
        <CardHeader title={LONG_TOKEN} subtitle={viaje.origen} />
        <CardBody>
          <strong>Cifra de referencia</strong>
          <p>{LONG_NUMBER}</p>
          <p>
            Destino: {viaje.destino}. Estado {viaje.estado}.
          </p>
        </CardBody>
        <CardFooter>
          <Button variant="primary">Ver viaje</Button>
          <Button variant="secondary">Bitácora</Button>
          <Button variant="ghost">Cerrar</Button>
        </CardFooter>
      </Card>
    </main>
  ),
};

/** Móvil: título y cifra largos se parten dentro de la tarjeta, y el pie se apila a todo el ancho. */
export const Mobile: Story = responsiveStory("mobile", mobileStory);

const tabletStory: Story = {
  render: (args) => (
    <main>
      <Card {...args}>
        <CardHeader title={LONG_TOKEN} subtitle={viaje.origen} />
        <CardBody>
          <strong>Cifra de referencia</strong>
          <p>{LONG_NUMBER}</p>
          <p>
            Destino: {viaje.destino}. Estado {viaje.estado}.
          </p>
        </CardBody>
        <CardFooter>
          <Button variant="primary">Ver viaje</Button>
          <Button variant="secondary">Bitácora</Button>
          <Button variant="ghost">Cerrar</Button>
        </CardFooter>
      </Card>
    </main>
  ),
};

/** Tablet: el mismo contenido en 768 px. El pie queda en fila. */
export const Tablet: Story = responsiveStory("tablet", tabletStory);