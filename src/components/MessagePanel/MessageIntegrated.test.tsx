import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MessageThread } from './MessageThread';
import { MessageComposer } from './MessageComposer';
import { groupMessages } from './groupMessages';
import type { Mensaje, MensajePendiente } from './types';

// Estilos y medidas se verifican en Storybook y en Chromium: jsdom no hace layout.
const dia = (d: number, h: number, min: number) => new Date(2026, 10, d, h, min, 0).toISOString();

function msg(secuencia: number, creadoEn: string, extra: Partial<Mensaje> = {}): Mensaje {
  return {
    id: `m-${secuencia}`,
    conversacionId: 'c-1',
    secuencia,
    clientMessageId: `cmid-${secuencia}`,
    audienciaAutor: 'Interno',
    aliasMostrado: 'Operaciones',
    cuerpo: `mensaje ${secuencia}`,
    creadoEn,
    actorReal: 'actor-a',
    ...extra,
  };
}

const esPropio = (m: Mensaje) => m.audienciaAutor === 'Cliente';
const propio = (secuencia: number, creadoEn: string, extra: Partial<Mensaje> = {}) =>
  msg(secuencia, creadoEn, { audienciaAutor: 'Cliente', aliasMostrado: 'Yo', actorReal: 'yo', ...extra });

describe('groupMessages con opciones', () => {
  it('sin opciones conserva el criterio de siempre (mismo autor, menos de 5 min)', () => {
    const [g] = groupMessages([msg(1, dia(9, 8, 0)), msg(2, dia(9, 8, 5))]);
    expect(g.items.map((i) => i.groupPosition)).toEqual(['single', 'single']);
  });

  it('con ventanaMs el límite se incluye ("a no más de")', () => {
    const [g] = groupMessages([msg(1, dia(9, 8, 0)), msg(2, dia(9, 8, 5))], { ventanaMs: 5 * 60_000 });
    expect(g.items.map((i) => i.groupPosition)).toEqual(['first', 'last']);
  });

  it('mismoLado reemplaza el criterio de autor', () => {
    const [g] = groupMessages([msg(1, dia(9, 8, 0)), msg(2, dia(9, 8, 1), { actorReal: 'actor-b' })], {
      ventanaMs: 5 * 60_000,
      mismoLado: () => true,
    });
    expect(g.items.map((i) => i.groupPosition)).toEqual(['first', 'last']);
  });
});

describe('MessageThread variant="integrated"', () => {
  const mensajes = [
    msg(1, dia(9, 8, 5)),
    msg(2, dia(9, 8, 7)),
    propio(3, dia(9, 8, 8)),
    propio(4, dia(9, 8, 20)),
    msg(5, dia(10, 9, 0)),
  ];

  it('es un log polite; cada día es una sección con su encabezado y centrado sin líneas', () => {
    render(<MessageThread variant="integrated" mensajes={mensajes} isOwn={esPropio} />);
    const log = screen.getByRole('log', { name: 'Mensajes' });
    expect(log).toHaveAttribute('aria-live', 'polite');
    const secciones = within(log).getAllByRole('region');
    expect(secciones).toHaveLength(2);
    const encabezados = within(log).getAllByRole('heading', { level: 3 });
    expect(encabezados[0]).toHaveTextContent(/^Lunes, 9 de noviembre$/);
    expect(secciones[0]).toHaveAccessibleName(encabezados[0].textContent!);
    expect(within(log).queryByRole('separator')).toBeNull();
  });

  it('el nivel del encabezado del día es configurable', () => {
    render(<MessageThread variant="integrated" mensajes={mensajes} isOwn={esPropio} dayHeadingLevel={2} />);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);
  });

  it('usa «Hoy» y «Ayer» de los labels', () => {
    const hoy = new Date();
    const ayer = new Date();
    ayer.setDate(hoy.getDate() - 1);
    render(
      <MessageThread
        variant="integrated"
        mensajes={[msg(1, ayer.toISOString()), msg(2, hoy.toISOString())]}
        isOwn={esPropio}
        labels={{ today: 'Today' }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Ayer' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
  });

  it('una racha lleva una sola hora, en <time dateTime>, arriba de su primer mensaje', () => {
    const { container } = render(<MessageThread variant="integrated" mensajes={mensajes} isOwn={esPropio} />);
    const horas = container.querySelectorAll('time');
    // Racha 1 (m1+m2), racha 2 (m3), racha 3 (m4, 12 min después), racha 4 (m5, otro día).
    expect(horas).toHaveLength(4);
    expect(horas[0]).toHaveAttribute('dateTime', mensajes[0].creadoEn);
    expect(horas[0].textContent).toMatch(/\d{1,2}:\d{2}/);
    const primeraRacha = horas[0].parentElement!.parentElement!;
    expect(primeraRacha.children[0]).toBe(horas[0].parentElement);
    expect(within(primeraRacha).getByText('mensaje 1')).toBeInTheDocument();
    expect(within(primeraRacha).getByText('mensaje 2')).toBeInTheDocument();
  });

  it('groupWindowMs controla la ventana de la racha', () => {
    const dos = [msg(1, dia(9, 8, 0)), msg(2, dia(9, 8, 3))];
    const { container, rerender } = render(
      <MessageThread variant="integrated" mensajes={dos} isOwn={esPropio} groupWindowMs={2 * 60_000} />,
    );
    expect(container.querySelectorAll('time')).toHaveLength(2);
    rerender(<MessageThread variant="integrated" mensajes={dos} isOwn={esPropio} groupWindowMs={5 * 60_000} />);
    expect(container.querySelectorAll('time')).toHaveLength(1);
  });

  it('no muestra el nombre del otro lado por defecto; showAuthor lo muestra una vez por racha', () => {
    const { rerender } = render(<MessageThread variant="integrated" mensajes={mensajes} isOwn={esPropio} />);
    expect(screen.queryByText('Operaciones')).toBeNull();
    rerender(<MessageThread variant="integrated" mensajes={mensajes} isOwn={esPropio} showAuthor />);
    // Dos rachas del otro lado (m1+m2 y m5); el propio nunca muestra su nombre.
    expect(screen.getAllByText('Operaciones')).toHaveLength(2);
    expect(screen.queryByText('Yo')).toBeNull();
  });

  it('con showAuthor, un cambio de autor del mismo lado abre otra racha', () => {
    const dos = [msg(1, dia(9, 8, 0)), msg(2, dia(9, 8, 1), { aliasMostrado: 'Otra', actorReal: 'actor-b' })];
    render(<MessageThread variant="integrated" mensajes={dos} isOwn={esPropio} showAuthor />);
    expect(screen.getByText('Operaciones')).toBeInTheDocument();
    expect(screen.getByText('Otra')).toBeInTheDocument();
  });

  it('el texto respeta saltos de línea (pre-wrap) y no se parte en nodos', () => {
    render(<MessageThread variant="integrated" mensajes={[msg(1, dia(9, 8, 0), { cuerpo: 'a\n\nb' })]} isOwn={esPropio} />);
    expect(screen.getByText(/a\s+b/).textContent).toBe('a\n\nb');
  });

  it('«Cargar mensajes anteriores» pide la historia y muestra loadingPrevious mientras carga', async () => {
    const onCargarAnteriores = vi.fn();
    const { rerender } = render(
      <MessageThread variant="integrated" mensajes={mensajes} isOwn={esPropio} hayMas onCargarAnteriores={onCargarAnteriores} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cargar mensajes anteriores' }));
    expect(onCargarAnteriores).toHaveBeenCalledTimes(1);
    rerender(
      <MessageThread
        variant="integrated"
        mensajes={mensajes}
        isOwn={esPropio}
        hayMas
        onCargarAnteriores={onCargarAnteriores}
        loadingPrevious
        labels={{ loadingPrevious: 'Buscando…' }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Buscando…' })).toBeDisabled();
  });

  it('los pendientes van al final: «Enviando…» y, si falló, «No se envió» con «Reintentar»', async () => {
    const onRetry = vi.fn();
    const pendientes: MensajePendiente[] = [
      { clientMessageId: 'p1', cuerpo: 'enviando uno', creadoEn: dia(10, 9, 5), deliveryStatus: 'sending' },
      { clientMessageId: 'p2', cuerpo: 'falló uno', creadoEn: dia(10, 9, 6), deliveryStatus: 'failed', onRetry },
    ];
    render(<MessageThread variant="integrated" mensajes={mensajes} isOwn={esPropio} pendientes={pendientes} />);
    expect(screen.getByText('Enviando…')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('No se envió');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalled();
    const log = screen.getByRole('log');
    expect(log.textContent!.indexOf('enviando uno')).toBeGreaterThan(log.textContent!.indexOf('mensaje 5'));
  });

  it('un pendiente confirmado por el servidor deja de verse', () => {
    const confirmado = msg(6, dia(10, 9, 5), { clientMessageId: 'p1', cuerpo: 'confirmado' });
    render(
      <MessageThread
        variant="integrated"
        mensajes={[...mensajes, confirmado]}
        isOwn={esPropio}
        pendientes={[{ clientMessageId: 'p1', cuerpo: 'confirmado', creadoEn: dia(10, 9, 5), deliveryStatus: 'sending' }]}
      />,
    );
    expect(screen.getAllByText('confirmado')).toHaveLength(1);
    expect(screen.queryByText('Enviando…')).toBeNull();
  });

  it('con loading muestra tres burbujas de esqueleto con role="status" y nombre accesible', () => {
    const { container } = render(<MessageThread variant="integrated" mensajes={[]} isOwn={esPropio} loading />);
    const estado = screen.getByRole('status', { name: 'Cargando mensajes' });
    expect(estado.children).toHaveLength(3);
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
  });

  it('el nombre del estado de carga sale de labels', () => {
    render(<MessageThread variant="integrated" mensajes={[]} isOwn={esPropio} loading labels={{ loadingMessages: 'Loading' }} />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });

  it('sin mensajes muestra el texto vacío o emptyState', () => {
    const { rerender } = render(<MessageThread variant="integrated" mensajes={[]} isOwn={esPropio} />);
    expect(screen.getByText('Aún no hay mensajes')).toBeInTheDocument();
    rerender(<MessageThread variant="integrated" mensajes={[]} isOwn={esPropio} emptyState={<p>Escribe el primero</p>} />);
    expect(screen.getByText('Escribe el primero')).toBeInTheDocument();
  });

  it('locale y formatTime/formatDay propios se respetan', () => {
    render(
      <MessageThread
        variant="integrated"
        mensajes={[msg(1, dia(9, 8, 5))]}
        isOwn={esPropio}
        formatTime={(iso) => `h:${iso.slice(0, 4)}`}
        formatDay={() => 'Día propio'}
      />,
    );
    expect(screen.getByText('h:2026')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Día propio' })).toBeInTheDocument();
  });

  it('locale cambia el idioma del día', () => {
    render(<MessageThread variant="integrated" mensajes={[msg(1, dia(9, 8, 5))]} isOwn={esPropio} locale="en-US" />);
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(/Monday, November 9/);
  });

  it('el divisor «Mensajes nuevos» abre una racha nueva', () => {
    render(<MessageThread variant="integrated" mensajes={[msg(1, dia(9, 8, 0)), msg(2, dia(9, 8, 1))]} isOwn={esPropio} ultimaSecuenciaLeida={1} />);
    expect(screen.getByText('Mensajes nuevos')).toBeInTheDocument();
  });

  it('renderAttachments y renderAudit siguen disponibles', () => {
    render(
      <MessageThread
        variant="integrated"
        mensajes={[msg(1, dia(9, 8, 0))]}
        isOwn={esPropio}
        renderAttachments={() => <span>adjunto</span>}
        renderAudit={() => <span>auditoría</span>}
      />,
    );
    expect(screen.getByText('adjunto')).toBeInTheDocument();
    expect(screen.getByText('auditoría')).toBeInTheDocument();
  });

  it('sin variant sigue siendo la lista de siempre (divisor de día, sin secciones)', () => {
    const { container } = render(<MessageThread mensajes={mensajes} isOwn={esPropio} />);
    expect(screen.queryByRole('heading')).toBeNull();
    expect(container.querySelectorAll('time')).toHaveLength(0);
    expect(screen.getByRole('log')).toBeInTheDocument();
  });
});

describe('MessageThread integrated: desplazamiento', () => {
  const originalScrollHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
  const originalClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');

  afterEach(() => {
    if (originalScrollHeight) Object.defineProperty(HTMLElement.prototype, 'scrollHeight', originalScrollHeight);
    if (originalClientHeight) Object.defineProperty(HTMLElement.prototype, 'clientHeight', originalClientHeight);
  });

  /** jsdom no hace layout: el alto sale del número de burbujas (100 px cada una). */
  function simularAltos() {
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get() {
        return this.getAttribute('role') === 'log' ? this.querySelectorAll('[class*="bubble"]').length * 100 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get() {
        return this.getAttribute('role') === 'log' ? 300 : 0;
      },
    });
  }

  const hilo = (n: number, desde = 1) =>
    Array.from({ length: n }, (_, i) => msg(desde + i, dia(9, 8, i), { actorReal: `a${i}` }));

  it('al abrir baja al final', () => {
    simularAltos();
    render(<MessageThread variant="integrated" mensajes={hilo(6)} isOwn={esPropio} />);
    expect(screen.getByRole('log').scrollTop).toBe(600);
  });

  it('al llegar un mensaje nuevo baja si se estaba al final', () => {
    simularAltos();
    const { rerender } = render(<MessageThread variant="integrated" mensajes={hilo(6)} isOwn={esPropio} />);
    rerender(<MessageThread variant="integrated" mensajes={hilo(7)} isOwn={esPropio} />);
    expect(screen.getByRole('log').scrollTop).toBe(700);
  });

  it('si la persona subió a leer no baja y avisa con «1 mensaje nuevo»', async () => {
    simularAltos();
    const { rerender } = render(<MessageThread variant="integrated" mensajes={hilo(6)} isOwn={esPropio} />);
    const log = screen.getByRole('log');
    log.scrollTop = 0;
    fireEvent.scroll(log);
    rerender(<MessageThread variant="integrated" mensajes={hilo(7)} isOwn={esPropio} />);
    expect(log.scrollTop).toBe(0);
    await userEvent.click(screen.getByRole('button', { name: '1 mensaje nuevo' }));
    expect(log.scrollTop).toBe(700);
  });

  it('un envío propio baja aunque se haya subido a leer', () => {
    simularAltos();
    const { rerender } = render(<MessageThread variant="integrated" mensajes={hilo(6)} isOwn={esPropio} />);
    const log = screen.getByRole('log');
    log.scrollTop = 0;
    fireEvent.scroll(log);
    rerender(
      <MessageThread
        variant="integrated"
        mensajes={hilo(6)}
        isOwn={esPropio}
        pendientes={[{ clientMessageId: 'p', cuerpo: 'hola', creadoEn: dia(9, 9, 0), deliveryStatus: 'sending' }]}
      />,
    );
    expect(log.scrollTop).toBe(700);
  });

  it('scrollThreshold decide qué tan cerca del final cuenta como "al final"', () => {
    simularAltos();
    const { rerender } = render(<MessageThread variant="integrated" mensajes={hilo(6)} isOwn={esPropio} scrollThreshold={500} />);
    const log = screen.getByRole('log');
    // Alto 600, ventana 300: en 200 faltan 100 px, dentro del umbral.
    log.scrollTop = 200;
    fireEvent.scroll(log);
    rerender(<MessageThread variant="integrated" mensajes={hilo(7)} isOwn={esPropio} scrollThreshold={500} />);
    expect(log.scrollTop).toBe(700);
  });

  it('al anteponer historia conserva el punto que se leía', () => {
    simularAltos();
    const { rerender } = render(<MessageThread variant="integrated" mensajes={hilo(6, 10)} isOwn={esPropio} />);
    const log = screen.getByRole('log');
    log.scrollTop = 40;
    fireEvent.scroll(log);
    rerender(<MessageThread variant="integrated" mensajes={[...hilo(4, 6), ...hilo(6, 10)]} isOwn={esPropio} />);
    // Se agregaron 4 burbujas (400 px) arriba.
    expect(log.scrollTop).toBe(440);
  });

  it('autoScroll={false} no desplaza', () => {
    simularAltos();
    render(<MessageThread variant="integrated" mensajes={hilo(6)} isOwn={esPropio} autoScroll={false} />);
    expect(screen.getByRole('log').scrollTop).toBe(0);
  });
});

describe('MessageComposer variant="integrated"', () => {
  function Caja(props: Partial<React.ComponentProps<typeof MessageComposer>>) {
    const [value, setValue] = useState(props.value ?? '');
    return <MessageComposer variant="integrated" onSend={() => undefined} {...props} value={value} onChange={setValue} />;
  }

  it('Enter envía el cuerpo recortado con un clientMessageId; Shift+Enter agrega un salto', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<Caja onSend={onSend} />);
    const campo = screen.getByRole('textbox', { name: 'Mensaje' });
    await user.type(campo, '  hola  {Shift>}{Enter}{/Shift}mundo  ');
    expect(onSend).not.toHaveBeenCalled();
    expect(campo).toHaveValue('  hola  \nmundo  ');
    await user.keyboard('{Enter}');
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend.mock.calls[0][0].cuerpo).toBe('hola  \nmundo');
    expect(onSend.mock.calls[0][0].clientMessageId).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('un texto vacío o de solo espacios no se envía y el botón queda bloqueado', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<Caja onSend={onSend} />);
    const enviar = screen.getByRole('button', { name: 'Enviar mensaje' });
    expect(enviar).toBeDisabled();
    await user.type(screen.getByRole('textbox'), '   {Enter}');
    expect(onSend).not.toHaveBeenCalled();
    expect(enviar).toBeDisabled();
  });

  it('no envía con Enter mientras se compone con un IME', () => {
    const onSend = vi.fn();
    render(<Caja value="texto" onSend={onSend} />);
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', isComposing: true });
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', keyCode: 229 });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('con sending el botón se bloquea y el campo sigue libre; Enter no envía ni mete salto', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<Caja value="siguiente" sending onSend={onSend} />);
    const campo = screen.getByRole('textbox');
    expect(campo).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeDisabled();
    await user.type(campo, ' más{Enter}');
    expect(campo).toHaveValue('siguiente más');
    expect(onSend).not.toHaveBeenCalled();
  });

  it('en la variante por defecto, sending sigue bloqueando el campo (sin cambios)', () => {
    render(<MessageComposer value="x" onChange={() => undefined} onSend={() => undefined} sending />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it.each([
    [{ disabled: true }, 'No disponible'],
    [{ estadoConversacion: 'solo_lectura' as const }, 'Conversación en solo lectura'],
    [{ estadoConversacion: 'cerrada' as const }, 'Conversación cerrada'],
  ])('bloqueado (%j): el campo se deshabilita y el marcador explica por qué', (props, texto) => {
    render(<Caja {...props} />);
    const campo = screen.getByRole('textbox');
    expect(campo).toBeDisabled();
    expect(campo).toHaveAttribute('placeholder', texto);
    expect(screen.getByRole('button', { name: 'Enviar mensaje' })).toBeDisabled();
  });

  it('los marcadores salen de labels y textoSoloLectura gana en solo lectura', () => {
    const { rerender } = render(<Caja estadoConversacion="cerrada" labels={{ closed: 'Closed' }} />);
    expect(screen.getByRole('textbox')).toHaveAttribute('placeholder', 'Closed');
    rerender(<Caja estadoConversacion="solo_lectura" textoSoloLectura="Escribe hasta el 20" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('placeholder', 'Escribe hasta el 20');
  });

  it('sin onAttach no hay botón de adjuntar; con onAttach sí', async () => {
    const onAttach = vi.fn();
    const { rerender } = render(<Caja />);
    expect(screen.queryByRole('button', { name: 'Adjuntar archivo' })).toBeNull();
    rerender(<Caja onAttach={onAttach} />);
    await userEvent.click(screen.getByRole('button', { name: 'Adjuntar archivo' }));
    expect(onAttach).toHaveBeenCalled();
  });

  it('el campo crece con el texto (altura = scrollHeight)', () => {
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', { configurable: true, get: () => 96 });
    try {
      render(<Caja value="uno\ndos" />);
      expect(screen.getByRole('textbox').style.height).toBe('96px');
    } finally {
      if (original) Object.defineProperty(HTMLElement.prototype, 'scrollHeight', original);
    }
  });

  it('el botón y el campo conviven en la misma caja', () => {
    render(<Caja />);
    const caja = screen.getByRole('textbox').parentElement!;
    expect(within(caja).getByRole('button', { name: 'Enviar mensaje' })).toBeInTheDocument();
  });
});
