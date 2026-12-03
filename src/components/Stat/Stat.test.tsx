import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShieldCheck } from 'lucide-react';
import { Card } from '../Card';
import { Stat, StatGroup } from './Stat';

// Lo visual (colores, medidas, columnas) se verifica en Storybook: jsdom no hace layout.

describe('Card variant="gradient"', () => {
  it('aplica el tono pedido y brand por defecto', () => {
    const { rerender } = render(<Card variant="gradient" data-testid="card" />);
    expect(screen.getByTestId('card')).toHaveAttribute('data-variant', 'gradient');
    expect(screen.getByTestId('card')).toHaveAttribute('data-tone', 'brand');

    for (const tone of ['primary', 'success', 'warning', 'danger'] as const) {
      rerender(<Card variant="gradient" tone={tone} data-testid="card" />);
      expect(screen.getByTestId('card')).toHaveAttribute('data-tone', tone);
    }
  });

  it('acepta cualquier color como entrada y tiene prioridad sobre el tono', () => {
    render(
      <Card variant="gradient" tone="success" gradientColor="#0ea5e9" data-testid="card" />,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('data-tone', 'custom');
    expect(card.style.getPropertyValue('--card-gradient-base')).toBe('#0ea5e9');
  });

  it('acepta una variable CSS como color de entrada', () => {
    render(<Card variant="gradient" gradientColor="var(--mi-marca)" data-testid="card" />);
    expect(screen.getByTestId('card').style.getPropertyValue('--card-gradient-base')).toBe(
      'var(--mi-marca)',
    );
  });

  it('reenvía className, style y atributos data-* a la raíz sin perder el color', () => {
    render(
      <Card
        variant="gradient"
        gradientColor="#0ea5e9"
        className="entrada"
        style={{ animationDelay: '90ms' }}
        data-testid="card"
        data-motion="in"
      />,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('entrada');
    expect(card.style.animationDelay).toBe('90ms');
    expect(card).toHaveAttribute('data-motion', 'in');
    expect(card.style.getPropertyValue('--card-gradient-base')).toBe('#0ea5e9');
  });

  it('tone y gradientColor no hacen nada en las otras variantes', () => {
    render(<Card variant="outlined" tone="danger" gradientColor="red" data-testid="card" />);
    const card = screen.getByTestId('card');
    expect(card).not.toHaveAttribute('data-tone');
    expect(card.style.getPropertyValue('--card-gradient-base')).toBe('');
  });

  it('estática: sin rol ni foco. Con onClick: botón accionable con Enter y Espacio', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Card variant="gradient" data-testid="card" />);
    expect(screen.getByTestId('card')).not.toHaveAttribute('role');
    expect(screen.getByTestId('card')).not.toHaveAttribute('tabindex');

    rerender(<Card variant="gradient" onClick={onClick} data-testid="card" />);
    const card = screen.getByRole('button');
    card.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});

describe('Stat variant="gradient"', () => {
  it('expone el título como dt y la cifra con su descripción como dd', () => {
    render(
      <StatGroup aria-label="Resumen de tus viajes">
        <Stat variant="gradient" label="Monitoreos activos" value={7} helpText="En 13 viajes" />
      </StatGroup>,
    );
    const term = screen.getByText('Monitoreos activos').closest('dt');
    expect(term).not.toBeNull();
    const definition = term!.nextElementSibling as HTMLElement;
    expect(definition.tagName).toBe('DD');
    expect(within(definition).getByText('7')).toBeInTheDocument();
    expect(within(definition).getByText('En 13 viajes')).toBeInTheDocument();
  });

  it('el grupo es una dl con nombre y cada tarjeta es un div hijo directo de ella', () => {
    render(
      <StatGroup aria-label="Resumen de tus viajes" data-testid="grupo">
        <Stat variant="gradient" label="Monitoreos activos" value={7} />
        <Stat variant="gradient" label="Monto asegurado" value="$18.7 M" />
      </StatGroup>,
    );
    const group = screen.getByTestId('grupo');
    expect(group.tagName).toBe('DL');
    expect(group).toHaveAccessibleName('Resumen de tus viajes');
    expect(group.children).toHaveLength(2);
    for (const card of Array.from(group.children)) {
      expect(card.tagName).toBe('DIV');
      expect(Array.from(card.children).map((child) => child.tagName)).toEqual(['DT', 'DD']);
    }
  });

  it('fuera de un grupo envuelve dt y dd en su propia dl', () => {
    const { container } = render(
      <Stat variant="gradient" label="Monitoreos activos" value={7} data-testid="card" />,
    );
    const list = container.querySelector('dl');
    expect(list).not.toBeNull();
    expect(Array.from(list!.children).map((child) => child.tagName)).toEqual(['DT', 'DD']);
    expect(screen.getByTestId('card')).toContainElement(list);
  });

  it('el icono es decorativo (aria-hidden) y queda dentro del dt', () => {
    render(
      <Stat variant="gradient" label="Monto asegurado" value="$18.7 M" icon={<ShieldCheck data-testid="icono" />} />,
    );
    const icon = screen.getByTestId('icono');
    expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(icon.closest('dt')).not.toBeNull();
  });

  it('ignora trend en esta variante y no lo deja caer al DOM', () => {
    const { container } = render(
      <Stat
        variant="gradient"
        label="Viajes cerrados"
        value={312}
        trend={{ direction: 'up', value: '+12 %' }}
        invertTrend
        data-testid="card"
      />,
    );
    expect(screen.queryByText('+12 %')).not.toBeInTheDocument();
    expect(screen.queryByText('Sube')).not.toBeInTheDocument();
    expect(screen.getByTestId('card')).not.toHaveAttribute('trend');
    expect(screen.getByTestId('card')).not.toHaveAttribute('invertTrend');
    expect(container.querySelector('[invertTrend], [inverttrend]')).toBeNull();
  });

  it('aplica el tono y el color de entrada a la tarjeta', () => {
    const { rerender } = render(
      <Stat variant="gradient" tone="success" label="Monto" value={1} data-testid="card" />,
    );
    expect(screen.getByTestId('card')).toHaveAttribute('data-tone', 'success');

    rerender(
      <Stat variant="gradient" gradientColor="#a855f7" label="Monto" value={1} data-testid="card" />,
    );
    expect(screen.getByTestId('card')).toHaveAttribute('data-tone', 'custom');
    expect(screen.getByTestId('card').style.getPropertyValue('--card-gradient-base')).toBe('#a855f7');
  });

  it('reenvía className, style y data-* a la raíz, también al cargar', () => {
    const props = {
      className: 'entrada',
      style: { animationDelay: '180ms' },
      'data-motion': 'in',
      'data-testid': 'card',
    };
    const { rerender } = render(<Stat variant="gradient" label="Monto" value={1} {...props} />);
    for (const loading of [false, true]) {
      rerender(<Stat variant="gradient" label="Monto" value={1} loading={loading} {...props} />);
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('entrada');
      expect(card.style.animationDelay).toBe('180ms');
      expect(card).toHaveAttribute('data-motion', 'in');
    }
  });

  it('la cifra es lg si es número (o cadena numérica) y md si es texto; size lo fuerza', () => {
    const { rerender } = render(<Stat variant="gradient" label="A" value={7} />);
    expect(screen.getByText('7')).toHaveAttribute('data-size', 'lg');

    rerender(<Stat variant="gradient" label="A" value="1,234" />);
    expect(screen.getByText('1,234')).toHaveAttribute('data-size', 'lg');

    rerender(<Stat variant="gradient" label="A" value="$18.7 M" />);
    expect(screen.getByText('$18.7 M')).toHaveAttribute('data-size', 'md');

    rerender(<Stat variant="gradient" label="A" value="$18.7 M" size="lg" />);
    expect(screen.getByText('$18.7 M')).toHaveAttribute('data-size', 'lg');

    rerender(<Stat variant="gradient" label="A" value={7} size="md" />);
    expect(screen.getByText('7')).toHaveAttribute('data-size', 'md');
  });

  it('sin descripción no pinta el espacio; con 0 o texto sí', () => {
    const { rerender } = render(<Stat variant="gradient" label="A" value={7} data-testid="card" />);
    expect(screen.getByText('7').parentElement!.children).toHaveLength(1);

    rerender(<Stat variant="gradient" label="A" value={7} helpText="" data-testid="card" />);
    expect(screen.getByText('7').parentElement!.children).toHaveLength(1);

    rerender(<Stat variant="gradient" label="A" value={7} helpText="En 13 viajes" data-testid="card" />);
    expect(screen.getByText('7').parentElement!.children).toHaveLength(2);
  });

  it('cargando: un solo bloque ocupado que conserva el nombre y no muestra la cifra', () => {
    render(
      <StatGroup aria-label="Resumen">
        <Stat variant="gradient" label="Monto asegurado" value="$18.7 M" loading data-testid="card" />
      </StatGroup>,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('aria-busy', 'true');
    expect(card).not.toHaveAttribute('data-variant');
    expect(screen.queryByText('$18.7 M')).not.toBeInTheDocument();
    expect(screen.getByText('Monto asegurado').tagName).toBe('DT');
    expect(screen.getByText('Cargando').tagName).toBe('DD');
  });

  it('con onClick es un botón que responde a Enter y Espacio', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Stat variant="gradient" label="Monitoreos activos" value={7} onClick={onClick} />);
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});

describe('Stat por defecto (sin cambios)', () => {
  it('sigue siendo una tarjeta outlined con tendencia y sin dl', () => {
    const { container } = render(
      <Stat label="Viajes activos" value="24" trend={{ direction: 'up', value: '+3' }} data-testid="card" />,
    );
    expect(screen.getByTestId('card')).toHaveAttribute('data-variant', 'outlined');
    expect(screen.getByText('+3')).toBeInTheDocument();
    expect(container.querySelector('dl, dt, dd')).toBeNull();
  });

  it('ignora tone, gradientColor y size sin pasarlos al DOM', () => {
    render(
      <Stat label="Viajes" value="24" tone="danger" gradientColor="red" size="md" data-testid="card" />,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('data-variant', 'outlined');
    expect(card).not.toHaveAttribute('data-tone');
    expect(card).not.toHaveAttribute('gradientcolor');
  });
});
