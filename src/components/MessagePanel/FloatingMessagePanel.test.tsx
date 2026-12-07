import { useState } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MessagePanel, type MessagePanelProps } from './MessagePanel';
import { FloatingPanelSlot } from './FloatingMessagePanel';

// Medidas, colores y capas se verifican en Storybook: jsdom no hace layout.

/** `desktop` cumple las dos consultas (≥ 64 rem); `mobile` ninguna (el valor sin `matchMedia`). */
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

function Panel(props: Partial<MessagePanelProps>) {
  return (
    <MessagePanel variant="floating" name="Central C4" subtitle="viaje-2" {...props}>
      <p>Hilo</p>
    </MessagePanel>
  );
}

const aside = () => screen.getByRole('complementary');

afterEach(() => vi.useRealTimers());

describe('MessagePanel variant="floating": carcasa', () => {
  it('sin variant sigue siendo el muelle (section con Minimizar), no el panel flotante', () => {
    render(<MessagePanel name="Central C4"><p>Hilo</p></MessagePanel>);
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.getByRole('button', { name: 'Minimizar' })).toBeInTheDocument();
  });

  it('expandido: aside con nombre, título, subtítulo y botón de contraer con aria-expanded y aria-controls', () => {
    render(<Panel open />);
    expect(aside()).toHaveAccessibleName('Central C4');
    expect(screen.getByRole('heading', { name: 'Central C4' })).toBeInTheDocument();
    expect(screen.getByText('viaje-2')).toBeInTheDocument();
    const boton = screen.getByRole('button', { name: 'Contraer conversación' });
    expect(boton).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(boton.getAttribute('aria-controls')!)).toContainElement(screen.getByText('Hilo'));
  });

  it('ariaLabel da un nombre accesible distinto del título visible; sin botón de cerrar', () => {
    render(<Panel open ariaLabel="Conversación del viaje 2" onClose={() => {}} />);
    expect(aside()).toHaveAccessibleName('Conversación del viaje 2');
    expect(screen.queryByRole('button', { name: 'Cerrar conversación' })).toBeNull();
  });

  it('contraído: botón de expandir con aria-expanded=false y nombre estable', () => {
    render(<Panel open={false} />);
    const boton = screen.getByRole('button', { name: 'Expandir conversación' });
    expect(boton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('los textos se pueden cambiar con labels', () => {
    render(<Panel open={false} labels={{ expandPanel: 'Expand' }} />);
    expect(screen.getByRole('button', { name: 'Expand' })).toBeInTheDocument();
  });
});

describe('MessagePanel variant="floating": modos', () => {
  it('escritorio, auto o column: columna expandida y franja contraída', conAncho('desktop', () => {
    const { rerender } = render(<Panel open />);
    expect(aside()).toHaveAttribute('data-mode', 'column');
    rerender(<Panel open={false} />);
    expect(aside()).toHaveAttribute('data-mode', 'strip');
    rerender(<Panel open={false} collapsedAs="column" />);
    expect(aside()).toHaveAttribute('data-mode', 'strip');
  }));

  it('escritorio con bubble: burbuja contraída y hoja expandida', conAncho('desktop', () => {
    const { rerender } = render(<Panel open={false} collapsedAs="bubble" />);
    expect(aside()).toHaveAttribute('data-mode', 'bubble');
    rerender(<Panel open collapsedAs="bubble" />);
    expect(aside()).toHaveAttribute('data-mode', 'sheet');
  }));

  it('bajo 64 rem, cualquier valor (también column) da burbuja y hoja', conAncho('mobile', () => {
    for (const collapsedAs of ['auto', 'column', 'bubble'] as const) {
      const { unmount } = render(<Panel open={false} collapsedAs={collapsedAs} />);
      expect(aside()).toHaveAttribute('data-mode', 'bubble');
      unmount();
      const abierto = render(<Panel open collapsedAs={collapsedAs} />);
      expect(aside()).toHaveAttribute('data-mode', 'sheet');
      abierto.unmount();
    }
  }));

  it('anchor llega como atributo (por defecto bottom)', () => {
    const { rerender } = render(<Panel open={false} />);
    expect(aside()).toHaveAttribute('data-anchor', 'bottom');
    rerender(<Panel open={false} anchor="top" />);
    expect(aside()).toHaveAttribute('data-anchor', 'top');
  });

  it('focusStyle="outline" se refleja; por defecto no hay atributo', () => {
    const { rerender } = render(<Panel open />);
    expect(aside()).not.toHaveAttribute('data-focus');
    rerender(<Panel open focusStyle="outline" />);
    expect(aside()).toHaveAttribute('data-focus', 'outline');
  });
});

describe('MessagePanel variant="floating": indicador de sin leer', () => {
  it('solo existe contraído y con cuenta mayor que 0', () => {
    const { rerender } = render(<Panel open={false} unreadCount={0} />);
    expect(document.querySelector('[class*="unread"]')).toBeNull();
    rerender(<Panel open unreadCount={3} />);
    expect(document.querySelector('[class*="unread"]')).toBeNull();
    rerender(<Panel open={false} unreadCount={3} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('el número es aria-hidden, la cuenta va en la descripción y el nombre del botón no cambia', () => {
    const { rerender } = render(<Panel open={false} unreadCount={2} />);
    expect(screen.getByText('2')).toHaveAttribute('aria-hidden', 'true');
    const boton = screen.getByRole('button', { name: 'Expandir conversación' });
    expect(boton).toHaveAccessibleDescription('2 mensajes sin leer');
    rerender(<Panel open={false} unreadCount={1} />);
    expect(screen.getByRole('button', { name: 'Expandir conversación' })).toHaveAccessibleDescription(
      '1 mensaje sin leer',
    );
  });

  it('de 10 en adelante muestra 9+, y 9 se muestra tal cual', () => {
    const { rerender } = render(<Panel open={false} unreadCount={9} />);
    expect(screen.getByText('9')).toBeInTheDocument();
    rerender(<Panel open={false} unreadCount={10} />);
    expect(screen.getByText('9+')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Expandir conversación' })).toHaveAccessibleDescription(
      '10 mensajes sin leer',
    );
  });
});

describe('MessagePanel variant="floating": Escape', () => {
  it('cierra la hoja superpuesta', conAncho('mobile', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Panel open onOpenChange={onOpenChange} />);
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  }));

  it('con la columna en escritorio, Escape no cierra', conAncho('desktop', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Panel open onOpenChange={onOpenChange} />);
    await user.keyboard('{Escape}');
    expect(onOpenChange).not.toHaveBeenCalled();
  }));

  it('al cerrar con Escape el foco vuelve al botón de expandir', conAncho('mobile', async () => {
    const user = userEvent.setup();
    function Controlado() {
      const [abierto, setAbierto] = useState(true);
      return <Panel open={abierto} onOpenChange={setAbierto} />;
    }
    render(<Controlado />);
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Expandir conversación' })).toHaveFocus();
  }));
});

describe('MessagePanel variant="floating": contenido', () => {
  it('con keepMounted sigue montado contraído, oculto; el clic de usuario lo devuelve y enfoca el campo', async () => {
    const user = userEvent.setup();
    function Controlado() {
      const [abierto, setAbierto] = useState(false);
      return (
        <Panel open={abierto} onOpenChange={setAbierto} composer={<textarea aria-label="Mensaje" />} />
      );
    }
    render(<Controlado />);
    expect(screen.getByText('Hilo', { selector: 'p' })).not.toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Expandir conversación' }));
    expect(screen.getByText('Hilo')).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Mensaje' })).toHaveFocus();
  });

  it('al contraer, el contenido sigue montado durante la salida y luego se oculta', () => {
    vi.useFakeTimers();
    const { rerender } = render(<Panel open />);
    rerender(<Panel open={false} />);
    expect(screen.getByText('Hilo')).toBeVisible();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText('Hilo')).not.toBeVisible();
  });

  it('con keepMounted={false} se desmonta al terminar la salida', () => {
    vi.useFakeTimers();
    const { rerender } = render(<Panel open keepMounted={false} />);
    rerender(<Panel open={false} keepMounted={false} />);
    expect(screen.queryByText('Hilo')).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByText('Hilo')).toBeNull();
  });

  it('toolbar y notice se pintan dentro del panel', () => {
    render(<Panel open toolbar={<span>Acciones</span>} notice={<span>Aviso</span>} />);
    expect(aside()).toContainElement(screen.getByText('Acciones'));
    expect(aside()).toContainElement(screen.getByText('Aviso'));
  });
});

describe('MessagePanel variant="floating": container', () => {
  it('sin container no usa portal', () => {
    const { container } = render(<Panel open />);
    expect(container).toContainElement(aside());
  });

  it('con container se pinta ahí; con null no se pinta', () => {
    const ranura = document.createElement('div');
    document.body.appendChild(ranura);
    const { container, rerender } = render(<Panel open container={ranura} />);
    expect(ranura).toContainElement(aside());
    expect(container).not.toContainElement(aside());
    rerender(<Panel open container={null} />);
    expect(screen.queryByRole('complementary')).toBeNull();
    ranura.remove();
  });

  it('FloatingPanelSlot entrega su elemento por slotRef', () => {
    let elemento: HTMLDivElement | null = null;
    render(<FloatingPanelSlot slotRef={(el) => { elemento = el; }} />);
    expect(elemento).toBeInstanceOf(HTMLDivElement);
  });
});
