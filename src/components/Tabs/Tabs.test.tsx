import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

// Lo visual (medidas, colores, foco, ajuste de la ranura) se verifica en Storybook: jsdom no hace layout.

function Basico(props: Omit<React.ComponentProps<typeof Tabs>, 'children'>) {
  return (
    <Tabs defaultValue="a" {...props}>
      <TabList aria-label="Secciones">
        <Tab value="a">Alfa</Tab>
        <Tab value="b">Beta</Tab>
        <Tab value="c">Gama</Tab>
      </TabList>
      <TabPanel value="a">Panel A</TabPanel>
      <TabPanel value="b">Panel B</TabPanel>
      <TabPanel value="c">Panel C</TabPanel>
    </Tabs>
  );
}

describe('Tabs: activación', () => {
  it('automática (por defecto): las flechas mueven el foco y activan', async () => {
    const user = userEvent.setup();
    render(<Basico />);
    screen.getByRole('tab', { name: 'Alfa' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('aria-selected', 'true');
  });

  it('manual: las flechas solo mueven el foco; Enter y Espacio activan', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Basico activationMode="manual" onChange={onChange} />);
    screen.getByRole('tab', { name: 'Alfa' }).focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Alfa' })).toHaveAttribute('aria-selected', 'true');
    expect(onChange).not.toHaveBeenCalled();

    await user.keyboard('{Enter}');
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('aria-selected', 'true');
    expect(onChange).toHaveBeenCalledWith('b');

    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Gama' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard(' ');
    expect(screen.getByRole('tab', { name: 'Gama' })).toHaveAttribute('aria-selected', 'true');
  });

  it('manual: Home y la vuelta con las flechas también solo mueven el foco', async () => {
    const user = userEvent.setup();
    render(<Basico activationMode="manual" />);
    screen.getByRole('tab', { name: 'Alfa' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Gama' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Alfa' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Alfa' })).toHaveAttribute('aria-selected', 'true');
  });

  it('solo la pestaña activa está en el orden de tabulación', () => {
    render(<Basico activationMode="manual" />);
    expect(screen.getAllByRole('tab').map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
  });
});

describe('Tabs: panel', () => {
  it('por defecto hay un panel por pestaña y aria-controls apunta al suyo', () => {
    render(<Basico />);
    const tabs = screen.getAllByRole('tab');
    const ids = tabs.map((tab) => tab.getAttribute('aria-controls'));
    expect(new Set(ids).size).toBe(3);
    // Solo el activo se monta; los demás quedan ocultos y vacíos.
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel A');
    expect(document.getElementById(ids[1]!)).toHaveAttribute('hidden');
  });

  it('con sharedPanel hay un solo tabpanel y aria-controls de todas las pestañas apunta a él', async () => {
    const user = userEvent.setup();
    function Compartido() {
      const [value, setValue] = useState('a');
      return (
        <Tabs sharedPanel value={value} onChange={setValue}>
          <TabList aria-label="Estados">
            <Tab value="a">Alfa</Tab>
            <Tab value="b">Beta</Tab>
          </TabList>
          <TabPanel>Contenido de {value}</TabPanel>
        </Tabs>
      );
    }
    render(<Compartido />);

    const panels = screen.getAllByRole('tabpanel');
    expect(panels).toHaveLength(1);
    const [panel] = panels;
    for (const tab of screen.getAllByRole('tab')) {
      expect(tab).toHaveAttribute('aria-controls', panel.id);
    }
    expect(panel).toHaveAttribute('aria-labelledby', screen.getByRole('tab', { name: 'Alfa' }).id);
    expect(panel).toHaveTextContent('Contenido de a');

    // El panel sigue siendo el mismo (mismo id, siempre montado) y cambia su etiqueta.
    await user.click(screen.getByRole('tab', { name: 'Beta' }));
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
    expect(screen.getByRole('tabpanel').id).toBe(panel.id);
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', screen.getByRole('tab', { name: 'Beta' }).id);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Contenido de b');
    expect(screen.getByRole('tabpanel')).not.toHaveAttribute('hidden');
  });
});

describe('Tab: conteo', () => {
  it('el nombre accesible incluye el conteo separado por un espacio ("Todos 15")', () => {
    render(
      <Tabs defaultValue="todos" variant="line">
        <TabList aria-label="Estados">
          <Tab value="todos" count={15}>Todos</Tab>
          <Tab value="sol" count={2}>Solicitado</Tab>
        </TabList>
      </Tabs>,
    );
    expect(screen.getByRole('tab', { name: 'Todos 15' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Solicitado 2' })).toBeInTheDocument();
  });

  it('conteo en 0 se pinta; la insignia en píldora sigue funcionando', () => {
    render(
      <Tabs defaultValue="a">
        <TabList aria-label="Estados">
          <Tab value="a" count={0}>Alfa</Tab>
          <Tab value="b" badge={4}>Beta</Tab>
        </TabList>
      </Tabs>,
    );
    expect(screen.getByRole('tab', { name: 'Alfa 0' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Beta4' })).toBeInTheDocument();
  });
});

describe('TabList: barra y ranura trailing', () => {
  it('trailing se pinta dentro de la misma barra que la lista, fuera del tablist', () => {
    render(
      <Tabs defaultValue="a" variant="line">
        <TabList aria-label="Estados" trailing={<input aria-label="Buscar" />}>
          <Tab value="a">Alfa</Tab>
        </TabList>
      </Tabs>,
    );
    const list = screen.getByRole('tablist');
    const search = screen.getByLabelText('Buscar');
    expect(list.parentElement).toContainElement(search);
    expect(list).not.toContainElement(search);
  });

  it('sin variante line, trailing ni foco outline el DOM es el de siempre (la lista cuelga de la raíz)', () => {
    render(<Basico data-testid="raiz" />);
    expect(screen.getByRole('tablist').parentElement).toBe(screen.getByTestId('raiz'));
  });

  it('la variante line y el foco outline envuelven la lista en la barra', () => {
    const { rerender } = render(<Basico variant="line" data-testid="raiz" />);
    expect(screen.getByRole('tablist').parentElement).not.toBe(screen.getByTestId('raiz'));
    rerender(<Basico focusStyle="outline" data-testid="raiz" />);
    expect(screen.getByRole('tablist').parentElement).not.toBe(screen.getByTestId('raiz'));
  });

  it('la raíz expone variante y estilo de foco, y reenvía className y data-*', () => {
    render(<Basico variant="line" focusStyle="outline" className="mio" data-testid="raiz" />);
    const root = screen.getByTestId('raiz');
    expect(root).toHaveAttribute('data-variant', 'line');
    expect(root).toHaveAttribute('data-focus', 'outline');
    expect(root).toHaveClass('mio');
  });

  it('por defecto: variante default y foco inset', () => {
    render(<Basico data-testid="raiz" />);
    expect(screen.getByTestId('raiz')).toHaveAttribute('data-variant', 'default');
    expect(screen.getByTestId('raiz')).toHaveAttribute('data-focus', 'inset');
  });
});

describe('Tabs: cargando', () => {
  it('muestra una pastilla por pestaña hija, sin exponer pestañas', () => {
    render(
      <Tabs defaultValue="a" variant="line" loading data-testid="raiz">
        <TabList aria-label="Estados">
          <Tab value="a" count={1}>Alfa</Tab>
          <Tab value="b" count={2}>Beta</Tab>
          <Tab value="c" count={3}>Gama</Tab>
        </TabList>
      </Tabs>,
    );
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.queryByText('Alfa')).toBeNull();
    const estado = screen.getByRole('status');
    expect(estado).toHaveTextContent('Cargando');
    expect(estado.querySelectorAll('[aria-hidden="true"]')).toHaveLength(3);
    expect(screen.getByTestId('raiz')).toHaveAttribute('aria-busy', 'true');
  });

  it('sin pestañas hijas muestra 5 pastillas', () => {
    render(
      <Tabs loading>
        <TabList aria-label="Estados">{null}</TabList>
      </Tabs>,
    );
    expect(screen.getByRole('status').querySelectorAll('[aria-hidden="true"]')).toHaveLength(5);
  });

  it('la ranura trailing se sigue pintando mientras carga', () => {
    render(
      <Tabs loading>
        <TabList aria-label="Estados" trailing={<span>Acción</span>}>
          <Tab value="a">Alfa</Tab>
        </TabList>
      </Tabs>,
    );
    expect(screen.getByText('Acción')).toBeInTheDocument();
  });

  it('al terminar de cargar vuelven las pestañas', () => {
    const { rerender } = render(
      <Tabs defaultValue="a" loading>
        <TabList aria-label="Estados">
          <Tab value="a">Alfa</Tab>
        </TabList>
      </Tabs>,
    );
    rerender(
      <Tabs defaultValue="a">
        <TabList aria-label="Estados">
          <Tab value="a">Alfa</Tab>
        </TabList>
      </Tabs>,
    );
    expect(screen.getByRole('tab', { name: 'Alfa' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).toBeNull();
  });
});
