import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

const GENERICO = 'No se pudo completar la acción. Intenta de nuevo.';

function props(extra: Partial<ConfirmDialogProps> = {}): ConfirmDialogProps {
  return {
    open: true,
    onClose: vi.fn(),
    onConfirm: vi.fn(),
    title: 'Eliminar usuario',
    message: 'Esta acción no se puede deshacer.',
    ...extra,
  };
}

/** Promesa que se resuelve o rechaza a mano. */
function diferida() {
  let resolve!: () => void;
  let reject!: (e: unknown) => void;
  const promesa = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promesa, resolve, reject };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ConfirmDialog', () => {
  it('no renderiza nada cerrado y muestra titulo y mensaje abierto', () => {
    const { rerender } = render(<ConfirmDialog {...props({ open: false })} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    rerender(<ConfirmDialog {...props()} />);
    expect(screen.getByRole('dialog', { name: 'Eliminar usuario' })).toBeInTheDocument();
    expect(screen.getByText('Esta acción no se puede deshacer.')).toBeInTheDocument();
  });

  it('usa los textos por defecto y permite reemplazarlos', () => {
    const { rerender } = render(<ConfirmDialog {...props()} />);
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    rerender(<ConfirmDialog {...props({ confirmLabel: 'Eliminar', cancelLabel: 'Volver' })} />);
    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Volver' })).toBeInTheDocument();
  });

  it('Cancelar llama a onClose sin llamar a onConfirm', async () => {
    const p = props();
    render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(p.onClose).toHaveBeenCalledTimes(1);
    expect(p.onConfirm).not.toHaveBeenCalled();
  });

  it('Confirmar llama a onConfirm y, al terminar, a onClose', async () => {
    const p = props();
    render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(p.onConfirm).toHaveBeenCalledTimes(1);
    expect(p.onClose).toHaveBeenCalledTimes(1);
  });

  it('Escape, overlay y × cierran con onClose fuera del envio', async () => {
    const p = props();
    render(<ConfirmDialog {...p} />);
    await userEvent.keyboard('{Escape}');
    expect(p.onClose).toHaveBeenCalledTimes(1);
    const dialogo = screen.getByRole('dialog');
    await userEvent.click(dialogo.parentElement as HTMLElement);
    expect(p.onClose).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(p.onClose).toHaveBeenCalledTimes(3);
  });

  it('un doble clic rapido llama a onConfirm una sola vez', async () => {
    const d = diferida();
    const p = props({ onConfirm: vi.fn(() => d.promesa) });
    render(<ConfirmDialog {...p} />);
    const boton = screen.getByRole('button', { name: 'Confirmar' });
    await act(async () => {
      boton.click();
      boton.click();
    });
    expect(p.onConfirm).toHaveBeenCalledTimes(1);
    await act(async () => d.resolve());
  });

  it('durante el envio bloquea los botones y no cierra por ningun camino', async () => {
    const d = diferida();
    const p = props({ onConfirm: vi.fn(() => d.promesa) });
    render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    const confirmar = screen.getByRole('button', { name: 'Confirmar' });
    expect(confirmar).toBeDisabled();
    expect(confirmar).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('dialog').parentElement as HTMLElement);
    expect(p.onClose).not.toHaveBeenCalled();
    await act(async () => d.resolve());
    expect(p.onClose).toHaveBeenCalledTimes(1);
  });

  it('un rechazo muestra el texto generico y nunca Error.message', async () => {
    const p = props({ onConfirm: vi.fn(() => Promise.reject(new Error('SQLSTATE 23505 detalle interno'))) });
    render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(GENERICO);
    expect(screen.queryByText(/SQLSTATE/)).not.toBeInTheDocument();
  });

  it('un rechazo muestra errorMessage si viene', async () => {
    const p = props({
      errorMessage: 'No se pudo eliminar al usuario.',
      onConfirm: vi.fn(() => Promise.reject(new Error('detalle interno'))),
    });
    render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo eliminar al usuario.');
    expect(screen.queryByText(/detalle interno/)).not.toBeInTheDocument();
  });

  it('un rechazo no cierra, habilita los botones y permite reintentar', async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce(undefined);
    const p = props({ onConfirm });
    render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    await screen.findByRole('alert');
    expect(p.onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Confirmar' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onConfirm).toHaveBeenCalledTimes(2);
    expect(p.onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('una excepcion sincrona se trata como rechazo', async () => {
    const p = props({
      onConfirm: vi.fn(() => {
        throw new Error('x');
      }),
    });
    render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(GENERICO);
    expect(p.onClose).not.toHaveBeenCalled();
  });

  it('el foco inicial cae en la accion principal en normal y en Cancelar en danger', () => {
    const { unmount } = render(<ConfirmDialog {...props()} />);
    expect(screen.getByRole('button', { name: 'Confirmar' })).toHaveFocus();
    unmount();
    render(<ConfirmDialog {...props({ variant: 'danger' })} />);
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();
  });

  it('danger usa la variante danger en el boton de confirmar', () => {
    render(<ConfirmDialog {...props({ variant: 'danger' })} />);
    expect(screen.getByRole('button', { name: 'Confirmar' })).toHaveAttribute('data-variant', 'danger');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('devuelve el foco al elemento que abrio el dialogo al cerrar', async () => {
    function Host() {
      const [abierto, setAbierto] = useState(false);
      return (
        <>
          <button onClick={() => setAbierto(true)}>Abrir</button>
          <ConfirmDialog {...props({ open: abierto, onClose: () => setAbierto(false) })} />
        </>
      );
    }
    render(<Host />);
    const abrir = screen.getByRole('button', { name: 'Abrir' });
    abrir.focus();
    await userEvent.click(abrir);
    expect(screen.getByRole('button', { name: 'Confirmar' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(abrir).toHaveFocus();
  });

  it('al reabrir limpia el error y el estado de envio', async () => {
    const p = props({ onConfirm: vi.fn(() => Promise.reject(new Error('x'))) });
    const { rerender } = render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    await screen.findByRole('alert');
    rerender(<ConfirmDialog {...p} open={false} />);
    rerender(<ConfirmDialog {...p} open />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeEnabled();
  });

  it('desmontar con la promesa en vuelo no produce advertencias ni llama a onClose', async () => {
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {});
    const d = diferida();
    const p = props({ onConfirm: vi.fn(() => d.promesa) });
    const { unmount } = render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    unmount();
    await act(async () => d.reject(new Error('x')));
    expect(consola).not.toHaveBeenCalled();
    expect(p.onClose).not.toHaveBeenCalled();
  });

  it('cerrarlo desde fuera con la promesa en vuelo no actualiza estado ni llama a onClose', async () => {
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {});
    const d = diferida();
    const p = props({ onConfirm: vi.fn(() => d.promesa) });
    const { rerender } = render(<ConfirmDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    rerender(<ConfirmDialog {...p} open={false} />);
    await act(async () => d.resolve());
    expect(consola).not.toHaveBeenCalled();
    expect(p.onClose).not.toHaveBeenCalled();
  });
});
