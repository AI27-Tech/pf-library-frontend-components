import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Table, type Column, type SortState } from './Table';

// Medidas y colores se verifican en Storybook: jsdom no hace layout.

interface Fila {
  id: number;
  nombre: string;
}

const datos: Fila[] = [
  { id: 1, nombre: 'Ada' },
  { id: 2, nombre: 'Alan' },
];

const columnas: Column<Fila>[] = [
  { key: 'nombre', header: 'Nombre', accessor: 'nombre', sortable: true },
  { key: 'id', header: 'ID', accessor: 'id' },
];

/** Tabla controlada que sigue el orden que emite, como lo haría quien la usa. */
function Controlada({
  allowUnsort,
  onEmit,
}: {
  allowUnsort?: boolean;
  onEmit?: (sort: SortState | null) => void;
}) {
  const [sort, setSort] = useState<SortState | null>(null);
  return (
    <Table
      aria-label="Personas"
      columns={columnas}
      data={datos}
      sort={sort}
      allowUnsort={allowUnsort}
      onSortChange={(next) => {
        onEmit?.(next);
        setSort(next);
      }}
    />
  );
}

const encabezado = () => screen.getByRole('columnheader', { name: /Nombre/ });
const boton = () => within(encabezado()).getByRole('button', { name: /Nombre/ });

describe('Table: encabezado ordenable', () => {
  it('es un button dentro del th, con aria-sort en los tres estados', async () => {
    const user = userEvent.setup();
    render(<Controlada allowUnsort />);

    expect(encabezado()).toContainElement(boton());
    expect(boton()).toHaveAttribute('type', 'button');
    expect(encabezado()).toHaveAttribute('aria-sort', 'none');

    await user.click(boton());
    expect(encabezado()).toHaveAttribute('aria-sort', 'ascending');
    await user.click(boton());
    expect(encabezado()).toHaveAttribute('aria-sort', 'descending');
    await user.click(boton());
    expect(encabezado()).toHaveAttribute('aria-sort', 'none');
  });

  it('una columna que no es ordenable no tiene botón ni aria-sort', () => {
    render(<Controlada />);
    const th = screen.getByRole('columnheader', { name: 'ID' });
    expect(within(th).queryByRole('button')).toBeNull();
    expect(th).not.toHaveAttribute('aria-sort');
  });

  it('con allowUnsort, el tercer pulsar emite null', async () => {
    const user = userEvent.setup();
    const onEmit = vi.fn();
    render(<Controlada allowUnsort onEmit={onEmit} />);

    await user.click(boton());
    await user.click(boton());
    await user.click(boton());
    expect(onEmit.mock.calls.map(([sort]) => sort)).toEqual([
      { key: 'nombre', direction: 'asc' },
      { key: 'nombre', direction: 'desc' },
      null,
    ]);
  });

  it('sin allowUnsort el ciclo es el de siempre y nunca emite null', async () => {
    const user = userEvent.setup();
    const onEmit = vi.fn();
    render(<Controlada onEmit={onEmit} />);

    await user.click(boton());
    await user.click(boton());
    await user.click(boton());
    expect(onEmit.mock.calls.map(([sort]) => sort?.direction)).toEqual(['asc', 'desc', 'asc']);
  });

  it('Enter y Espacio activan el orden', async () => {
    const user = userEvent.setup();
    const onEmit = vi.fn();
    render(<Controlada onEmit={onEmit} />);

    boton().focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onEmit).toHaveBeenCalledTimes(2);
    expect(encabezado()).toHaveAttribute('aria-sort', 'descending');
  });

  it('un handler (sort: SortState) => void sigue siendo válido', async () => {
    const user = userEvent.setup();
    const handler = vi.fn((sort: SortState) => sort.key);
    render(
      <Table aria-label="Personas" columns={columnas} data={datos} sort={null} onSortChange={handler} />,
    );
    await user.click(boton());
    expect(handler).toHaveBeenCalledWith({ key: 'nombre', direction: 'asc' });
  });
});

describe('Table: variante card y estado vacío', () => {
  it('expone la variante y no cambia la semántica de tabla', () => {
    render(<Table aria-label="Personas" variant="card" columns={columnas} data={datos} />);
    expect(screen.getByRole('table', { name: 'Personas' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByRole('region')).toHaveAttribute('data-variant', 'card');
  });

  it('en card, emptyState va en un bloque fuera de la tabla, sin fila vacía', () => {
    render(
      <Table
        aria-label="Personas"
        variant="card"
        columns={columnas}
        data={[]}
        emptyState={<span>Sin viajes</span>}
      />,
    );
    const mensaje = screen.getByText('Sin viajes');
    expect(mensaje).toBeInTheDocument();
    expect(screen.getByRole('table')).not.toContainElement(mensaje);
    expect(screen.getAllByRole('row')).toHaveLength(1);
  });

  it('en la variante por defecto, emptyState sigue en una celda con colSpan', () => {
    render(
      <Table aria-label="Personas" columns={columnas} data={[]} emptyState={<span>Sin viajes</span>} />,
    );
    const celda = screen.getByText('Sin viajes').closest('td');
    expect(celda).toHaveAttribute('colspan', '2');
  });

  it('sin emptyState usa el mensaje por defecto en ambas variantes', () => {
    const { rerender } = render(<Table aria-label="P" columns={columnas} data={[]} />);
    expect(screen.getByText('No hay datos para mostrar.')).toBeInTheDocument();
    rerender(<Table aria-label="P" variant="card" columns={columnas} data={[]} />);
    expect(screen.getByText('No hay datos para mostrar.')).toBeInTheDocument();
  });
});

describe('Table: filas', () => {
  it('la fila no es enfocable, aunque tenga onRowClick', () => {
    render(
      <Table aria-label="Personas" variant="card" columns={columnas} data={datos} onRowClick={() => undefined} />,
    );
    for (const fila of screen.getAllByRole('row')) {
      expect(fila).not.toHaveAttribute('tabindex');
    }
  });

  it('onRowClick sigue disparándose al pulsar una fila', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(<Table aria-label="Personas" columns={columnas} data={datos} onRowClick={onRowClick} />);
    await user.click(screen.getByText('Alan'));
    expect(onRowClick).toHaveBeenCalledWith(datos[1], 1);
  });
});

describe('Table: cargando', () => {
  it('en card es un solo bloque ocupado, sin tabla ni encabezados', () => {
    render(<Table aria-label="Viajes" variant="card" columns={columnas} data={datos} loading />);
    const estado = screen.getByRole('status');
    expect(estado).toHaveAttribute('aria-busy', 'true');
    expect(estado).toHaveTextContent('Viajes: Cargando');
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByRole('columnheader')).toBeNull();
  });

  it('en la variante por defecto sigue siendo una tabla con filas en esqueleto', () => {
    render(<Table aria-label="Viajes" columns={columnas} data={datos} loading loadingRows={3} />);
    expect(screen.getByRole('table', { name: 'Viajes' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('no pinta el estado vacío mientras carga', () => {
    render(<Table aria-label="Viajes" variant="card" columns={columnas} data={[]} loading />);
    expect(screen.queryByText('No hay datos para mostrar.')).toBeNull();
  });
});

describe('Table: responsive="accordion"', () => {
  interface Viaje {
    id: string;
    estado: string;
    origen: string;
    destino: string;
  }
  const viajes: Viaje[] = [
    { id: 'A-1', estado: 'En ruta', origen: 'Monterrey', destino: 'Querétaro' },
    { id: 'A-2', estado: 'Cerrado', origen: 'Saltillo', destino: 'León' },
  ];
  const cols: Column<Viaje>[] = [
    { key: 'id', header: 'ID', accessor: 'id' },
    { key: 'estado', header: 'Estado', accessor: 'estado' },
    { key: 'origen', header: 'Origen', accessor: 'origen' },
    { key: 'destino', header: 'Destino', accessor: 'destino' },
  ];
  const base = { columns: cols, data: viajes, rowKey: (v: Viaje) => v.id, 'aria-label': 'Viajes' };
  const botones = () => screen.getAllByRole('button', { name: /A-\d/ });

  it('cada fila lleva un botón con aria-expanded y aria-controls hacia las celdas del cuerpo', () => {
    render(<Table<Viaje> {...base} responsive="accordion" summaryColumns={['id', 'estado']} />);
    const [primero] = botones();
    expect(primero).toHaveAttribute('aria-expanded', 'false');
    const ids = (primero.getAttribute('aria-controls') ?? '').split(' ');
    expect(ids).toHaveLength(2);
    const controladas = ids.map((id) => document.getElementById(id));
    expect(controladas.map((c) => c?.textContent)).toEqual(['Monterrey', 'Querétaro']);
  });

  it('el nombre accesible del botón es el texto de las celdas de resumen', () => {
    render(<Table<Viaje> {...base} responsive="accordion" summaryColumns={['id', 'estado']} />);
    expect(screen.getByRole('button', { name: 'A-1 En ruta' })).toBeInTheDocument();
  });

  it('defaultExpandedKeys abre filas al inicio', () => {
    render(<Table<Viaje> {...base} responsive="accordion" defaultExpandedKeys={new Set(['A-2'])} />);
    const [a, b] = botones();
    expect(a).toHaveAttribute('aria-expanded', 'false');
    expect(b).toHaveAttribute('aria-expanded', 'true');
  });

  it('el clic en el botón no llama a onRowClick; el clic en una celda sí', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(<Table<Viaje> {...base} responsive="accordion" onRowClick={onRowClick} />);
    await user.click(botones()[0]);
    expect(onRowClick).not.toHaveBeenCalled();
    await user.click(screen.getAllByText('Monterrey')[0]);
    expect(onRowClick).toHaveBeenCalledWith(viajes[0], 0);
  });


  it('con todas las columnas en el resumen y sin pie, la fila no es desplegable', () => {
    render(<Table<Viaje> {...base} responsive="accordion" summaryColumns={['id', 'estado', 'origen', 'destino']} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('convive con expandedContent: la misma clave abre la tarjeta y muestra el contenido', async () => {
    const user = userEvent.setup();
    render(
      <Table<Viaje>
        {...base}
        responsive="accordion"
        expandedContent={(v) => <p>Detalle de {v.id}</p>}
      />,
    );
    expect(screen.queryByText('Detalle de A-1')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'A-1' }));
    expect(screen.getByText('Detalle de A-1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Contraer fila' })).toHaveAttribute('aria-expanded', 'true');
  });
});
