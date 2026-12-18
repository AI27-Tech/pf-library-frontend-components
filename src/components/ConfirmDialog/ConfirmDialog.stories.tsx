import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConfirmDialog, type ConfirmDialogProps } from "./ConfirmDialog";
import { Button } from "../Button";
import { responsiveStory } from "../../stories/responsiveStory";
import { LONG_TOKEN } from "../../stories/responsiveFixtures";

const meta = {
  title: "Components/ConfirmDialog",
  component: ConfirmDialog,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: {
    open: false,
    onClose: () => {},
    onConfirm: () => {},
    title: "Cerrar viaje",
    message: "El viaje se marcará como cerrado.",
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["normal", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    open: { control: false },
    onClose: { control: false },
    onConfirm: { control: false },
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

const esperar = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Host con un botón que abre el diálogo. `onConfirm` se reemplaza por cada story. */
function Host({ trigger = "Abrir", ...args }: Partial<ConfirmDialogProps> & { trigger?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{trigger}</Button>
      <ConfirmDialog
        title="Cerrar viaje"
        message="El viaje se marcará como cerrado."
        onConfirm={() => {}}
        {...args}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export const Normal: Story = {
  render: () => <Host />,
};

export const Danger: Story = {
  render: () => (
    <Host
      trigger="Desactivar usuario"
      variant="danger"
      title="Desactivar usuario"
      message="La persona perderá el acceso en un máximo de 30 segundos."
      confirmLabel="Desactivar"
      size="sm"
    />
  ),
};

export const TextosPersonalizados: Story = {
  render: () => (
    <Host
      title="Devolver conversación"
      message="La conversación volverá a la bandeja del equipo."
      confirmLabel="Devolver"
      cancelLabel="Volver"
    />
  ),
};

/** La promesa tarda 3 s: botones bloqueados y sin cierre por Escape, overlay ni ×. */
export const Enviando: Story = {
  render: () => <Host onConfirm={() => esperar(3000)} />,
};

/** Rechazo sin `errorMessage`: texto genérico. */
export const ErrorGenerico: Story = {
  render: () => <Host onConfirm={() => Promise.reject(new Error("detalle técnico que no se muestra"))} />,
};

export const ErrorConMensaje: Story = {
  render: () => (
    <Host
      errorMessage="No se pudo cerrar el viaje."
      onConfirm={() => Promise.reject(new Error("detalle técnico que no se muestra"))}
    />
  ),
};

/** Falla la primera vez y funciona al reintentar. */
export const ReintentoExitoso: Story = {
  render: () => {
    let intentos = 0;
    return (
      <Host
        onConfirm={async () => {
          await esperar(600);
          intentos += 1;
          if (intentos === 1) throw new Error("falla simulada");
        }}
      />
    );
  },
};

export const MensajeLargo: Story = {
  render: () => (
    <Host
      variant="danger"
      title={`Eliminar el registro ${LONG_TOKEN}`}
      message={
        <>
          <p>
            Se eliminarán todas las paradas, incidencias y mensajes asociados al viaje. Esta acción no se puede
            deshacer y el historial dejará de estar disponible para el cliente. {LONG_TOKEN}
          </p>
          <p>Revisa que el viaje correcto esté seleccionado antes de continuar.</p>
        </>
      }
      confirmLabel="Eliminar"
    />
  ),
};

/** Móvil: el pie apila los botones a todo el ancho. */
const mobileStory: Story = {
  args: { children: null } as never,
  render: () => (
    <main>
      <ConfirmDialog
        open
        variant="danger"
        title={`Desactivar usuario ${LONG_TOKEN}`}
        message="La persona perderá el acceso en un máximo de 30 segundos."
        confirmLabel="Desactivar"
        onClose={() => {}}
        onConfirm={() => {}}
      />
    </main>
  ),
};

export const Mobile: Story = responsiveStory("mobile", mobileStory);
