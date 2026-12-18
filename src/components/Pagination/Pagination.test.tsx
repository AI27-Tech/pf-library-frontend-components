import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pagination } from './Pagination';

const noop = () => {};

describe('Pagination (modo cursor)', () => {
  it('habilita o deshabilita los botones segun hasPrevious y hasNext', () => {
    const { rerender } = render(
      <Pagination variant="cursor" hasPrevious={false} hasNext onPrevious={noop} onNext={noop} />,
    );
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeEnabled();
    rerender(
      <Pagination variant="cursor" hasPrevious hasNext={false} onPrevious={noop} onNext={noop} />,
    );
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
  });

  it('llama onPrevious y onNext una vez', async () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(<Pagination variant="cursor" hasPrevious hasNext onPrevious={onPrevious} onNext={onNext} />);
    await userEvent.click(screen.getByRole('button', { name: 'Anterior' }));
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('con loading no llama los manejadores y marca aria-busy', async () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(
      <Pagination variant="cursor" loading hasPrevious hasNext onPrevious={onPrevious} onNext={onNext} />,
    );
    expect(screen.getByRole('navigation', { name: 'Paginación' })).toHaveAttribute('aria-busy', 'true');
    const anterior = screen.getByRole('button', { name: 'Anterior' });
    const siguiente = screen.getByRole('button', { name: 'Siguiente' });
    expect(anterior).toHaveAttribute('aria-disabled', 'true');
    expect(siguiente).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(anterior);
    await userEvent.click(siguiente);
    expect(onPrevious).not.toHaveBeenCalled();
    expect(onNext).not.toHaveBeenCalled();
  });

  it('sin loading no marca aria-busy', () => {
    render(<Pagination variant="cursor" hasPrevious hasNext onPrevious={noop} onNext={noop} />);
    expect(screen.getByRole('navigation')).not.toHaveAttribute('aria-busy');
  });

  it('el boton pulsado conserva el foco al pasar a loading', async () => {
    const props = { variant: 'cursor', hasPrevious: true, hasNext: true, onPrevious: noop, onNext: noop } as const;
    const { rerender } = render(<Pagination {...props} />);
    const siguiente = screen.getByRole('button', { name: 'Siguiente' });
    await userEvent.click(siguiente);
    rerender(<Pagination {...props} loading />);
    expect(siguiente).toHaveFocus();
  });

  it('pasa el foco al boton opuesto si "Siguiente" queda deshabilitado tras pulsarlo', async () => {
    const props = { variant: 'cursor', hasPrevious: true, onPrevious: noop, onNext: noop } as const;
    const { rerender } = render(<Pagination {...props} hasNext />);
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    rerender(<Pagination {...props} hasNext={false} />);
    expect(screen.getByRole('button', { name: 'Anterior' })).toHaveFocus();
  });

  it('no roba el foco si un cambio posterior ocurre con el foco en otro control', async () => {
    const props = { variant: 'cursor', hasPrevious: true, onPrevious: noop, onNext: noop } as const;
    const { rerender } = render(
      <>
        <Pagination {...props} hasNext />
        <button type="button">Otro</button>
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    // La página nueva sí tiene siguiente: el botón pulsado no se pierde.
    rerender(
      <>
        <Pagination {...props} hasNext hasPrevious={false} />
        <button type="button">Otro</button>
      </>,
    );
    screen.getByRole('button', { name: 'Otro' }).focus();
    // Cambio posterior de hasNext sin interacción con la paginación.
    rerender(
      <>
        <Pagination {...props} hasNext={false} />
        <button type="button">Otro</button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Otro' })).toHaveFocus();
  });

  it('muestra "Página N" solo con page', () => {
    const { rerender } = render(
      <Pagination variant="cursor" hasPrevious hasNext onPrevious={noop} onNext={noop} />,
    );
    expect(screen.queryByText(/Página/)).not.toBeInTheDocument();
    rerender(<Pagination variant="cursor" page={3} hasPrevious hasNext onPrevious={noop} onNext={noop} />);
    expect(screen.getByText('Página 3')).toBeInTheDocument();
  });

  it('muestra "N resultados" solo con total, en singular y plural', () => {
    const base = { variant: 'cursor', hasPrevious: true, hasNext: true, onPrevious: noop, onNext: noop } as const;
    const { rerender } = render(<Pagination {...base} />);
    expect(screen.queryByText(/resultado/)).not.toBeInTheDocument();
    rerender(<Pagination {...base} total={248} />);
    expect(screen.getByText('248 resultados')).toBeInTheDocument();
    rerender(<Pagination {...base} total={1} />);
    expect(screen.getByText('1 resultado')).toBeInTheDocument();
    rerender(<Pagination {...base} total={0} />);
    expect(screen.getByText('0 resultados')).toBeInTheDocument();
  });

  it('anuncia página y resultados con aria-live polite', () => {
    render(<Pagination variant="cursor" page={2} total={10} hasPrevious hasNext onPrevious={noop} onNext={noop} />);
    expect(screen.getByText('Página 2')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText('10 resultados').closest('[aria-live]')).toHaveAttribute('aria-live', 'polite');
  });

  it('usa etiquetas por defecto en español', () => {
    render(<Pagination variant="cursor" hasPrevious hasNext onPrevious={noop} onNext={noop} />);
    expect(screen.getByRole('navigation', { name: 'Paginación' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeInTheDocument();
  });

  it('permite reemplazar las etiquetas', () => {
    render(
      <Pagination
        variant="cursor"
        page={2}
        total={5}
        hasPrevious
        hasNext
        onPrevious={noop}
        onNext={noop}
        previousLabel="Previous"
        nextLabel="Next"
        ariaLabel="Pager"
        pageLabel={(n) => `Page ${n}`}
        resultsLabel={(n) => `${n} results`}
      />,
    );
    expect(screen.getByRole('navigation', { name: 'Pager' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
    expect(screen.getByText('Page 2')).toBeInTheDocument();
    expect(screen.getByText('5 results')).toBeInTheDocument();
  });

  it('no muestra selector de tamaño de pagina', () => {
    render(<Pagination variant="cursor" hasPrevious hasNext onPrevious={noop} onNext={noop} />);
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('no acepta mezclar props de un modo en el otro (tipos)', () => {
    // @ts-expect-error `pageSize` no existe en el modo cursor
    render(<Pagination variant="cursor" pageSize={10} hasPrevious hasNext onPrevious={noop} onNext={noop} />);
    // @ts-expect-error `hasNext` no existe en el modo numérico
    render(<Pagination page={1} pageSize={10} total={5} onPageChange={noop} hasNext />);
  });
});

describe('Pagination (modo numerico, regresion)', () => {
  it('sigue siendo el modo por defecto y mantiene su comportamiento y etiquetas', async () => {
    const onPageChange = vi.fn();
    render(<Pagination page={2} pageSize={10} total={38} onPageChange={onPageChange} />);
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
    expect(screen.queryByRole('button', { name: 'Anterior' })).not.toBeInTheDocument();
  });

  it('acepta variant="numeric" explicito', () => {
    render(<Pagination variant="numeric" page={1} pageSize={10} total={30} onPageChange={noop} />);
    expect(screen.getByRole('button', { name: 'Page 3' })).toBeInTheDocument();
  });
});
