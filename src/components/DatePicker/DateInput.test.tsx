import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DateInput } from './DateInput';
import { TimePicker } from './TimePicker';

/** Formulario mínimo como el de "Crear viaje": fecha y hora controladas por el consumidor. */
function FormularioFechaHora({ onConfirm }: { onConfirm?: (fecha: string, hora: string) => void }) {
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const falta = hora !== '' && fecha === '';
  return (
    <form>
      <DateInput aria-describedby="err" value={fecha} onChange={setFecha} invalid={falta} />
      <TimePicker value={hora} onChange={setHora} />
      {falta && <p id="err">Indica también la fecha.</p>}
      <button type="button" disabled={fecha === '' || hora === ''} onClick={() => onConfirm?.(fecha, hora)}>
        Confirmar
      </button>
    </form>
  );
}

describe('DateInput: confirmar la fecha tecleada', () => {
  it('flujo completo: teclear fecha, abrir TimePicker y elegir hora', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<FormularioFechaHora onConfirm={onConfirm} />);

    const campo = screen.getByPlaceholderText('DD/MM/AAAA');
    await user.click(campo);
    await user.keyboard('13/12/2026');
    await user.click(screen.getByRole('button', { name: 'Abrir horas' }));
    await user.click(within(screen.getByRole('listbox', { name: 'Horas' })).getByRole('option', { name: '09' }));
    await user.click(within(screen.getByRole('listbox', { name: 'Minutos' })).getByRole('option', { name: '30' }));

    expect(screen.queryByText('Indica también la fecha.')).not.toBeInTheDocument();
    expect(campo).not.toHaveAttribute('aria-invalid', 'true');
    const confirmar = screen.getByRole('button', { name: 'Confirmar' });
    expect(confirmar).toBeEnabled();
    await user.click(confirmar);
    expect(onConfirm).toHaveBeenCalledWith('2026-12-13', '09:30');
  });

  it('confirma al teclear el carácter que completa el formato', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateInput onChange={onChange} />);
    await user.click(screen.getByPlaceholderText('DD/MM/AAAA'));
    await user.keyboard('13/12/202');
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard('6');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('2026-12-13');
  });

  it('no confirma fechas incompletas ni inválidas', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateInput onChange={onChange} />);
    const campo = screen.getByPlaceholderText('DD/MM/AAAA');
    await user.click(campo);
    await user.keyboard('31/02/2026');
    await user.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    await user.clear(campo);
    await user.keyboard('1/1/26');
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('teclear y borrar: el valor confirmado refleja el texto final', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateInput clearable onChange={onChange} />);
    const campo = screen.getByPlaceholderText('DD/MM/AAAA');
    await user.click(campo);
    await user.keyboard('13/12/2026');
    expect(onChange).toHaveBeenLastCalledWith('2026-12-13');
    await user.keyboard('{Backspace}');
    // Texto incompleto: no se emite una fecha nueva, el valor vigente se conserva hasta salir.
    await user.tab();
    expect(campo).toHaveValue('13/12/2026');
    await user.clear(campo);
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith('');
    expect(campo).toHaveValue('');
  });

  it('respeta min y max al teclear', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateInput min="2026-12-14" max="2026-12-31" onChange={onChange} />);
    await user.click(screen.getByPlaceholderText('DD/MM/AAAA'));
    await user.keyboard('13/12/2026');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('un valor controlado que cambia desde fuera reemplaza el texto', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DateInput value="2026-01-05" onChange={() => {}} />);
    const campo = screen.getByPlaceholderText('DD/MM/AAAA');
    expect(campo).toHaveValue('05/01/2026');
    await user.click(campo);
    rerender(<DateInput value="2026-02-10" onChange={() => {}} />);
    expect(campo).toHaveValue('10/02/2026');
  });

  it('blur y Enter siguen confirmando', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateInput onChange={onChange} />);
    const campo = screen.getByPlaceholderText('DD/MM/AAAA');
    await user.click(campo);
    await user.keyboard('1/1/2026');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('2026-01-01');
  });
});
