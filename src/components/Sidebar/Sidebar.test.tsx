import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Sidebar, SidebarItem, SidebarTrigger } from './Sidebar';

// jsdom no tiene matchMedia: useBreakpoint devuelve "mobile", así que estas pruebas cubren el panel móvil.

function Ejemplo() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <SidebarTrigger open={abierto} onClick={() => setAbierto(true)} />
      <Sidebar mobileOpen={abierto} onMobileOpenChange={setAbierto}>
        <SidebarItem>Viajes</SidebarItem>
        <SidebarItem>Unidades</SidebarItem>
      </Sidebar>
    </>
  );
}

describe('Sidebar en móvil', () => {
  it('SidebarTrigger refleja aria-expanded y tiene nombre accesible', async () => {
    render(<Ejemplo />);
    const disparador = screen.getByRole('button', { name: 'Abrir menú de navegación' });
    expect(disparador).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(disparador);
    expect(disparador).toHaveAttribute('aria-expanded', 'true');
  });

  it('muestra el fondo al abrir y lo quita al cerrar con Escape', async () => {
    render(<Ejemplo />);
    expect(document.querySelector('[data-sidebar-backdrop]')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menú de navegación' }));
    expect(document.querySelector('[data-sidebar-backdrop]')).not.toBeNull();
    await userEvent.keyboard('{Escape}');
    expect(document.querySelector('[data-sidebar-backdrop]')).toBeNull();
  });

  it('cierra al hacer clic en el fondo', async () => {
    render(<Ejemplo />);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menú de navegación' }));
    const fondo = document.querySelector('[data-sidebar-backdrop]') as HTMLElement;
    await userEvent.click(fondo);
    expect(document.querySelector('[data-sidebar-backdrop]')).toBeNull();
  });

  it('cierra al elegir un elemento y conserva su onClick', async () => {
    const elegido: string[] = [];
    function ConClic() {
      const [abierto, setAbierto] = useState(true);
      return (
        <Sidebar mobileOpen={abierto} onMobileOpenChange={setAbierto}>
          <SidebarItem onClick={() => elegido.push('viajes')}>Viajes</SidebarItem>
        </Sidebar>
      );
    }
    render(<ConClic />);
    await userEvent.click(screen.getByRole('button', { name: 'Viajes' }));
    expect(elegido).toEqual(['viajes']);
    expect(document.querySelector('[data-sidebar-backdrop]')).toBeNull();
  });

  it('devuelve el foco al disparador al cerrar', async () => {
    render(<Ejemplo />);
    const disparador = screen.getByRole('button', { name: 'Abrir menú de navegación' });
    await userEvent.click(disparador);
    await userEvent.keyboard('{Escape}');
    expect(disparador).toHaveFocus();
  });
});

describe('Sidebar en tablet', () => {
  it('va contraída por defecto y el usuario la expande y contrae con su botón', async () => {
    const anterior = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query === '(min-width: 40rem)',
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    try {
      const { container } = render(
        <Sidebar>
          <SidebarItem label="Viajes">Viajes</SidebarItem>
        </Sidebar>,
      );
      const barra = container.querySelector('nav') as HTMLElement;
      expect(barra).toHaveAttribute('data-collapsed', 'true');
      await userEvent.click(screen.getByRole('button', { name: 'Expandir barra lateral' }));
      expect(barra).not.toHaveAttribute('data-collapsed');
      await userEvent.click(screen.getByRole('button', { name: 'Contraer barra lateral' }));
      expect(barra).toHaveAttribute('data-collapsed', 'true');
    } finally {
      window.matchMedia = anterior;
    }
  });
});

function conAncho(ancho: 'desktop' | 'mobile', prueba: () => void | Promise<void>) {
  return async () => {
    const anterior = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: ancho === 'desktop',
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    try {
      await prueba();
    } finally {
      window.matchMedia = anterior;
    }
  };
}

const elementos = (
  <>
    <SidebarItem label="Viajes">Viajes</SidebarItem>
    <SidebarItem label="Unidades" active>Unidades</SidebarItem>
  </>
);

describe('Sidebar: botón de contraer', () => {
  it('fija: abajo por defecto (al final) y arriba dentro del encabezado', conAncho('desktop', () => {
    const nombres = () =>
      screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent);
    const { container, rerender } = render(
      <Sidebar header={<span>Marca</span>} onToggleCollapse={() => {}}>{elementos}</Sidebar>,
    );
    const encabezado = () => container.querySelector('nav')!.firstElementChild as HTMLElement;
    expect(nombres()).toEqual(['Viajes', 'Unidades', 'Contraer barra lateral']);
    expect(encabezado()).not.toContainElement(screen.getByRole('button', { name: 'Contraer barra lateral' }));

    rerender(
      <Sidebar header={<span>Marca</span>} togglePosition="top" onToggleCollapse={() => {}}>{elementos}</Sidebar>,
    );
    expect(nombres()).toEqual(['Contraer barra lateral', 'Viajes', 'Unidades']);
    expect(encabezado()).toContainElement(screen.getByRole('button', { name: 'Contraer barra lateral' }));
  }));

  it('flotante: arriba por defecto (primer elemento tabulable) y abajo con togglePosition', async () => {
    const { rerender } = render(
      <Sidebar variant="floating" header={<span>Marca</span>} onToggleCollapse={() => {}} collapsed={false}>
        {elementos}
      </Sidebar>,
    );
    const orden = () => screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent);
    expect(orden()).toEqual(['Contraer barra lateral', 'Viajes', 'Unidades']);

    rerender(
      <Sidebar variant="floating" togglePosition="bottom" onToggleCollapse={() => {}} collapsed={false}>
        {elementos}
      </Sidebar>,
    );
    expect(orden()).toEqual(['Viajes', 'Unidades', 'Contraer barra lateral']);
  });

  it('tiene aria-expanded y aria-controls apuntando a la lista, y los textos se pueden cambiar', () => {
    render(
      <Sidebar
        variant="floating"
        collapsed
        onToggleCollapse={() => {}}
        collapseLabel="Collapse"
        expandLabel="Expand"
      >
        {elementos}
      </Sidebar>,
    );
    const boton = screen.getByRole('button', { name: 'Expand' });
    expect(boton).toHaveAttribute('aria-expanded', 'false');
    const lista = screen.getByRole('list');
    expect(boton).toHaveAttribute('aria-controls', lista.id);
  });
});

describe('Sidebar flotante', () => {
  it('es una lista real: filas en li y grupos como li con su propia lista', () => {
    render(
      <Sidebar variant="floating" aria-label="Principal" collapsed={false}>
        <SidebarItem>Viajes</SidebarItem>
      </Sidebar>,
    );
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('el tooltip solo existe con la barra contraída y es aria-hidden', () => {
    const ocultos = () =>
      Array.from(document.querySelectorAll('[aria-hidden="true"]')).filter((n) => n.textContent === 'Viajes');
    const { rerender } = render(<Sidebar variant="floating" collapsed={false}>{elementos}</Sidebar>);
    expect(ocultos()).toHaveLength(0);

    rerender(<Sidebar variant="floating" collapsed>{elementos}</Sidebar>);
    expect(ocultos()).toHaveLength(1);
    // El nombre accesible sigue siendo el texto real de la fila.
    expect(screen.getByRole('button', { name: 'Viajes' })).toBeInTheDocument();
  });

  it('Escape y el clic en el velo piden contraer cuando está superpuesta', async () => {
    const user = userEvent.setup();
    const onToggleCollapse = vi.fn();
    render(
      <Sidebar variant="floating" collapsed={false} onToggleCollapse={onToggleCollapse}>
        {elementos}
      </Sidebar>,
    );
    // Sin matchMedia el ancho es móvil: bajo 64 rem la tarjeta se superpone.
    const velo = document.querySelector('[data-sidebar-scrim]') as HTMLElement;
    expect(velo).toHaveAttribute('aria-hidden', 'true');
    expect(velo).toHaveAttribute('tabindex', '-1');

    await user.keyboard('{Escape}');
    expect(onToggleCollapse).toHaveBeenCalledTimes(1);
    await user.click(velo);
    expect(onToggleCollapse).toHaveBeenCalledTimes(2);
  });

  it('elegir una fila contrae la tarjeta superpuesta; el velo no existe en escritorio ni contraída', async () => {
    const user = userEvent.setup();
    const onToggleCollapse = vi.fn();
    const { rerender } = render(
      <Sidebar variant="floating" collapsed={false} onToggleCollapse={onToggleCollapse}>
        {elementos}
      </Sidebar>,
    );
    await user.click(screen.getByRole('button', { name: 'Viajes' }));
    expect(onToggleCollapse).toHaveBeenCalledTimes(1);

    rerender(<Sidebar variant="floating" collapsed onToggleCollapse={onToggleCollapse}>{elementos}</Sidebar>);
    expect(document.querySelector('[data-sidebar-scrim]')).toBeNull();
  });

  it('en escritorio no hay velo ni se cierra con Escape', conAncho('desktop', async () => {
    const user = userEvent.setup();
    const onToggleCollapse = vi.fn();
    render(
      <Sidebar variant="floating" collapsed={false} onToggleCollapse={onToggleCollapse}>
        {elementos}
      </Sidebar>,
    );
    expect(document.querySelector('[data-sidebar-scrim]')).toBeNull();
    await user.keyboard('{Escape}');
    expect(onToggleCollapse).not.toHaveBeenCalled();
  }));

  it('sin collapsed, bajo 64 rem arranca contraída y el botón la expande', async () => {
    const user = userEvent.setup();
    const { container } = render(<Sidebar variant="floating">{elementos}</Sidebar>);
    const nav = container.querySelector('nav') as HTMLElement;
    expect(nav).toHaveAttribute('data-collapsed', 'true');
    await user.click(screen.getByRole('button', { name: 'Expandir barra lateral' }));
    expect(nav).not.toHaveAttribute('data-collapsed');
  });

  it('no tiene cajón móvil: ignora mobileOpen y su disparador no cambia nada', () => {
    render(
      <Sidebar variant="floating" collapsed mobileOpen onMobileOpenChange={() => {}}>
        {elementos}
      </Sidebar>,
    );
    expect(document.querySelector('[data-sidebar-backdrop]')).toBeNull();
  });
});

describe('Sidebar: tipografía y foco', () => {
  it('typography="comfortable" y focusStyle="outline" se reflejan en la barra, en las dos variantes', () => {
    const { container, rerender } = render(
      <Sidebar typography="comfortable" focusStyle="outline" collapsed={false}>{elementos}</Sidebar>,
    );
    let nav = container.querySelector('nav') as HTMLElement;
    expect(nav).toHaveAttribute('data-typography', 'comfortable');
    expect(nav).toHaveAttribute('data-focus', 'outline');

    rerender(
      <Sidebar variant="floating" typography="comfortable" focusStyle="outline" collapsed={false}>
        {elementos}
      </Sidebar>,
    );
    nav = container.querySelector('nav') as HTMLElement;
    expect(nav).toHaveAttribute('data-typography', 'comfortable');
    expect(nav).toHaveAttribute('data-focus', 'outline');
  });

  it('sin props nuevas la barra no emite atributos ni cambia su estructura', () => {
    const { container } = render(
      <Sidebar collapsed={false} header={<span>Marca</span>}>{elementos}</Sidebar>,
    );
    const nav = container.querySelector('nav') as HTMLElement;
    for (const atributo of ['data-variant', 'data-typography', 'data-focus', 'data-overlay']) {
      expect(nav).not.toHaveAttribute(atributo);
    }
    expect(container.querySelector('li, ul')).toBeNull();
    expect(container.querySelector('[data-sidebar-scrim]')).toBeNull();
  });
});
