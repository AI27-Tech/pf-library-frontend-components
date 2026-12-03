import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Form, FormRow, FormSection } from "./Form";
import { FormField } from "../Input/FormField";
import { Input } from "../Input/Input";
import { Select } from "../Input/Select";
import { Switch } from "../Input/Switch";
import { Textarea } from "../Input/Textarea";
import { DateInput } from "../DatePicker/DateInput";
import { TimePicker } from "../DatePicker/TimePicker";
import { SortableFieldList } from "../SortableList/SortableFieldList";
import { resolveWidth } from "../Input/width";

// Lo visual (medidas, color, radio, apilado) se verifica en Storybook: jsdom no hace layout.
const opciones = [{ label: "Uno", value: "1" }];

function tamanos(container: HTMLElement) {
  return Array.from(container.querySelectorAll("[data-size]")).map((el) =>
    el.getAttribute("data-size"),
  );
}

describe("Form: tamaño compartido", () => {
  it("size='lg' llega a los controles de texto", () => {
    const { container } = render(
      <Form size="lg">
        <Input aria-label="a" />
        <Select options={opciones} />
        <Textarea aria-label="b" />
        <DateInput />
        <TimePicker />
      </Form>,
    );
    const lista = tamanos(container);
    // El propio form también lleva data-size="lg".
    expect(lista.length).toBeGreaterThanOrEqual(6);
    expect(lista.every((s) => s === "lg")).toBe(true);
  });

  it("el size propio del control gana", () => {
    const { container } = render(
      <Form size="lg">
        <Input aria-label="a" size="sm" />
      </Form>,
    );
    expect(container.querySelector("[data-size='sm']")).toBeInTheDocument();
  });

  it("no cambia Switch", () => {
    render(
      <Form size="lg">
        <Switch aria-label="s" />
      </Form>,
    );
    const claseSwitch = screen.getByRole("switch").closest("label")?.className ?? "";
    expect(claseSwitch).not.toMatch(/sizeLg/);
  });

  it("sin size no agrega atributos al form ni cambia los controles", () => {
    const { container } = render(
      <Form>
        <Input aria-label="a" />
      </Form>,
    );
    const form = container.querySelector("form")!;
    expect(form).not.toHaveAttribute("data-size");
    expect(form).not.toHaveAttribute("data-responsive");
    expect(container.querySelector("[data-size='md']")).toBeInTheDocument();
  });

  it("responsive='container' lo marca en el form", () => {
    const { container } = render(<Form responsive="container">x</Form>);
    expect(container.querySelector("form")).toHaveAttribute("data-responsive", "container");
  });
});

describe("width de los controles", () => {
  it("resolveWidth traduce la escala, full, auto y longitudes", () => {
    expect(resolveWidth("full")).toBe("100%");
    expect(resolveWidth("auto")).toBe("fit-content");
    expect(resolveWidth("sm")).toBe("var(--ui-control-width-sm)");
    expect(resolveWidth("12rem")).toBe("12rem");
  });

  it("Input publica --ui-control-width y respeta min y max", () => {
    const { container } = render(<Input aria-label="a" width="sm" minWidth="5rem" maxWidth="20rem" />);
    const caja = container.querySelector<HTMLElement>("[data-size]")!;
    expect(caja.style.getPropertyValue("--ui-control-width")).toBe("var(--ui-control-width-sm)");
    expect(caja.style.minWidth).toBe("5rem");
    expect(caja.style.maxWidth).toBe("20rem");
  });

  it("sin width el Input no pone estilo en línea", () => {
    const { container } = render(<Input aria-label="a" />);
    expect(container.querySelector<HTMLElement>("[data-size]")!.getAttribute("style")).toBeNull();
  });

  it("DateInput y TimePicker aplican el width directo en el envoltorio", () => {
    const { container } = render(
      <>
        <DateInput width="12rem" />
        <TimePicker width="auto" />
      </>,
    );
    const anchos = Array.from(container.querySelectorAll<HTMLElement>("[style*='width']")).map(
      (el) => el.style.width,
    );
    expect(anchos).toContain("12rem");
    expect(anchos).toContain("fit-content");
  });

  it("TimePicker llena la columna por defecto", () => {
    const { container } = render(<TimePicker />);
    expect(container.querySelector<HTMLElement>("[style*='width']")!.style.width).toBe("100%");
  });
});

describe("FormField", () => {
  it("width, align y límites se aplican al campo", () => {
    const { container } = render(
      <FormField label="Edad" width="md" minWidth="8rem" maxWidth="30rem" align="center">
        <Input />
      </FormField>,
    );
    const campo = container.querySelector<HTMLElement>("[data-form-field]")!;
    expect(campo.style.getPropertyValue("--ui-field-width")).toBe("var(--ui-control-width-md)");
    expect(campo.style.minWidth).toBe("8rem");
    expect(campo.style.maxWidth).toBe("30rem");
    expect(campo).toHaveAttribute("data-sized");
    expect(campo).toHaveAttribute("data-align", "center");
  });

  it("sin width ni align no agrega atributos", () => {
    const { container } = render(
      <FormField label="Edad">
        <Input />
      </FormField>,
    );
    const campo = container.querySelector<HTMLElement>("[data-form-field]")!;
    expect(campo).not.toHaveAttribute("data-sized");
    expect(campo).not.toHaveAttribute("data-align");
    expect(campo.getAttribute("style")).toBeNull();
  });

  it("labelEnd se muestra dentro del campo", () => {
    const { container } = render(
      <FormField label="Operador" labelEnd={<Switch aria-label="Mismo operador" />}>
        <Input />
      </FormField>,
    );
    const campo = container.querySelector("[data-form-field]")!;
    expect(campo).toContainElement(screen.getByLabelText("Mismo operador"));
  });

  it("la etiqueta en mayúsculas sigue al Form lg y se puede forzar", () => {
    const dentro = render(
      <Form size="lg">
        <FormField label="A">
          <Input />
        </FormField>
      </Form>,
    );
    const fuera = render(
      <FormField label="B">
        <Input />
      </FormField>,
    );
    const forzada = render(
      <FormField label="C" labelVariant="caps">
        <Input />
      </FormField>,
    );
    const clase = (c: HTMLElement) => c.querySelector("[data-form-field]")!.className;
    expect(clase(dentro.container)).toMatch(/ui-field-caps/);
    expect(clase(fuera.container)).not.toMatch(/ui-field-caps/);
    expect(clase(forzada.container)).toMatch(/ui-field-caps/);
  });
});

describe("FormRow", () => {
  it("un número reparte columnas iguales", () => {
    const { container } = render(<FormRow columns={3}>x</FormRow>);
    expect(container.firstElementChild).toHaveStyle("--form-row-cols: 3");
  });

  it("una cadena es una plantilla de columnas", () => {
    const { container } = render(
      <FormRow columns="2fr 1fr" align="end">
        x
      </FormRow>,
    );
    const fila = container.firstElementChild as HTMLElement;
    expect(fila.style.getPropertyValue("--form-row-template")).toBe("2fr 1fr");
    expect(fila.style.getPropertyValue("--form-row-align")).toBe("end");
  });
});

describe("SortableFieldList dentro de Form", () => {
  const lista = (
    <SortableFieldList
      items={[{ id: "d1", label: "Destino 1" }]}
      onReorder={() => {}}
      slotLabel={(i) => `Destino ${i + 1}`}
      renderField={() => <input aria-label="v" />}
    />
  );

  it("marca data-caption solo con Form lg", () => {
    const lg = render(<Form size="lg">{lista}</Form>);
    const md = render(<Form>{lista}</Form>);
    expect(lg.container.querySelector("[data-caption]")).toBeInTheDocument();
    expect(md.container.querySelector("[data-caption]")).not.toBeInTheDocument();
  });
});

describe("FormSection", () => {
  it("sigue mostrando título y contenido", () => {
    render(
      <Form>
        <FormSection title="Datos">
          <Input aria-label="a" />
        </FormSection>
      </Form>,
    );
    expect(screen.getByText("Datos")).toBeInTheDocument();
  });
});
