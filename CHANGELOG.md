# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]
### Agregado
- **`ConfirmDialog`**: diálogo de confirmación listo para usar, construido sobre `Modal`, `Button` y `Alert`.

### Documentación
- **README**: se actualiza la lista de componentes, el stack, los comandos de prueba, el CI, la publicación por release y la versión de `package.json`. Se corrige el texto con codificación dañada.

#### 2026:12:18 14:00
**Resumen:** Componente `ConfirmDialog` para confirmar acciones, con envío único, error dentro del diálogo y reintento. Props: `open`, `onClose`, `onConfirm` (síncrona o con promesa), `title`, `message`, `confirmLabel` ("Confirmar"), `cancelLabel` ("Cancelar"), `variant` (`"normal"` | `"danger"`), `errorMessage`, `size` y `className`.
**Cambios:**
- Mientras `onConfirm` está en vuelo, ambos botones se bloquean, "Confirmar" muestra `loading` y un guardia evita el doble envío. `Escape`, clic en el overlay y "×" no cierran. Al resolverse se llama a `onClose`.
- Si `onConfirm` se rechaza, el diálogo sigue abierto, muestra un `Alert` `danger` (`role="alert"`) con `errorMessage` o, si no viene, "No se pudo completar la acción. Intenta de nuevo.", y vuelve a habilitar los botones. Nunca se muestra `Error.message`. Al reabrir se limpian el error y el envío. Si se desmonta o se cierra desde fuera con la promesa en vuelo, no se actualiza estado ni se llama a `onClose`.
- Foco inicial explícito: "Cancelar" en `danger`, "Confirmar" en `normal` (no depende del orden de foco de `Modal`). Tras un error el foco vuelve a "Confirmar". El retorno del foco al cerrar lo hace `Modal`.
- `danger` usa `Button variant="danger"` en confirmar y conserva `role="dialog"`. `Modal` no cambia.
- Sin tokens, colores ni dependencias nuevas. Pruebas y stories nuevas.
**Archivos modificados:**
- `src/components/ConfirmDialog/ConfirmDialog.tsx` (nuevo)
- `src/components/ConfirmDialog/ConfirmDialog.module.css` (nuevo)
- `src/components/ConfirmDialog/ConfirmDialog.stories.tsx` (nuevo)
- `src/components/ConfirmDialog/ConfirmDialog.test.tsx` (nuevo)
- `src/components/ConfirmDialog/index.ts` (nuevo)
- `src/index.ts`
- `CHANGELOG.md`

- **`Pagination variant="cursor"`** ("Anterior" y "Siguiente") para APIs que paginan por cursor opaco y no devuelven total ni tamaño de página. El modo numérico no cambia.

#### 2026:12:17 16:50
**Resumen:** `Pagination` tiene una variante `cursor`. Props: `hasPrevious`, `hasNext`, `onPrevious`, `onNext`, `page` ("Página N" solo si se da), `total` ("N resultados" / "1 resultado" solo si se da), `loading`, `previousLabel`, `nextLabel`, `ariaLabel`, `pageLabel`, `resultsLabel` y `className`. Textos por defecto en español, sin selector de tamaño de página.
**Cambios:**
- Con `loading`, los botones ignoran pulsaciones y el `nav` marca `aria-busy="true"`. Usan `aria-disabled` y no `disabled`, para que el botón pulsado conserve el foco. Si tras pulsar un botón este queda deshabilitado porque ya no hay más páginas, el foco pasa al botón opuesto si está habilitado.
- `page` y `total` se anuncian con `aria-live="polite"`. Mismo diseño que el modo numérico (botones `.page` fantasma, indicador de página sin fondo, hover de los botones con el resaltado de la página activa, total en negritas a la izquierda); en puntero táctil el área mínima es `--ui-touch-target-min`; en móvil la información va arriba y los controles ocupan todo el ancho.
- Tipos: `PaginationProps` es ahora la unión discriminada `PaginationNumericProps | PaginationCursorProps` por `variant` (`"numeric"` por defecto); los props de un modo no se aceptan en el otro. Se exportan `PaginationNumericProps` y `PaginationCursorProps`. Todo uso numérico existente sigue compilando; solo dejaría de compilar una `interface` que haga `extends PaginationProps`.
- Sin tokens, colores ni dependencias nuevas. Pruebas y stories nuevas.
**Archivos modificados:**
- `src/components/Pagination/Pagination.tsx`
- `src/components/Pagination/Pagination.module.css`
- `src/components/Pagination/Pagination.stories.tsx`
- `src/components/Pagination/Pagination.test.tsx` (nuevo)
- `src/components/Pagination/index.ts`
- `src/index.ts`
- `docs/css-classes.manifest.json`
- `CHANGELOG.md`

## [0.3.0-beta.4] — 2026-12-17

### Corregido
- **`DateInput`**: la fecha tecleada se confirma (`onChange`) en cuanto el texto completa `DD/MM/AAAA` con una fecha válida y dentro de `min`/`max`, sin esperar al blur. Antes, abrir un selector vecino sin quitar el foco al campo (por ejemplo "Abrir horas" de `TimePicker`) dejaba la fecha sin confirmar, el formulario la daba por vacía y deshabilitaba su botón. Blur y Enter siguen confirmando igual; un texto incompleto, inválido (`31/02/2026`) o fuera de rango no emite nada. Story nueva `WithTimePicker`.
## [0.3.0-beta.3] — 2026-12-02
### Agregado
- **`Card` variante `gradient`** (`tone`, `gradientColor`): tarjeta con degradado cuyo color principal es una entrada (un tono del tema o cualquier color CSS). El texto blanco cumple 4.5:1 con cualquier color y en los dos temas. **`Stat variant="gradient"`** (`size`) y **`StatGroup`** (cuadrícula que responde al ancho de su contenedor).
- **`Tabs`**: variante `line`, `count` plano en `Tab`, ranura `trailing` en `TabList`, `focusStyle` (`inset` | `outline`), `activationMode="manual"`, `sharedPanel` (un `TabPanel` sin `value`) y `loading`.
- **`Table`**: variante `card`, densidad `spacious`, `hoverable="accent"`, `allowUnsort` (tercer estado del orden) y `loading` en bloque único para `card`.
- **`Sidebar`**: variante `floating` (tarjeta flotante con tooltip al contraer y modo superpuesto bajo 64 rem), `typography`, `focusStyle`, `togglePosition`, `collapseLabel` y `expandLabel`.
- **`MessagePanel variant="floating"`**: panel de alto completo que se oculta como franja o burbuja (`collapsedAs`, `anchor`, `icon`, `unreadCount`, `container`, `focusStyle`, `ariaLabel`) y **`FloatingPanelSlot`**.
- **`Alert`**: parpadeo con `blink`, `blinkIterations` y `blinkPaused`. Sin parpadeo con movimiento reducido ni colores forzados; la duración nunca baja de 1 s.
- **`Input` y `DateInput`**: prop `format` (validación de captura) y `sanitizeInput`.
- Tokens nuevos: `--ui-gradient-*`, `--ui-tab(s)-*`, `--ui-table-*`, `--ui-floating-*`, `--ui-sidebar-*`, `--ui-alert-blink-*`, `--ui-focus-outline-*`, `--ui-radius-2xl` y `-3xl`, `--ui-shadow-floating`, `--ui-z-sidebar` y `--ui-z-floating`. Los valores por defecto no cambian lo que ya existía.
- **`Form size="lg"`**: preajuste de formularios grandes. Fija 40 px entre secciones, 24 px entre filas, título de sección de 15 px, etiquetas en mayúsculas pequeñas, 8 px entre etiqueta y control, radio de 8 px y alto mínimo de 49 px, y propaga `size="lg"` a `Input`, `Select`, `Textarea`, `DateInput`, `TimePicker` y `DateTimeInput`. Un `size` propio del control gana. No cambia `Switch`, `Checkbox` ni `Radio`. Sin `size`, el formulario se ve igual que antes.
- **`Form responsive="container"`**: las filas se apilan según el ancho del propio formulario (menos de 40 rem) y no el de la ventana. Por defecto sigue siendo `"viewport"`.
- **`width`, `minWidth` y `maxWidth`** en `Input`, `Select`, `Textarea`, `DateInput`, `TimePicker` y `FormField`: `"full"` (por defecto), `"auto"`, `"xs"` a `"xl"` o una longitud CSS. Nunca desbordan su contenedor. Tipo exportado: `ControlWidth`.
- **`FormField`**: `labelEnd` (control a la derecha de la etiqueta; con menos de 40 rem de ancho baja debajo del control, a 12 px), `labelVariant` (`"default"` | `"caps"`) y `align` (`"start"` | `"center"` | `"end"`).
- **`FormRow`**: `columns` acepta una plantilla (`"2fr 1fr"`) y `align` alinea en vertical campos de distinta altura.
- **`SortableFieldList`**: dentro de `Form size="lg"` la etiqueta de cada posición usa el estilo de etiqueta de campo, con 24 px entre posiciones y 16 px hasta el botón de agregar.
- Tokens nuevos: `--ui-form-*` (ver `tokens.css`), `--ui-control-radius`, `--ui-control-min-height` y `--ui-control-width-xs` a `-xl` (6, 10, 16, 24 y 32 rem).
- **`Select`** (las dos variantes): la lista de opciones se muestra en un `Popover`, fuera del campo y encima de un `Modal` o de cualquier contenedor con `overflow`, que antes la recortaban. Tiene el ancho del campo, se abre arriba si abajo no cabe y `Escape` cierra solo la lista. La lista es un `listbox` con opciones `role="option"` (en la variante por defecto siguen siendo `button`); el disparador lleva `aria-haspopup`, `aria-expanded` y `aria-controls`. Prop nueva `listLabel` para el nombre de la lista (por defecto el `placeholder` o `"Opciones"`). `Popover` acepta `role="presentation"`. La clase `dropdown` queda sin uso y se conserva por compatibilidad.
- **Estados `loading` del portal cliente** (brief 8). Cada uno mide lo mismo que cargado (±1 px, medido en Chromium en las tres anchuras durante el desarrollo, sin prueba automática por ahora) y avisa con `aria-busy="true"` y un solo `role="status"` con el texto "Cargando" (prop `labels`, tipo `LoadingLabels`). `Timeline` ya tenía `loading` y no cambia; `Switch`, `Checkbox` y el arrastre de `SortableFieldList` quedan sin estado de carga:
  - **`Form loading`**: baja por el contexto a los controles. Las secciones, las etiquetas y el texto de `Radio` se pintan; `Input`, `Select` (las dos variantes), `Textarea`, `DateInput`, `TimePicker` y `DateTimeInput` son una barra del alto del control y con su radio. `FormField` no muestra ayuda ni error y `FormActions` deshabilita sus botones. No se envía. `Switch`, `Checkbox` y `SortableFieldList` se pintan como siempre: un formulario en carga no debe llevarlos.
  - **`DescriptionList loading`** y `loadingItems`: pinta los nombres de `items` y una barra por valor; respeta `columns` y `orientation`.
  - **`Alert loading`** y `loadingLines`: contorno neutro sin tono, icono ni botón de cerrar; `role="status"`, no `alert`.
  - **`Badge loading`** y `loadingWidth` (7rem por defecto): barra del alto y la forma del badge.
- **`MessageThread variant="integrated"`** (la «Parte B» del panel de mensajes que había quedado pendiente): hilo sin fondo, bordes ni divisores. El día es un texto centrado dentro de una `section` con su encabezado (`dayHeadingLevel`, `h3` por defecto). Los mensajes seguidos del mismo lado, del mismo día y a no más de `groupWindowMs` (5 min por defecto) forman una racha con una sola hora (`<time dateTime>`) arriba de su primer mensaje. La esquina del lado del autor se reduce en el último mensaje de la racha; el texto respeta saltos de línea y corta palabras largas y URLs. «Cargar mensajes anteriores» es un enlace de texto centrado. Los pendientes van al final, atenuados, con «Enviando…» o «No se envió» y «Reintentar». Baja al final al abrir y con cada mensaje nuevo salvo que se haya subido a leer (`scrollThreshold`, 4 rem por defecto); al anteponer historia conserva el punto de lectura aunque `loadingPrevious` no cambie. Carga: tres burbujas de `Skeleton` en un `role="status"` con nombre de `labels.loadingMessages`. Props nuevas de `MessageThread`: `variant`, `groupWindowMs`, `showAuthor` (`false` por defecto: el nombre del otro lado no se repite; con `true` la racha también se corta al cambiar de autor), `scrollThreshold`, `dayHeadingLevel`, `locale`, `formatTime` y `formatDay`. `locale` (`es-MX`), `formatTime` y `formatDay` también aplican a la variante `default`; `labels` de `MessageThread` acepta ahora también las claves de `BUBBLE_LABELS` (`sending`, `failed`, `retry`).
- **`MessageComposer variant="integrated"`**: una sola caja redondeada con borde suave, el campo arriba y el botón de enviar abajo a la derecha. El campo crece hasta `--ui-composer-max-lines` líneas y luego se desplaza. Enter envía, Shift+Enter agrega un salto, no envía durante un IME y el cuerpo se envía recortado. Con `sending` solo se bloquea el botón y el campo sigue libre. Con `disabled`, `solo_lectura` o `cerrada` el marcador explica por qué. Sin adjuntos salvo que se pase `onAttach`. Foco visible con `:focus-within`.
- **`groupMessages(mensajes, opciones?)`**: `opciones.ventanaMs` y `opciones.mismoLado`. Sin opciones el criterio no cambia. Se exportan `mismoAutor`, `GroupMessagesOptions`, `MessageThreadVariant` y `MessageComposerVariant`.
- **`MessageBubble`**: `locale` y `formatTime`.
- **`LIST_LABELS`**: `messages` («Mensajes») y `loadingMessages` («Cargando mensajes»). **`COMPOSER_LABELS`**: `closed` («Conversación cerrada») y `unavailable` («No disponible»).
- **`Timeline fit="fill"`** (solo con orientación horizontal; por defecto `"scroll"`, igual que antes): sin relleno lateral ni `scrollIntoView`; los puntos se reparten el ancho por igual y cada etiqueta queda centrada bajo su marcador, con el primero y el último completos. Si no caben con `minItemWidth`, la fila sigue siendo desplazable dentro de su contenedor. `stackBelow` funciona igual. Tipo exportado: `TimelineFit`.
- **`Table responsive="accordion"`**: igual que `"stacked"` (una tarjeta por fila bajo 40 rem de contenedor), pero cada tarjeta se despliega. Props nuevas: `summaryColumns` (claves visibles con la tarjeta cerrada, por defecto la primera columna), `rowFooter(row, index)` (pie de la tarjeta abierta; no se ve en la tabla ancha) y `defaultExpandedKeys`. El estado de apertura reutiliza `expandedKeys` y `onExpandedChange`; sin `expandedKeys` es no controlado. Con `expandedContent` la misma clave abre la tarjeta y muestra el contenido debajo (la columna de expandir se oculta en la vista de teléfono). El encabezado de la tarjeta es un `button` de al menos 44 px con `aria-expanded`, `aria-controls` (las celdas del cuerpo y el pie, separadas por espacio) y como nombre el texto de las celdas de resumen; el chevrón gira sin animación con movimiento reducido. Un enlace o botón de una celda de resumen no abre ni cierra la tarjeta, y abrirla no llama a `onRowClick`. `TableLabels.toggleCard` es el nombre de respaldo del botón.
- Tokens nuevos: `--ui-message-bubble-max-width` (85 %), `--ui-composer-max-lines` (6), `--ui-composer-line-height` (1.5rem), `--ui-composer-send-size` (2.25rem) y `--ui-table-accordion-chevron-size` (1.25rem). Sin colores nuevos.
### Cambiado
- **`Table`**: el encabezado ordenable es un `button` dentro del `th` (antes el clic iba en el `th`) y lleva `aria-sort="none"` sin orden. La flecha doble sin orden es `ArrowUpDown` (antes `ChevronsUpDown`). El foco del botón de ordenar, del de expandir, del checkbox y de los enlaces de celda usa el contorno primario en todas las variantes.
- **`Table`**: `onSortChange` se declara como método y recibe `SortState | null`. Un handler `(sort: SortState) => void` sigue compilando; solo recibe `null` quien activa `allowUnsort`.
- **`Sidebar`**: el botón de contraer lleva `aria-controls`. La barra fija no cambia.
- `--ui-shadow-gradient-card` reutiliza `--ui-shadow-floating`, con el mismo valor.
- **`TimePicker`** llena su columna por defecto (`width="full"`), como `DateInput`; antes medía lo de su contenido. El segmento AM/PM pasa de 2.6 em a 3.4 em y las acciones del campo tienen 8 px de separación. En móvil aplica el alto táctil mínimo de 44 px, como los demás campos.
- **`DateTimeInput`** ya no fija `size="md"` por defecto: toma el del `Form` o `md`.
- `etiquetaDia` y `formatHora` (internos) aceptan un `locale`; el valor por defecto sigue siendo `es-MX`.
### Arreglado
- **`Tabs`**: el primer Tab se saltaba la lista y caía en el panel, porque `scrollIntoView` movía el punto de partida de la navegación por teclado. Ahora se desplaza la lista directamente.
- `build:lib` excluye `src/stories`; las clases nuevas de `SortableFieldList` llevan prefijo `ui-`.
- **`Select`** ahora respeta `size`: `.sm`, `.md` y `.lg` de `Input` aplican al disparador (antes `SelectCustom` fijaba su propio relleno y letra). Un `Select size="sm"` ahora sí es más chico.
- **`Switch`**: `size="sm"` y `size="lg"` ahora cambian la pista y la bolita (la regla del tamaño por defecto les ganaba).
- Valores de respaldo que no coincidían con su token: título de sección (`--ui-font-size-md`) y etiqueta de `FormField` (`--ui-font-size-sm`).
### Pendiente de validación de Diseño
- Colores literales nuevos, iguales en los dos temas: `--ui-gradient-on` y `--ui-gradient-shade`, `--ui-floating-scrim` y las sombras `--ui-shadow-floating` y `--ui-shadow-floating-tooltip`.
- `--ui-alert-blink-bg-mix` queda en 38 %, no en 42 %, para que el texto de `warning` y `success` cumpla AA en el pico.
- `mobile="rail" | "drawer"` en `Sidebar` no se ofrece, y la Parte B del panel de mensajes (hilo y compositor nuevos) se resolvió en esta misma versión (`variant="integrated"`).
- Escala `--ui-control-width-*`: 6, 10, 16, 24 y 32 rem son una propuesta.
- `labelEnd` baja debajo del control a 40 rem, no a 28 rem como pedía el brief: el test de breakpoints solo admite 40 y 64 rem.
- El apilado por contenedor es opt-in (`responsive="container"`): un formulario junto a una barra o un panel puede quedar en 394 px y entonces se apila. Hacerlo por defecto cambiaría los formularios del portal interno dentro de modales.
- `size="lg"` no se propaga a `Switch`: su `lg` mide 3 rem; se usa `sm`.
- Alto de `lg`: con el interlineado de 1.4 de la librería el control medía 47 px; se fijó un alto mínimo de 49 px dentro de `Form size="lg"` (también en móvil).
- La letra de las opciones de `Select` sigue el tamaño del campo (`sm`, `md` o `lg`, con `--ui-font-size-sm`, `-md` y `-lg`); antes heredaba la de la página.
- En la variante por defecto de `Select` las opciones pasan de `button` a `role="option"`: quien las consulta con `getByRole('button')` debe usar `getByRole('option')`. No hay navegación con flechas en esa variante (ya no la había).
- Los fallbacks hexadecimales (`var(--ui-color-text, #e2e8f0)`) que esta versión había agregado en `Sidebar`, `Table`, `MessagePanel` flotante y `FormField` se quitaron, como en la entrada de `Visor CSS` anterior. Los tokens `--ui-color-*` y `--ui-focus-outline-color` existen en `:root` y en los dos `data-theme`; se midieron los colores en dos temas y no cambia ninguno. Hace falta cargar `styles.css`.
- Estados `loading`: en carga, `Form` deja el control real en el DOM con `visibility: hidden` para medir lo mismo. La barra usa el esqueleto de siempre (`Skeleton`, tokens de superficie) y el radio `--ui-control-radius`; `Alert loading` usa `--ui-color-text-muted` como tono neutro.
- `variant="integrated"` convive con `default`; no se cambia el valor por defecto (pregunta abierta 1).
- En `integrated`, el nombre del autor sale solo con `showAuthor`. No hay regla automática para conversaciones con más de dos participantes (pregunta abierta 2).
- `fit="fill"` es explícito; no se activa solo con pocos pasos (pregunta abierta 3).
- `accordion` no ofrece orden en la vista de teléfono: el encabezado se oculta y no se enfoca, a diferencia de `stacked`, que lo deja recortado pero enfocable (pregunta abierta 4).
- Radio de las burbujas `--ui-radius-2xl` y esquina reducida `--ui-radius-lg` (8 px; la referencia usa 6 px). Texto de 14 px (`--ui-font-size-body-lg`).
- Hora de la racha en `--ui-color-text-muted` completo (la referencia usa 70 % de opacidad, que no cumple AA).
- Una racha se corta por lado, no por autor (como en la referencia), y con `showAuthor` también por autor. El límite de `groupWindowMs` se incluye («a no más de»); el criterio de la variante `default` sigue siendo «menos de 5 min».
- El encabezado de cada día es un `h3` por defecto; `dayHeadingLevel` lo ajusta a la página.
- Las clases nuevas llevan prefijo `ui-` (`ui-msg-*`, `ui-table-acc-*`), por la regla del manifiesto de clases.
### Registro de cambios
#### 2026:12:07 16:30 — Hilo y compositor integrados, `Timeline fit="fill"` y `Table responsive="accordion"`
**Resumen:** Tercer paquete del portal cliente, pensado para cualquier plataforma: ningún texto ni nombre del dominio de AI27; todo texto sale de `labels` y las fechas de `locale` o de un formateador propio. Todo es opcional: sin las props nuevas cada componente se ve y se comporta igual.
**Cambios:**
- `MessageThread` y `MessageComposer` suman `variant="integrated"` (ver Agregado). El hilo integrado es `IntegratedThread` (interno) y no toca `MessageList`.
- `Timeline` suma `fit="fill"` con CSS propio bajo `data-fit="fill"` y `--tl-count`.
- `Table` suma `accordion`: el encabezado de la tarjeta es una cuadrícula con el botón debajo de las celdas de resumen (`pointer-events: none`, salvo enlaces y controles).
- Pruebas: `MessageIntegrated.test.tsx` (hilo, desplazamiento y compositor), `Timeline.test.tsx`, `Table.test.tsx` y `Table.accordion.responsive.tsx` (Chromium: 320 y 375 px, desbordamiento, área táctil y clics). Stories: `Integrada*`, `CompositorIntegrado`, `Fill*`, `ScrollAngosta`, `Acordeon*` y las responsivas `IntegradaMobile`, `FillMobile` y `MobileAcordeon`.
**Decisiones que requieren validación:** ver «Pendiente de validación de Diseño».
**Archivos modificados:**
- `src/components/MessagePanel/{IntegratedThread.tsx,MessageIntegrated.module.css,MessageIntegrated.test.tsx,MessageThread.tsx,MessageComposer.tsx,MessageList.tsx,groupMessages.ts,labels.ts,utils.ts,index.ts,MessagePanel.stories.tsx}`
- `src/components/Timeline/{Timeline.tsx,Timeline.module.css,timelineUtils.ts,index.ts,Timeline.test.tsx,Timeline.stories.tsx}`
- `src/components/Table/{Table.tsx,Table.module.css,Table.test.tsx,Table.stories.tsx,Table.accordion.responsive.tsx}`
- `src/styles/tokens.css`, `src/index.ts`
#### 2026:12:04 12:05 — Estados de carga: Form, DescriptionList, Alert y Badge
**Resumen:** Octavo brief del portal cliente. `Form`, `DescriptionList`, `Alert` y `Badge` aceptan `loading` y miden lo mismo que cargados, para que el cliente borre sus pantallas de carga hechas a mano (`NuevaSolicitudSkeleton`, `ViajeDetailPendiente`). Sin `loading` nada cambia.
**Cambios:**
- `Form` propaga `loading` por `FormContext` (`useFormLoading`). `Input`, `Textarea`, `Select`, `SelectSearchable`, `TimePicker` y `Radio` pintan su versión de carga con el mismo marcado y las mismas clases que cargados; `LoadingFill` (`Input/LoadingFill.tsx`) es la barra que los cubre.
- `FormField` omite ayuda y error; `FormSection` deshabilita el título plegable; `FormActions` pasa a un `fieldset disabled`.
- `DescriptionList`, `Alert` y `Badge` suman `loading` y sus props de carga. `Skeleton/loadingLabels.ts` define `LoadingLabels` y el texto por defecto.
- Story `Carga` (el componente en `loading`) en `Form`, `DescriptionList`, `Alert` y `Badge`.
**Decisiones que requieren validación:**
- El alto de 49 px del control `lg` sale del `CHANGELOG` de esta versión (alto mínimo de `Form size="lg"`); en las pruebas se mide el control real cargado y el de carga, no se compara con un número fijo.
- Valores medidos en el cliente (secciones de 201, 158 y 116 px; recorrido de 122 px; ítems de 36 px; `Alert` de 68 px; badge de 21 px): no se reprodujeron píxel a píxel, porque dependen de los hijos que pase el cliente. Con los mismos hijos, carga y cargado miden lo mismo (verificado a mano en Chromium).
**Archivos modificados:**
- `src/components/{Form,Input,DatePicker,Skeleton,DescriptionList,Alert,Badge}/*`, `src/index.ts`, `docs/css-classes.manifest.json`
#### 2026:12:02 21:30 — Select: la lista ya no se recorta dentro de un Modal
**Resumen:** La lista de `Select` y `Select variant="searchable"` pasa a un `Popover` (portal a `body`, posición fija), así que no la recorta un modal ni un ancestro con `overflow`.
**Cambios:**
- `Select.tsx` y `SelectSearchable.tsx` usan `Popover` con `matchAnchorWidth`; se quitan el cierre por clic fuera propio y la posición absoluta. `mergeRefs` en `Input/utils.ts` conserva `selectRef`.
- `SelectCustom.module.css`: clases `ui-select-popover` (y `-sm`, `-lg` para el tamaño de letra de las opciones).
- Story `Modal › WithSelect` y pruebas en `Select.test.tsx`: la lista sale del modal, elegir una opción y hacer clic fuera no cierran el modal, `Escape` cierra solo la lista.
- Revisión: la lista pasa de `role="dialog"` con etiqueta fija a `listbox` con `listLabel`; se quitan los fallbacks hexadecimales nuevos.
**Decisiones que requieren validación:**
- La lista se abre arriba si abajo no cabe, y su letra sigue el tamaño del campo (`sm`, `md` o `lg`); antes heredaba la de la página.
**Archivos modificados:**
- `src/components/Input/{Select.tsx,SelectSearchable.tsx,SelectCustom.module.css,utils.ts,Select.test.tsx}`, `src/components/Popover/Popover.tsx`
- `src/components/{Sidebar,Table,MessagePanel,Input}/*.module.css` (solo los fallbacks hexadecimales)
- `src/components/Modal/Modal.stories.tsx`
- `docs/css-classes.manifest.json`
#### 2026:12:02 21:00 — Form size="lg", anchos ajustables y ranura de etiqueta
**Resumen:** `Form size="lg"`, anchos ajustables, ranura al final de la etiqueta y correcciones de `Select`, `Switch`, `TimePicker` y `SortableFieldList`.
**Cambios:**
- Contexto `FormContext` (`Input/formContext.ts`) y utilidades de ancho (`Input/width.ts`).
- Nuevas props y tokens descritos arriba; stories `LargeForm`, `LabelEnd`, `Widths` y `UnequalRows`; pruebas en `Form/Form.test.tsx`.
**Archivos modificados:**
- `src/components/Form/*`, `src/components/Input/*`, `src/components/DatePicker/{DateInput,DateTimeInput,TimePicker}.*`, `src/components/SortableList/SortableFieldList.*`
- `src/styles/tokens.css`, `src/index.ts`, `docs/css-classes.manifest.json`
#### 2026:12:02 20:40 — chore: bump version to 0.3.0-beta.3
**Resumen:** Sube la versión a `0.3.0-beta.3` y pasa `[Unreleased]` a la sección de esa versión, con el resumen "Agregado", "Cambiado" y "Arreglado".
**Cambios:**
- `package.json`: `version` pasa de `0.3.0-beta.2` a `0.3.0-beta.3`.
- `CHANGELOG.md`: nueva sección `[0.3.0-beta.3] — 2026-12-02` y `[Unreleased]` vacío.
**Archivos modificados:**
- `CHANGELOG.md`
- `package.json`
#### 2026:12:02 20:10 — Stories: el tema lo cambia el botón Light/Dark de Storybook
**Resumen:** Las stories nuevas mostraban el tema oscuro y el claro a la vez en la página. Ahora muestran un solo bloque y siguen el botón Light/Dark de la barra de Storybook, como el resto de la librería.
**Cambios:**
- Se quitan los paneles con `data-theme` fijo de las stories de `Stat` (`GradientTones`, `GradientCustomColor`, `GradientLoading`), `Card` (`GradientColors`), `Tabs` (`ThinVersion`, `ThinVersionLoading`), `Table` (`CardVariant`, `CardEmpty`, `CardLoading`) y `Alert` (`Blink`).
- `Alert` `BlinkFrames` conserva las dos filas lienzo y superficie, que son un fondo distinto, no un tema.
- Verificado en Chromium con el global `theme` de la barra: las 11 stories cambian de fondo entre claro y oscuro y no tienen ningún `data-theme` anidado.
**Archivos modificados:**
- `CHANGELOG.md`
- `src/components/Alert/Alert.stories.tsx`
- `src/components/Card/Card.stories.tsx`
- `src/components/Stat/Stat.stories.tsx`
- `src/components/Table/Table.stories.tsx`
- `src/components/Tabs/Tabs.stories.tsx`
#### 2026:12:02 19:30 — MessagePanel: variante flotante (columna o burbuja)
**Resumen:** Sexto brief del portal cliente, Parte A (la carcasa). `MessagePanel variant="floating"` es una tarjeta de alto completo junto al contenido que se oculta como franja o como burbuja. El muelle de siempre no cambia: medido en Chromium contra la versión anterior, mismos 320 px, radio 8, sombra, encabezado de 48 px, botones y atributos.
**Cambios:**
- Props `variant` (`dock` | `floating`), `collapsedAs` (`auto` | `column` | `bubble`), `anchor` (`top` | `bottom`), `icon`, `unreadCount`, `container`, `focusStyle` y `ariaLabel`. `MessagePanel` solo despacha: la variante flotante vive en `FloatingMessagePanel.tsx`.
- Columna (≥ 64 rem): ranura `sticky` de 376 px, tarjeta de 352 × 876 con radio 12, encabezado de 72 px (título 16/20/600, subtítulo 12/16, botón de 44 px). Contraída es una franja de 72 px (96 con el margen) con el botón al inicio o al final según `anchor`. El ancho se anima 300 ms y el contenido sigue montado durante la salida y se desvanece en 200 ms.
- Burbuja de 48 px fija a 16 px del borde (arriba o abajo según `anchor`); no ocupa lugar. Bajo 64 rem, cualquier `collapsedAs` da burbuja y la expansión es una hoja a 12 px de los bordes, sin velo. Escape la cierra y devuelve el foco al botón de expandir; en escritorio con la columna no cierra.
- Indicador de sin leer (solo contraído): 20 × 20, `--ui-color-danger` sobre `--ui-color-on-danger`, "9+" desde 10. El número es `aria-hidden` y la cuenta va en la descripción del botón, así su nombre no cambia. Textos nuevos en `labels` (`collapsePanel`, `expandPanel`, `unreadOne`, `unreadMany`).
- La hoja conserva el ajuste a `visualViewport` del teclado en pantalla (medido: con el teclado simulado queda en la zona visible).
- `container` pinta el panel por portal; `FloatingPanelSlot` es la ranura (se oculta vacía y no ocupa lugar si el panel flota). Sin `container` no hay portal.
- Tokens: `--ui-floating-panel-*`, `--ui-floating-bubble-*`, `--ui-floating-duration` y `--ui-z-floating`. Reutiliza `--ui-floating-inset`, `--ui-shadow-floating` y `--ui-floating-transition` del Sidebar flotante. Sin colores nuevos.
- Stories `Flotante` (con controles, junto a la barra flotante), `FlotanteFranja`, `FlotanteBurbujas` y `FlotanteHoja`. 23 pruebas nuevas.
**Respuestas a las preguntas abiertas:**
- "Arriba o abajo": se implementó como el brief la define (burbuja y franja contraída). El botón de contraer del panel expandido queda en el encabezado y el panel expandido ocupa todo el alto. Si Diseño quiere otra cosa, es un cambio aparte.
- Parte B (hilo y compositor nuevos): queda para un segundo paso. La Parte A funciona con `MessageThread` y `MessageComposer` actuales.
- `collapsedAs="column"` bajo 64 rem fuerza la burbuja: aceptado.
**Pendiente:**
- El título se declara a 600 en la propia clase (el reset de encabezados de `base.css` no le gana).
- El estado inicial lo decide quien usa el componente (`open` / `defaultOpen`); la librería no sigue el ancho de la ventana.
**Archivos modificados:**
- `CHANGELOG.md`
- `docs/css-classes.manifest.json`
- `src/components/MessagePanel/FloatingMessagePanel.module.css`
- `src/components/MessagePanel/FloatingMessagePanel.test.tsx`
- `src/components/MessagePanel/FloatingMessagePanel.tsx`
- `src/components/MessagePanel/MessagePanel.stories.tsx`
- `src/components/MessagePanel/MessagePanel.tsx`
- `src/components/MessagePanel/index.ts`
- `src/components/MessagePanel/labels.ts`
- `src/index.ts`
- `src/styles/tokens.css`
#### 2026:12:02 18:20 — Alert: parpadeo (`blink`)
**Resumen:** Séptimo brief del portal cliente. `Alert` puede parpadear como las emergencias en atención, para que el cliente borre su animación propia. Sin `blink`, `Alert` no cambia: no hay atributos, variable ni regla de animación.
**Cambios:**
- Props `blink`, `blinkIterations` (`number` | `"infinite"`, por defecto `"infinite"`) y `blinkPaused`. Marcas estables: `data-blink`, `data-blink-paused` y la variable `--alert-blink-iterations` en línea.
- Animación `ui-alert-blink` de 1.4 s con solo el fotograma del 50 %. Lee `--alert-tone`, así que sirve a las cuatro variantes y a los dos temas sin colores nuevos. Medida en Chromium: fondo 0.12 → 0.38 → 0.12, borde 0.28 → 1.00 → 0.28 y halo de 2 px y 4 px, como en el brief. Sin `overflow: hidden`.
- Sin animación con `prefers-reduced-motion` ni con `forced-colors`. Con `blinkPaused` vuelve al reposo (`animation: none`) en lugar de congelarse a medio ciclo, que podía dejar la alerta en el pico. Con un número de ciclos, al terminar queda en reposo.
- Tokens: `--ui-alert-blink-duration`, `-easing`, `-bg-mix`, `-ring-width` y `-ring-mix`. La duración tiene un piso de 1 s en el componente (WCAG 2.3.1): pedir 0.3 s da 1 s.
- Stories `Blink`, `BlinkPausable` y `BlinkFrames` (fotogramas fijos a 0, 25, 50 y 75 %, en oscuro y claro, sobre lienzo y superficie). 7 pruebas nuevas.
**Decisiones que requieren validación:**
- Pico del fondo: `--ui-alert-blink-bg-mix` queda en **38 %**, no en 42 %. Con 42 % el texto de `warning` (4.20:1) y de `success` (4.33:1) baja de 4.5:1 en oscuro sobre la superficie; con 38 % el peor texto de las cuatro variantes es 4.69:1, en los dos temas y sobre lienzo y superficie. Para `danger` el cliente casi no lo nota (0.42 → 0.38).
- Contraste de `danger` por fotograma (texto / icono y título en rojo): oscuro lienzo 12.44 / 8.08 en reposo y 6.40 / 4.16 en el pico; oscuro superficie 10.15 / 6.59 y 5.47 / 3.55; claro lienzo 11.99 / 4.04 y 8.03 / 2.71; claro superficie 13.47 / 4.54 y 8.85 / 2.98. El icono y el título rojos son tono sobre tono y quedan bajo 4.5:1 en el pico, y en claro ya desde el reposo.
- Píldora roja suave (`Badge`, 11 px) dentro de la alerta: baja de 4.5:1 en el pico y bajar el pico no lo arregla (incluso con 26 % queda en 3.56:1). Salida: `Badge appearance="solid"`, de fondo opaco, que da 9.96:1 en oscuro y 5.43:1 en claro en todos los fotogramas.
- WCAG 2.2.2: el valor por defecto de `blinkIterations` sigue siendo `"infinite"` solo para igualar al cliente. El JSDoc de `blink` exige a quien lo use dar un control de pausa (`blinkPaused`) o justificar que es esencial, y decir el estado en texto. Un valor finito por defecto (por ejemplo 4 ciclos) queda a decisión de producto.
- Colores forzados: sin parpadeo, como se propuso.
**Archivos modificados:**
- `CHANGELOG.md`
- `src/components/Alert/Alert.module.css`
- `src/components/Alert/Alert.stories.tsx`
- `src/components/Alert/Alert.test.tsx`
- `src/components/Alert/Alert.tsx`
- `src/styles/tokens.css`
#### 2026:12:02 17:10 — Sidebar: variante flotante, tipografía, foco y posición del botón de contraer
**Resumen:** Quinto brief del portal cliente. `Sidebar` suma la variante `floating` y tres opciones independientes. Sin props nuevas, la barra fija no cambia (medida en Chromium contra la versión anterior: mismos 240 px, borde, encabezado de 56 px, filas de 36 px y botón de 40 px).
**Cambios:**
- `variant="floating"`: tarjeta de 256/72 px con margen de 12 px, radio 12, anillo, sombra y relleno 20/14, dentro de una columna `sticky` de 280/96 px. Filas de 44 px con celda de icono de 44 px, activa en primario al 10 %, tooltip al contraer (ratón y teclado, `aria-hidden`), logo y textos que se desvanecen. Las filas y los grupos son `li` de una lista real.
- Bajo 64 rem la columna reserva 96 px y la tarjeta se superpone con un velo. Escape, el velo o elegir una fila la contraen y el foco vuelve al botón. La tarjeta se fija arriba y abajo y deja 12 px en los cuatro lados (corrige los 900 px del cliente). Sin `collapsed`, arranca contraída bajo 64 rem y sigue al ancho al cruzarlos.
- `typography` (`compact` | `comfortable`), `focusStyle` (`ring` | `outline`) y `togglePosition` (`top` | `bottom`; por defecto `bottom` en `fixed` y `top` en `floating`). Valen para las dos variantes. La tipografía va en la clase de la fila, así que un `a` y un `button` miden igual.
- `collapseLabel` y `expandLabel`. El botón de contraer tiene `aria-controls` hacia la lista.
- Tokens: `--ui-shadow-floating` (`--ui-shadow-gradient-card` lo reutiliza), `--ui-z-sidebar`, `--ui-floating-*`, `--ui-sidebar-floating-*`, `--ui-sidebar-item-height-floating`, `--ui-shadow-floating-tooltip` y `--ui-floating-scrim`. Los que cambian por opción (`--ui-sidebar-item-font-size`, `-line-height`, `-active-font-weight`, `-hover-bg`, `-active-bg`) se sobrescriben desde `className` y no se definen en `:root`.
- Stories `Floating` (con controles), `FloatingCollapsed` y `FloatingOverlay`. 13 pruebas nuevas.
**Decisiones que requieren validación:**
- Hover de la flotante: `--ui-color-surface-container-high` (en oscuro `#242b3a`, visible sobre la tarjeta). La barra fija conserva `surface-muted`.
- Velo: negro al 50 % como el cliente, en el token `--ui-floating-scrim` (literal `rgb(0 0 0 / .5)`, igual en ambos temas). `--ui-overlay-bg` (70 %, azulado) queda para diálogos.
- `mobile="rail" | "drawer"` no se ofrece: la flotante sigue el modelo del cliente (columna de 96 px) y la fija conserva su cajón. A 375 px la columna ocupa el 26 %.
- `typography` y `focusStyle` valen `compact` y `ring` también en `floating`, como pide el brief; el cliente debe pasar `comfortable` y `outline`.
- En la flotante no se usa `headerCollapsed` (el logo se desvanece). En la fija con el botón arriba y la barra contraída solo se ve el botón, centrado: no hay lugar para ambos.
- Con la tarjeta superpuesta y expandida el foco queda atrapado dentro de ella (se reutiliza `useFocusTrap`); en escritorio no hay velo ni trampa.
**Archivos modificados:**
- `CHANGELOG.md`
- `docs/css-classes.manifest.json`
- `src/components/Sidebar/Sidebar.module.css`
- `src/components/Sidebar/Sidebar.stories.tsx`
- `src/components/Sidebar/Sidebar.test.tsx`
- `src/components/Sidebar/Sidebar.tsx`
- `src/components/Sidebar/index.ts`
- `src/index.ts`
- `src/styles/tokens.css`
#### 2026:12:02 15:30 — Estados de carga de Tabs y de Table variante card
**Resumen:** Esqueletos de carga que ocupan el mismo espacio que el contenido real, para que la página no se mueva al cargar.
**Cambios:**
- `Tabs loading`: una pastilla por cada `Tab` hija (5 si no hay), con la línea de la barra debajo. Mide 50 px, igual que la barra real en `line`. No expone pestañas: un lector de pantalla oye "Cargando". La ranura `trailing` se sigue pintando.
- `Table variant="card" loading`: un solo bloque con radio de 16 px y el alto de `loadingRows` filas (325 px con 5; con 3 filas da 217 px y la tabla real mide 216.9). Sin encabezado ni tabla. En la variante por defecto, `loading` no cambia.
- Tokens: `--ui-table-skeleton-header-height` y `--ui-table-skeleton-row-height`.
- Stories `ThinVersionLoading` y `CardLoading` en oscuro y claro. Pruebas en `Tabs.test.tsx` y `Table.test.tsx`.
**Archivos modificados:**
- `CHANGELOG.md`
- `docs/css-classes.manifest.json`
- `src/components/Table/Table.module.css`
- `src/components/Table/Table.stories.tsx`
- `src/components/Table/Table.test.tsx`
- `src/components/Table/Table.tsx`
- `src/components/Tabs/Tabs.module.css`
- `src/components/Tabs/Tabs.stories.tsx`
- `src/components/Tabs/Tabs.test.tsx`
- `src/components/Tabs/Tabs.tsx`
- `src/styles/tokens.css`
#### 2026:12:02 14:40 — Table: variante card, densidad spacious, orden accesible y foco único
**Resumen:** Tercer brief del portal cliente. `Table` puede verse como la tabla del Historial de Viajes. Sin los props nuevos, la tabla se ve igual que antes (medido en Chromium contra la versión anterior).
**Cambios:**
- `variant="card"`: radio de 16 px, encabezado 12 px con relleno 14×20, celdas 14/20 con relleno 16×20, línea de fila al 60 %, sin cebra, hover `accent` y estado vacío en bloque propio (40×20 px). Medidas verificadas contra el brief.
- `density="spacious"`: alto libre y rellenos del cliente. `card` la usa por defecto.
- `hoverable="accent"`: fondo primario al 10 % y marca de 3 px en la primera celda, también con foco dentro de la fila. No cambia el ancho de la celda.
- Orden: el encabezado ordenable es un `button` dentro del `th`, con `aria-sort` también en `none`. Flecha doble sin orden (`ArrowUpDown`). `allowUnsort` agrega el tercer pulsar, que llama `onSortChange(null)`. Sin `allowUnsort` el ciclo no cambia y nunca llega `null`.
- Foco único con `--ui-focus-outline-*` en botón de orden, botón de expandir, checkbox de selección, enlaces de celda y región desplazable (contorno interior). Sin transición de color.
- Tokens: `--ui-radius-2xl`, `--ui-table-spacious-*`, `--ui-table-sort-offset`, `--ui-table-row-accent-width`, `--ui-table-empty-padding-y`. Los que cambian por variante (`--ui-table-radius`, `-header-font-size`, `-cell-font-size`, `-divider-color`, `-row-hover-bg`, entre otros) se sobrescriben desde `className` y no se definen en `:root`.
- Stories `CardVariant` y `CardEmpty` en oscuro y claro. Pruebas en `Table.test.tsx`.
**Decisiones que requieren validación:**
- Sin colores ni fuentes nuevos.
- `onSortChange` pasa a declararse como método con `SortState | null`, para que un handler `(sort: SortState) => void` siga compilando. Quien active `allowUnsort` debe manejar `null`.
- `th` ordenable ya no es clicable: solo el botón. Cambia el DOM de toda tabla ordenable, también en la variante por defecto.
- La flecha doble sin orden es `ArrowUpDown` (antes `ChevronsUpDown`) en todas las variantes.
- El foco de los elementos de la tabla usa el contorno primario en todas las variantes, no solo en `card`.
- Los rellenos de 14 y 20 px van en tokens `--ui-table-spacious-*`: `--ui-table-cell-x` conserva su valor actual porque lo usan las densidades de hoy.
**Archivos modificados:**
- `CHANGELOG.md`
- `docs/css-classes.manifest.json`
- `src/components/Table/Table.module.css`
- `src/components/Table/Table.stories.tsx`
- `src/components/Table/Table.test.tsx`
- `src/components/Table/Table.tsx`
- `src/components/Table/index.ts`
- `src/index.ts`
- `src/styles/tokens.css`
#### 2026:12:02 13:50 — Tabs: variante line, conteo, ranura trailing, foco, activación manual y panel compartido
**Resumen:** Segundo brief del portal cliente. `Tabs` puede verse como las pestañas del Historial de Viajes y sus medidas, tipografía, grosores y foco se ajustan con tokens. Todo es aditivo: sin los props ni los tokens nuevos, `Tabs` se ve y se comporta como antes.
**Cambios:**
- `Tabs`: props `variant` (`default` | `line`), `focusStyle` (`inset` | `outline`), `activationMode` (`automatic` | `manual`) y `sharedPanel`. Tipos `TabsVariant`, `TabsFocusStyle` y `TabsActivationMode`.
- `Tab`: prop `count`, un número plano de 16 px, tabular, en el color de la pestaña (inactiva: apagado al 70 %). El nombre accesible queda "Todos 15", confirmado con el árbol de accesibilidad de Chromium. La insignia en píldora (`badge`) no cambia.
- `TabList`: prop `trailing`, una ranura a la derecha dentro de la misma barra con línea inferior. Ancho base de 14 rem y centrada en vertical. Si no cabe, baja por encima de las pestañas (`flex-wrap: wrap-reverse`, 16 px en horizontal y 4 px en vertical). La lista sigue desplazándose en horizontal.
- `TabPanel` sin `value` es el panel único de `sharedPanel`: siempre montado, con `id` estable y `aria-labelledby` de la pestaña activa. Todas las pestañas lo referencian en `aria-controls`.
- Variante `line`: separación de 32 px, relleno 12 px × 0, peso 500, activa en primario, hover sin fondo, sin radio y línea activa de 2 px montada sobre la línea de la barra. Medida en Chromium: pestaña de 50 px, igual que el cliente.
- Foco `outline`: contorno de 2 px primario con desplazamiento de 2 px, con los tokens compartidos `--ui-focus-outline-*` (también para `Table`). La lista reserva espacio libre alrededor de las pestañas para que el contorno no se recorte al desplazarse, sin cambiar la altura de la barra.
- Tokens: `--ui-tabs-line-width`, `--ui-tab-indicator-width`, `--ui-tab-font-size`, `--ui-tab-count-font-size`, `--ui-tab-count-line-height`, `--ui-tab-count-gap`, `--ui-tab-count-muted-mix`, `--ui-tabs-trailing-width`, `--ui-tabs-bar-gap-x/-y`, `--ui-focus-outline-width/-offset/-color`, `--ui-border-width-medium` y `--ui-font-weight-semibold`. Los que cambian por variante (`--ui-tabs-gap`, `--ui-tabs-padding-inline`, `--ui-tab-padding-x/-y`, `--ui-tab-font-weight`, `--ui-tab-active-color`, `--ui-tab-hover-background`, `--ui-tab-line-height`, `--ui-tab-indicator-color`) no se definen en `:root`: `Tabs` los lee con el valor de su variante como respaldo, así un override desde el `className` siempre gana. La tipografía va en la clase de la pestaña y le gana al reset de `button`.
- Corrige un defecto de teclado: al montar la pestaña activa, `scrollIntoView` hacía que Chromium tomara ese punto como inicio de la navegación, y el primer Tab se saltaba la lista y caía en el panel. Ahora se desplaza la lista directamente y la pestaña activa sigue visible.
- Story en tema oscuro y claro: `ThinVersion` (variante `line` con conteo y panel compartido). Pruebas de activación, panel compartido, conteo y ranura en `Tabs.test.tsx`.
**Archivos modificados:**
- `CHANGELOG.md`
- `docs/css-classes.manifest.json`
- `src/components/Tabs/Tabs.module.css`
- `src/components/Tabs/Tabs.stories.tsx`
- `src/components/Tabs/Tabs.test.tsx`
- `src/components/Tabs/Tabs.tsx`
- `src/components/Tabs/index.ts`
- `src/index.ts`
- `src/styles/tokens.css`
#### 2026:12:02 10:40 — Agrega Card variante gradient, Stat gradient y StatGroup
**Resumen:** Primer brief del portal cliente: variante `gradient` de `Card` con color principal configurable, `Stat variant="gradient"` y `StatGroup`.
**Cambios:**
- `Card`: variante `gradient`, props `tone` (incluye `warning`) y `gradientColor`, tipo `CardTone`. Contraste AA garantizado con cualquier color de entrada.
- `Stat`: props `variant`, `tone`, `gradientColor` y `size`; nuevo componente `StatGroup` y tipos `StatGroupProps`, `StatVariant`, `StatSize`.
- Tokens nuevos en `src/styles/tokens.css`.
- Stories de `Card` y `Stat` en tema oscuro y claro, con colores propios, carga, foco y anchos de contenedor. Pruebas de estructura y props en `Stat.test.tsx`.
- Manifiesto de clases regenerado (clases nuevas con prefijo `ui-`; también registra las `ui-sortable-*` ya existentes).
**Archivos modificados:**
- `CHANGELOG.md`
- `docs/css-classes.manifest.json`
- `src/components/Card/Card.module.css`
- `src/components/Card/Card.stories.tsx`
- `src/components/Card/Card.tsx`
- `src/components/Card/index.ts`
- `src/components/Stat/Stat.module.css`
- `src/components/Stat/Stat.stories.tsx`
- `src/components/Stat/Stat.test.tsx`
- `src/components/Stat/Stat.tsx`
- `src/components/Stat/index.ts`
- `src/index.ts`
- `src/styles/tokens.css`
#### 2026:11:23 15:55 — Corrige build:lib excluyendo src/stories (8674feb)
**Resumen:** Corrige el build de publicación (`pnpm build:lib`), que fallaba porque compilaba los archivos de `src/stories/` como parte de la librería.
**Cambios:**
- `tsconfig.build.json` excluye `src/stories/**` del build de publicación. Esos archivos (helpers responsivos y stories) solo los usan Storybook y las pruebas; ninguna pieza publicada los importa.
- Archivos por carpeta: `tsconfig.build.json` (1), `CHANGELOG.md` (1).
**Archivos modificados:**
- `tsconfig.build.json`
- `CHANGELOG.md`

#### 2026:11:23 13:29 — Corrige prefijo ui- y contraste de la story Mobile de SortableFieldList (3de2199)

**Resumen:** Corrige prefijo ui- y contraste de la story Mobile de SortableFieldList. 

**Cambios:**
- Las clases CSS nuevas llevan prefijo ui- (requisito 13.12). La story Mobile se muestra dentro de un Card para evitar el canvas muted, donde el bot├│n outline no cumple contraste AA. No se cambi├│ la paleta ni el bot├│n. 
- Archivos por carpeta: `CHANGELOG.md` (1), `src/components/SortableList` (3).

**Archivos modificados:**
- `CHANGELOG.md`
- `src/components/SortableList/SortableFieldList.module.css`
- `src/components/SortableList/SortableFieldList.stories.tsx`
- `src/components/SortableList/SortableFieldList.tsx`

#### 2026:11:23 13:18 — Agrega validaci├│n de captura a Input y DateInput (prop format) (f67e82e)

**Resumen:** Agrega validaci├│n de captura a Input y DateInput (prop format). 

**Cambios:**
- Archivos por carpeta: `src/components/DatePicker` (2), `src/components/Input` (5), `src/index.ts` (1).

**Archivos modificados:**
- `src/components/DatePicker/DateInput.tsx`
- `src/components/DatePicker/dateUtils.ts`
- `src/components/Input/Input.tsx`
- `src/components/Input/InputFormat.stories.tsx`
- `src/components/Input/index.ts`
- `src/components/Input/inputFormat.test.tsx`
- `src/components/Input/inputFormat.ts`
- `src/index.ts`

## [0.3.0-beta.2] — 2026-11-23

### Agregado

- **`SortableFieldList`**: lista de campos repetibles y reordenables, por ejemplo destinos intermedios. Cada posición tiene una etiqueta fija (`slotLabel`, por ejemplo "Destino 1") que no se mueve al reordenar; la tarjeta con asa, el control que dibuja `renderField` y el icono de quitar (`onRemove`) sí se mueven. Al final, un `Button` de ancho completo para agregar (`onAdd`, `addLabel`). Funciona con mouse, dedo y teclado (espacio toma y suelta, flechas mueven, escape cancela) y anuncia la posición a lectores de pantalla. El orden lo guarda el consumidor: `onReorder` entrega la lista nueva. Sin dependencias nuevas.
- **Sidebar**: nueva prop `headerCollapsed` con el contenido del encabezado cuando la barra está contraída (por ejemplo, un logo pequeño). Si se omite, el encabezado queda vacío al contraer.

### Cambiado

- **Sidebar**: el botón de colapso se mueve a la esquina inferior derecha, en una fila al final de la barra, centrado cuando la barra está contraída. Ya no está en el encabezado. El encabezado solo muestra `header`, y `footer` queda entre el contenido y el botón.

- **`DateInput`**: el campo de fecha tiene `role="combobox"` (antes `textbox`) y `aria-controls` cuando el calendario está abierto, para que `aria-expanded` y `aria-haspopup` sean válidos. Visualmente no cambia. Los consumidores que busquen el campo con `getByRole('textbox')` en sus pruebas deben usar `getByRole('combobox')`.

### Registro de cambios

#### 2026:11:23 13:04 — chore: bump version to 0.3.0-beta.2 (75dba11)

**Resumen:** chore: bump version to 0.3.0-beta.2. 

**Cambios:**
- Archivos por carpeta: `CHANGELOG.md` (1), `package.json` (1).

**Archivos modificados:**
- `CHANGELOG.md`
- `package.json`

#### 2026:11:23 12:57 — Restaura finales de l├¡nea del changelog (4c4442d)

**Resumen:** Restaura finales de l├¡nea del changelog. 

**Cambios:**
- El commit anterior reescribi├│ todo el archivo al cambiar los finales de l├¡nea. Se restaura el contenido previo y se deja solo la entrada de SortableFieldList. 
- Archivos por carpeta: `CHANGELOG.md` (1).

**Archivos modificados:**
- `CHANGELOG.md`

#### 2026:11:23 12:54 — Cierre de tarea SortableFieldList lista reordenable de campos (f9d6b72)

**Resumen:** Cierre de tarea SortableFieldList lista reordenable de campos. 

**Cambios:**
- Lista de campos repetibles y reordenables (por ejemplo, destinos intermedios). La etiqueta de cada posici├│n se queda fija al reordenar; solo se mueve la tarjeta con asa, el control y el icono de quitar. Incluye bot├│n de agregar al final, arrastre con mouse, dedo y teclado, y el hook useSortable compartido. Con pruebas, stories y entrada en el changelog. 
- Archivos por carpeta: `CHANGELOG.md` (1), `src/components/SortableList` (8), `src/index.ts` (1).

**Archivos modificados:**
- `CHANGELOG.md`
- `src/components/SortableList/SortableFieldList.module.css`
- `src/components/SortableList/SortableFieldList.stories.tsx`
- `src/components/SortableList/SortableFieldList.test.tsx`
- `src/components/SortableList/SortableFieldList.tsx`
- `src/components/SortableList/index.ts`
- `src/components/SortableList/labels.ts`
- `src/components/SortableList/sortableUtils.ts`
- `src/components/SortableList/useSortable.ts`
- `src/index.ts`

#### 2026:11:23 11:17 — Cierre de tarea 52 documentacion responsiva (7755d9a)

**Resumen:** Cierre de la tarea 52: documentacion responsiva. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/stories` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/stories/Responsive.mdx`

#### 2026:11:23 11:14 — Cierre de tarea 51 coexistencia con Tailwind (37429c2)

**Resumen:** Cierre de la tarea 51: coexistencia con Tailwind. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `docs/css-classes.manifest.json` (1), `docs/responsive-tailwind.md` (1), `scripts/css-classes.d.mts` (1), `scripts/css-classes.mjs` (1), `src/stories` (2), `src/utils` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `docs/css-classes.manifest.json`
- `docs/responsive-tailwind.md`
- `scripts/css-classes.d.mts`
- `scripts/css-classes.mjs`
- `src/stories/responsive-tailwind.stories.tsx`
- `src/stories/tailwind-equivalents.css`
- `src/utils/__tests__/tailwind-compat.test.ts`

#### 2026:11:23 11:07 — Cierre de tarea 50 accesibilidad tactil (833748d)

**Resumen:** Cierre de la tarea 50: accesibilidad tactil. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/DatePicker` (1), `src/components/FilterBar` (1), `src/components/MessagePanel` (1), `src/components/Navbar` (1), `src/components/Sidebar` (1), `src/components/Toast` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/DatePicker/Calendar.module.css`
- `src/components/FilterBar/FilterBar.module.css`
- `src/components/MessagePanel/MessagePanel.module.css`
- `src/components/Navbar/Navbar.module.css`
- `src/components/Sidebar/Sidebar.module.css`
- `src/components/Toast/Toast.module.css`

#### 2026:11:23 10:56 — Cierre de tarea 48 MessageDock (e19f9ed)

**Resumen:** Cierre de la tarea 48: MessageDock. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/MessagePanel` (5).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/MessagePanel/MessagePanel.module.css`
- `src/components/MessagePanel/MessagePanel.stories.tsx`
- `src/components/MessagePanel/dockState.ts`
- `src/components/MessagePanel/useMessageDock.test.ts`
- `src/components/MessagePanel/useMessageDock.ts`

#### 2026:11:23 10:30 — Cierre de tarea 47 MessagePanel (2974371)

**Resumen:** Cierre de la tarea 47: MessagePanel. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/MessagePanel` (4), `src/utils` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/MessagePanel/MessageComposer.tsx`
- `src/components/MessagePanel/MessagePanel.module.css`
- `src/components/MessagePanel/MessagePanel.stories.tsx`
- `src/components/MessagePanel/MessagePanel.tsx`
- `src/utils/breakpoints-legacy.manifest.json`

#### 2026:11:23 10:13 — Cierre de tarea 46 ConversationStatus (4d1e42e)

**Resumen:** Cierre de la tarea 46: ConversationStatus. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/MessagePanel` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/MessagePanel/ConversationStatus.stories.tsx`
- `src/components/MessagePanel/MessagePanel.module.css`

#### 2026:11:23 10:07 — Cierre de tarea 45 MessageList y MessageThread (ab4f8fc)

**Resumen:** Cierre de la tarea 45: MessageList y MessageThread. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/MessagePanel` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/MessagePanel/MessagePanel.module.css`
- `src/components/MessagePanel/MessagePanel.stories.tsx`

#### 2026:11:23 10:04 — Cierre de tarea 44 MessageComposer (4a8358f)

**Resumen:** Cierre de la tarea 44: MessageComposer. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/MessagePanel` (4).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/MessagePanel/MessageComposer.tsx`
- `src/components/MessagePanel/MessageList.tsx`
- `src/components/MessagePanel/MessagePanel.module.css`
- `src/components/MessagePanel/MessagePanel.stories.tsx`

#### 2026:11:23 09:59 — Cierre de tarea 43 MessageBubble y MessageAttachment (6fcb4b5)

**Resumen:** Cierre de la tarea 43: MessageBubble y MessageAttachment. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/MessagePanel` (3).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/MessagePanel/MessageAttachment.tsx`
- `src/components/MessagePanel/MessagePanel.module.css`
- `src/components/MessagePanel/MessagePanel.stories.tsx`

#### 2026:11:23 09:48 — Cierre de tarea 42 Visor (d3bc6d4)

**Resumen:** Cierre de la tarea 42: Visor. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Visor` (3), `src/utils` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Visor/Visor.module.css`
- `src/components/Visor/Visor.stories.tsx`
- `src/components/Visor/Visor.tsx`
- `src/utils/breakpoints-legacy.manifest.json`

#### 2026:11:23 09:28 — Cierre de tarea 41 ImageCarousel (69060e3)

**Resumen:** Cierre de la tarea 41: ImageCarousel. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/ImageCarousel` (3), `src/utils` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/ImageCarousel/ImageCarousel.module.css`
- `src/components/ImageCarousel/ImageCarousel.stories.tsx`
- `src/components/ImageCarousel/ImageCarousel.tsx`
- `src/utils/breakpoints-legacy.manifest.json`

#### 2026:11:23 09:23 — Cierre de tarea 40 ImageGrid (0fccae6)

**Resumen:** Cierre de la tarea 40: ImageGrid. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/ImageGrid` (3).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/ImageGrid/ImageGrid.module.css`
- `src/components/ImageGrid/ImageGrid.stories.tsx`
- `src/components/ImageGrid/ImageGrid.tsx`

#### 2026:11:20 17:29 — Cierre de tarea 39 ImageCard (1488a9e)

**Resumen:** Cierre de la tarea 39: ImageCard. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/ImageCard` (2), `src/utils` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/ImageCard/ImageCard.module.css`
- `src/components/ImageCard/ImageCard.stories.tsx`
- `src/utils/breakpoints-legacy.manifest.json`

#### 2026:11:20 17:28 — Cierre de tarea 38 ProgressBar (7d455d8)

**Resumen:** Cierre de la tarea 38: ProgressBar. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/ProgressBar` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/ProgressBar/ProgressBar.module.css`
- `src/components/ProgressBar/ProgressBar.stories.tsx`

#### 2026:11:20 17:25 — Cierre de tarea 37 Spinner (5754eca)

**Resumen:** Cierre de la tarea 37: Spinner. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Spinner` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Spinner/Spinner.module.css`
- `src/components/Spinner/Spinner.stories.tsx`

#### 2026:11:20 17:22 — Cierre de tarea 36 Skeleton (66155d4)

**Resumen:** Cierre de la tarea 36: Skeleton. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Skeleton` (3), `src/stories` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Skeleton/Skeleton.module.css`
- `src/components/Skeleton/Skeleton.stories.tsx`
- `src/components/Skeleton/SkeletonTable.tsx`
- `src/stories/responsive-overflow.responsive.tsx`

#### 2026:11:20 17:13 — Cierre de tarea 35 Tooltip (e77e1e4)

**Resumen:** Cierre de la tarea 35: Tooltip. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Tooltip` (3).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Tooltip/Tooltip.module.css`
- `src/components/Tooltip/Tooltip.stories.tsx`
- `src/components/Tooltip/Tooltip.tsx`

#### 2026:11:20 17:08 — Cierre de tarea 34 Popover (e09ed75)

**Resumen:** Cierre de la tarea 34: Popover. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Popover` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Popover/Popover.module.css`
- `src/components/Popover/Popover.stories.tsx`

#### 2026:11:20 17:04 — Cierre de tarea 33 Modal (9186418)

**Resumen:** Cierre de la tarea 33: Modal. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Modal` (3).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Modal/Modal.module.css`
- `src/components/Modal/Modal.stories.tsx`
- `src/components/Modal/Modal.tsx`

#### 2026:11:20 16:25 — Cierre de tarea 32 Toast (e66ec05)

**Resumen:** Cierre de la tarea 32: Toast. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Toast` (3), `src/stories` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Toast/Toast.module.css`
- `src/components/Toast/Toast.stories.tsx`
- `src/components/Toast/Toast.tsx`
- `src/stories/responsive-overflow.responsive.tsx`

#### 2026:11:20 16:13 — Cierre de tarea 31 Alert (3aee53c)

**Resumen:** Cierre de la tarea 31: Alert. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Alert` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Alert/Alert.module.css`
- `src/components/Alert/Alert.stories.tsx`

#### 2026:11:20 15:44 — Cierre de tarea 30 DateTimeInput (e404865)

**Resumen:** Cierre de la tarea 30: DateTimeInput. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/DatePicker` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/DatePicker/DateTimeInput.module.css`
- `src/components/DatePicker/DateTimeInput.stories.tsx`

#### 2026:11:20 15:42 — Cierre de tarea 29 TimePicker (6dded71)

**Resumen:** Cierre de la tarea 29: TimePicker. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/DatePicker` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/DatePicker/TimePicker.module.css`
- `src/components/DatePicker/TimePicker.stories.tsx`

#### 2026:11:20 15:39 — Cierre de tarea 28 DateInput (06c830f)

**Resumen:** Cierre de la tarea 28: DateInput. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `CHANGELOG.md` (1), `src/components/DatePicker` (4).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `CHANGELOG.md`
- `src/components/DatePicker/DateInput.module.css`
- `src/components/DatePicker/DateInput.stories.tsx`
- `src/components/DatePicker/DateInput.tsx`
- `src/components/DatePicker/dateUtils.ts`

#### 2026:11:20 14:15 — Cierre de tarea 27 Calendar (a6c71fc)

**Resumen:** Cierre de la tarea 27: Calendar. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/DatePicker` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/DatePicker/Calendar.module.css`
- `src/components/DatePicker/Calendar.stories.tsx`

#### 2026:11:20 14:11 — Cierre de tarea 26 Checkbox, Radio y Switch (0cb2c1e)

**Resumen:** Cierre de la tarea 26: Checkbox, Radio y Switch. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Input` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Input/Choice.module.css`
- `src/components/Input/Choice.stories.tsx`

#### 2026:11:20 14:04 — Cierre de tarea 25 Select (92d7756)

**Resumen:** Cierre de la tarea 25: Select. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Input` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Input/Select.stories.tsx`
- `src/components/Input/SelectCustom.module.css`

#### 2026:11:20 14:01 — Cierre de tarea 24 Input y Textarea (b6abce4)

**Resumen:** Cierre de la tarea 24: Input y Textarea. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Input` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Input/Input.module.css`
- `src/components/Input/Input.stories.tsx`

#### 2026:11:20 13:43 — Cierre de tarea 23 Form (8b0dde3)

**Resumen:** Cierre de la tarea 23: Form. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Form` (2), `src/components/Input` (1), `src/utils` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Form/Form.module.css`
- `src/components/Form/Form.stories.tsx`
- `src/components/Input/FormField.tsx`
- `src/utils/breakpoints-legacy.manifest.json`

#### 2026:11:20 13:33 — Cierre de tarea 22 FormField (cab38bf)

**Resumen:** Cierre de la tarea 22: FormField. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Input` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Input/FormField.module.css`
- `src/components/Input/FormField.stories.tsx`

#### 2026:11:20 13:10 — Cierre de tarea 21 Pagination (ac5906d)

**Resumen:** Cierre de la tarea 21: Pagination. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Pagination` (3).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Pagination/Pagination.module.css`
- `src/components/Pagination/Pagination.stories.tsx`
- `src/components/Pagination/Pagination.tsx`

#### 2026:11:20 13:02 — Cierre de tarea 20 FilterTable (eb73033)

**Resumen:** Cierre de la tarea 20: FilterTable. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/FilterTable` (3), `src/components/Table` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/FilterTable/FilterTable.module.css`
- `src/components/FilterTable/FilterTable.stories.tsx`
- `src/components/FilterTable/FilterTable.tsx`
- `src/components/Table/Table.tsx`

#### 2026:11:20 12:28 — Cierre de tarea 19 FilterBar (22fbd26)

**Resumen:** Cierre de la tarea 19: FilterBar. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/FilterBar` (3), `src/utils` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/FilterBar/FilterBar.module.css`
- `src/components/FilterBar/FilterBar.stories.tsx`
- `src/components/FilterBar/FilterBar.tsx`
- `src/utils/breakpoints-legacy.manifest.json`

#### 2026:11:20 11:10 — Cierre de tarea 18 Table (c3333c3)

**Resumen:** Cierre de la tarea 18: Table. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Table` (3).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Table/Table.module.css`
- `src/components/Table/Table.stories.tsx`
- `src/components/Table/Table.tsx`

#### 2026:11:20 11:04 — Cierre de tarea 17 Timeline (67453df)

**Resumen:** Cierre de la tarea 17: Timeline. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Timeline` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Timeline/Timeline.module.css`
- `src/components/Timeline/Timeline.stories.tsx`

#### 2026:11:20 10:55 — Responsividad de DescriptionList (7c7eb75)

**Resumen:** Responsividad de DescriptionList. 

**Cambios:**
- Archivos por carpeta: `src/components/DescriptionList` (3).

**Archivos modificados:**
- `src/components/DescriptionList/DescriptionList.module.css`
- `src/components/DescriptionList/DescriptionList.stories.tsx`
- `src/components/DescriptionList/DescriptionList.tsx`

#### 2026:11:20 10:08 — Cierre de tarea 15 Stat (3763db6)

**Resumen:** Cierre de la tarea 15: Stat. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Stat` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Stat/Stat.module.css`
- `src/components/Stat/Stat.stories.tsx`

#### 2026:11:20 10:02 — Cierre de tarea 14 Badge (573562c)

**Resumen:** Cierre de la tarea 14: Badge. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Badge` (2), `src/styles` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Badge/Badge.module.css`
- `src/components/Badge/Badge.stories.tsx`
- `src/styles/tokens.css`

#### 2026:11:19 18:20 — Cierre de tarea 13 Sidebar (47fc127)

**Resumen:** Cierre de la tarea 13: Sidebar. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Sidebar` (5), `src/index.ts` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Sidebar/Sidebar.module.css`
- `src/components/Sidebar/Sidebar.stories.tsx`
- `src/components/Sidebar/Sidebar.test.tsx`
- `src/components/Sidebar/Sidebar.tsx`
- `src/components/Sidebar/index.ts`
- `src/index.ts`

#### 2026:11:19 18:10 — Cierre de tarea 12 Navbar (bafa6c0)

**Resumen:** Cierre de la tarea 12: Navbar. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`

#### 2026:11:19 18:09 — Avance tarea 12 Navbar (pendiente revisi├│n visual 12.4) (6b1832f)

**Resumen:** Avance de la tarea 12: Navbar (pendiente revisi├│n visual 12.4). 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Navbar` (2), `src/utils` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Navbar/Navbar.module.css`
- `src/components/Navbar/Navbar.stories.tsx`
- `src/utils/breakpoints-legacy.manifest.json`

#### 2026:11:19 18:00 — Cierre de tarea 11 Breadcrumb (7bfaef2)

**Resumen:** Cierre de la tarea 11: Breadcrumb. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Breadcrumb` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Breadcrumb/Breadcrumb.module.css`
- `src/components/Breadcrumb/Breadcrumb.stories.tsx`

#### 2026:11:19 17:54 — Cierre de tarea 10 Tabs (0234935)

**Resumen:** Cierre de la tarea 10: Tabs. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Tabs` (3).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Tabs/Tabs.module.css`
- `src/components/Tabs/Tabs.stories.tsx`
- `src/components/Tabs/Tabs.tsx`

#### 2026:11:19 17:47 — Cierre de tarea 9 PageHeader (616b70d)

**Resumen:** Cierre de la tarea 9: PageHeader. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/PageHeader` (2), `src/utils` (1).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/PageHeader/PageHeader.module.css`
- `src/components/PageHeader/PageHeader.stories.tsx`
- `src/utils/breakpoints-legacy.manifest.json`

#### 2026:11:19 17:25 — Cierre de tarea 8 EmptyState (969165a)

**Resumen:** Cierre de la tarea 8: EmptyState. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/EmptyState` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/EmptyState/EmptyState.module.css`
- `src/components/EmptyState/EmptyState.stories.tsx`

#### 2026:11:19 17:18 — Cierre de tarea 7 Divider (7e04943)

**Resumen:** Cierre de la tarea 7: Divider. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Divider` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Divider/Divider.module.css`
- `src/components/Divider/Divider.stories.tsx`

#### 2026:11:19 17:08 — Cierre de tarea 6 Section (ac1f2f6)

**Resumen:** Cierre de la tarea 6: Section. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Section` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Section/Section.module.css`
- `src/components/Section/Section.stories.tsx`

#### 2026:11:19 17:04 — Cierre de tarea 5 para Card (23f258a)

**Resumen:** Cierre de la tarea 5: para Card. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Card` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Card/Card.module.css`
- `src/components/Card/Card.stories.tsx`

#### 2026:11:19 16:54 — Responsividad de Layout (bf58753)

**Resumen:** Responsividad de Layout. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Layout` (4).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Layout/Layout.module.css`
- `src/components/Layout/Layout.stories.tsx`
- `src/components/Layout/Layout.test.tsx`
- `src/components/Layout/Layout.tsx`

#### 2026:11:19 16:22 — Cierre de Tarea 3 Button (357635c)

**Resumen:** Cierre de la tarea 3: Button. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (1), `src/components/Button` (2), `src/stories` (2).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/tasks.md`
- `src/components/Button/Button.module.css`
- `src/components/Button/Button.stories.tsx`
- `src/stories/responsive-overflow.responsive.tsx`
- `src/stories/responsiveStory.ts`

#### 2026:11:19 15:55 — Cierre de pre-requisitos para responsividad de componentes (0e9ad2f)

**Resumen:** Cierre de pre-requisitos para responsividad de componentes. 

**Cambios:**
- Archivos por carpeta: `.gitignore` (1), `.kiro/specs` (1), `.storybook/preview.tsx` (1), `docs/responsive-breakpoints.md` (1), `package.json` (1), `pnpm-lock.yaml` (1), `src/components/Modal` (1), `src/stories` (3), `src/styles` (2), `src/utils` (15), `vite.config.ts` (1).

**Archivos modificados:**
- `.gitignore`
- `.kiro/specs/responsive-components-library/tasks.md`
- `.storybook/preview.tsx`
- `docs/responsive-breakpoints.md`
- `package.json`
- `pnpm-lock.yaml`
- `src/components/Modal/Modal.tsx`
- `src/stories/responsive-overflow.responsive.tsx`
- `src/stories/responsiveFixtures.ts`
- `src/stories/responsiveStory.ts`
- `src/styles/base.css`
- `src/styles/tokens.css`
- `src/utils/__tests__/breakpoints-css.test.ts`
- `src/utils/__tests__/breakpoints.property.test.ts`
- `src/utils/__tests__/responsive-columns.property.test.ts`
- `src/utils/__tests__/responsive-pagination.property.test.ts`
- `src/utils/__tests__/responsive-position.property.test.ts`
- `src/utils/__tests__/responsive-swipe.property.test.ts`
- `src/utils/breakpoints-legacy.manifest.json`
- `src/utils/breakpoints.ts`
- `src/utils/responsive/columns.ts`
- `src/utils/responsive/pagination.ts`
- `src/utils/responsive/position.ts`
- `src/utils/responsive/swipe.ts`
- `src/utils/useBreakpoint.ts`
- `src/utils/useFocusTrap.ts`
- `src/utils/useMediaQuery.ts`
- `vite.config.ts`

#### 2026:11:19 13:38 — Cambio de estructura de Spec para trabajar componente uno a uno (194211c)

**Resumen:** Cambio de estructura de Spec para trabajar componente uno a uno. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (3).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/design.md`
- `.kiro/specs/responsive-components-library/requirements.md`
- `.kiro/specs/responsive-components-library/tasks.md`

#### 2026:11:19 11:10 — Creacion de spec para responsividad de componentes (34fea97)

**Resumen:** Creacion de spec para responsividad de componentes. 

**Cambios:**
- Archivos por carpeta: `.kiro/specs` (4).

**Archivos modificados:**
- `.kiro/specs/responsive-components-library/.config.kiro`
- `.kiro/specs/responsive-components-library/design.md`
- `.kiro/specs/responsive-components-library/requirements.md`
- `.kiro/specs/responsive-components-library/tasks.md`

## [0.3.0-beta.1] — 2026-11-12
### Agregado
- **Fechas y horas (`DatePicker`)**: `Calendar` (vistas de días, meses y años; teclado de rejilla ARIA; `min`, `max`, `isDateDisabled`, `weekStartsOn`), `DateInput` (escritura `DD/MM/AAAA`, presets, `clearable`, `displayFormat`), `TimePicker` (segmentos de hora, minuto y segundo; AM/PM con `format="12h"`; dropdown con opciones deshabilitadas fuera de rango; presets y pegado), `DateTimeInput` (fecha y hora en un solo valor `YYYY-MM-DDTHH:mm`) y `getTimeRange` para generar listas de horas. Contrato de valores documentado en el README.
- **`FormField`**: prop `showOptional` (muestra "(opcional)") y `orientation="horizontal"`.
- **`Textarea`**: prop `showCount` con contador de caracteres (`actual/máximo` con `maxLength`).
- **`Input`**: `clearable` con `onClear`, y `passwordToggle` para mostrar u ocultar contraseñas. Estado de solo lectura con `readOnly`.
- **`Select`**: `state`, `readOnly`, `id` y `aria-describedby`.
- **`Checkbox`, `Radio` y `Switch`**: prop `size` (`sm`, `md`, `lg`) e `invalid`.
- **`FormSection`**: prop `collapsible` con `defaultOpen`, `open` y `onOpenChange`.
- **`FormActions`**: prop `sticky`.
- **`Popover`**: contenedor flotante anclado a un elemento. Se renderiza en un portal a `document.body` con `position: fixed`, abre `bottom`, `top` o `auto`, se ajusta al viewport, se reposiciona en scroll y resize, y se cierra con clic fuera o `Escape`. Acepta `align`, `offset`, `matchAnchorWidth` y `role`. Usa el token `--ui-z-popover`.
- **Clase `.ui-sr-only`** en `base.css`: texto visible solo para lectores de pantalla.
- **`Skeleton`, `SkeletonText`, `SkeletonCard` y `SkeletonTable`**: placeholders de carga. Son decorativos para lectores de pantalla, y el contenedor anuncia "Cargando" con `role="status"` y `aria-busy`. `SkeletonCard` usa `Card` como contenedor.
- **`Spinner`**: indicador giratorio en tamaños `sm`, `md` y `lg`, con etiqueta accesible.
- **`ProgressBar`**: barra determinada (con `value`, ajustado a 0-100) e indeterminada.
- **`Table`**: prop `loadingRows` (por defecto 5) para el número de filas en carga.
- **`Breadcrumb`**: ruta de navegación con `items` (`label`, `href`, `icon`, `onClick`, `as`), separador configurable y `maxItems`. Con `maxItems`, los elementos intermedios se pliegan tras un botón "…" que abre un `Popover`. El último elemento lleva `aria-current="page"`. Las etiquetas largas se truncan y muestran el texto completo en `title`.
- **`Stack`, `Inline` y `Grid`**: contenedores de disposición con `gap` de 0 a 6 (mapeado a `--ui-space-*`), `align`, `justify`, `as`, `wrap` en `Inline`, y `columns` o `minItemWidth` en `Grid`.
- **`PageHeader`**: encabezado de página con título (`h1` o `h2` según `titleAs`), descripción, `breadcrumb`, `actions` y una zona inferior para `Tabs`. Bajo 40 rem de ancho, las acciones pasan debajo del título.
- **`Section`**: sección con `<section>` y `aria-labelledby`. Con `collapsible`, el encabezado es un botón con `aria-expanded`; admite modo controlado y no controlado.
- **`DescriptionList`**: lista clave-valor con `dl`, `dt` y `dd`. Admite de 1 a 4 columnas, orientación `vertical` u `horizontal`, `span` por elemento y `emptyValue` para valores vacíos.
- **`Stat`**: métrica sobre `Card` con valor, icono, texto de apoyo y tendencia. La tendencia se comunica con flecha y texto accesible, no solo con color. `invertTrend` invierte el color de subir y bajar. `loading` muestra `Skeleton`.
- **`EmptyState`**: estado vacío con icono, título, descripción y acción, en tamaños `sm` y `md`.
- **`Alert`**: mensaje en línea con variantes `info`, `success`, `warning` y `danger`. `warning` y `danger` usan `role="alert"`; las otras dos, `role="status"`. Botón de cierre opcional.
- **`Divider`**: separador horizontal o vertical, con etiqueta opcional en horizontal.
- **`Tabs`, `TabList`, `Tab` y `TabPanel`**: pestañas controladas y no controladas, con navegación por teclado (flechas con vuelta, `Home` y `End`), `icon`, `badge` y `disabled`.

- **`Table`**: `stickyHeader` (encabezado fijo), `striped`, `bulkActions` (barra de acciones masivas con contador), `labels` (tipo `TableLabels`, exportado), `emptyState` por defecto con `EmptyState`, y columnas con `minWidth` y `truncate`.
- **`FilterBar`**: `layout="toolbar"` (búsqueda, botón "Filtros (n)" que abre un `Popover`, chips debajo), `labels` (tipo `FilterBarLabels`) y `loading`.
- **`FilterTable`**: `filterLayout`, `labels` (tipo `FilterTableLabels`), `tableLabels` (pasa los textos a `Table`) y `loading`, que llega también a la barra de filtros. Los filtros se pasan completos a `FilterBar`: antes se perdían `variant`, `searchPlaceholder`, `noResultsText` e `icon`.
- **Storybook**: historias nuevas de `Table` (encabezado fijo, sin rayas, `minWidth` y `truncate`, acciones masivas, etiquetas personalizadas), de `FilterTable` (disposiciones, filtros activos, carga, selección, filtro buscable) y el archivo nuevo `FilterBar.stories.tsx`.

- **`Badge`**: `appearance` (`"soft"` por defecto, `"solid"`, `"outline"`), `size` (`"sm"` por defecto, `"md"` de 24 px) y las variantes `info`, `primary` y `secondary`. Las cinco variantes existentes en `soft` y `sm` se ven igual. Se agregan historias de matriz y de combinaciones.

- **Regla de lint**: `eslint.config.js` prohibe `<svg>` en `src/` y `.storybook/` (`no-restricted-syntax`). Los iconos se importan de `lucide-react`.

- **MensajerÃ­a (MessagePanel)**: ConversationStatus (estado, responsable, atendida y ventana de escritura), MessageThread (orden por secuencia, divisores de dÃ­a y de mensajes nuevos, envÃ­os pendientes), MessageAttachment (estados 
eady, uploading y error), useMessageDock y dockReducer (paneles abiertos, minimizados y overflow), groupMessages (agrupaciÃ³n de burbujas), MessageDockBar con lastMessageAt y adge. El panel acepta 	oolbar, 
otice, open, defaultOpen, onOpenChange, keepMounted y labels. El compositor acepta sending, onAttach, maxLength (contador desde el 80 %), composerRef y utoFocus, y no envÃ­a durante la composiciÃ³n de IME. La librerÃ­a agrega una regla de lint para no escribir <svg> a mano.

- **Timeline**: lÃ­nea del tiempo de estados con `orientation` vertical u horizontal, `align="alternate"` (con contenedor de 40 rem o mÃ¡s), `stackBelow` (una horizontal se muestra vertical en contenedores angostos, medido con `ResizeObserver`), `maxVisible` con control de expandir, `reverse`, `onItemClick`, `loading` y `emptyState`. Estados `completed`, `current`, `upcoming`, `error` y `warning` con iconos de Lucide; textos en espaÃ±ol sobrescribibles con `labels`.

### Cambiado
- **Textos por defecto en español** (`Table`, `FilterTable`, `FilterBar`): "No data to display." pasa a "No hay datos para mostrar."; "Select all rows" a "Seleccionar todas las filas"; "Search..." a "Buscar..."; "Clear" a "Limpiar"; "N result(s)" a "N resultado(s)". Se sobrescriben con `labels`.
- **`Table`**: los checkboxes de selección usan el `Checkbox` de la librería. Las columnas ordenables sin orden activo muestran `ChevronsUpDown` atenuado; con orden, `ArrowUp`. Los separadores usan `--ui-color-divider`. Las rayas alternas se controlan con `striped` (por defecto, igual que antes). El panel expandido entra con una transición breve, sin ella con movimiento reducido. Mientras carga, la tabla usa "Cargando" como `aria-label` si no se pasa uno.
- **`FilterBar`**: los chips usan un icono SVG en lugar de "✕" y el estilo de píldora. Las etiquetas de los filtros siguen el estilo de `FormField`, y un control con filtro activo se resalta con borde primario.
- **`Popover`**: si el contenido no cabe ni arriba ni abajo, se mantiene dentro del viewport. Nueva prop `onPositioned`, que avisa cuando el contenido ya es visible.
- **`Input`**: el estado `error` ahora pinta el borde. Antes solo marcaba `aria-invalid`.
- **`Select`**: `FormField` lo asocia con su etiqueta y con el texto de ayuda o error (antes el `id` no llegaba al control).
- **`Checkbox`, `Radio` y `Switch`**: ya no envían la prop `invalid` al `<input>`. Si el control está inválido, se marca con `aria-invalid`. El radio del checkbox pasa a `--ui-radius`, igual que `Input`.
- **`Form`**: `Form.tsx` usa el `cx` compartido de `Input/utils.ts`.
- **`Table` con `loading`**: muestra filas en skeleton que conservan las columnas, la selección y la expansión, en lugar de un spinner. El checkbox de seleccionar todo queda deshabilitado mientras carga. Se quitó el spinner y su CSS de `Table.module.css`.
- **`ImageCard`** (y `ImageGrid`, que la usa): mientras la imagen carga, muestra un placeholder `Skeleton` sobre el area de imagen. Si la imagen falla, el placeholder se retira. No cambian las props.
- **`Sidebar`**: el botón de colapso pasa del pie al encabezado y es solo icono (`PanelLeftClose` / `PanelLeftOpen` de `lucide-react`), centrado cuando la barra está contraída. El encabezado se muestra si hay `header` u `onToggleCollapse`. La prop `footer` ahora es la única que renderiza el pie. Sin `onToggleCollapse` no hay botón, como antes. Si una barra con `onToggleCollapse` no tenía `header`, ahora muestra una fila de encabezado de 3.5 rem con solo el botón.
- **Iconos**: todos los iconos de componentes y stories salen de `lucide-react`; antes habia SVG dibujados a mano en unos 20 archivos. Los trazos de Lucide no son identicos a los anteriores, asi que el aspecto cambia sutilmente. `Toast` y `Alert` usan los mismos iconos. `dist/ui-library.js` pasa de 145 436 a 139 987 bytes.
- **MessagePanel**: el encabezado ya no tiene botones anidados (headerMain y headerActions son hermanos). El contenido sigue montado al minimizar (keepMounted, por defecto); con alse se desmonta. El desplazamiento automÃ¡tico solo ocurre al llegar un mensaje, o cuando el usuario estÃ¡ cerca del final; si no, aparece el botÃ³n de mensajes nuevos.
- **MensajerÃ­a: secuencia**: Mensaje.secuenciaMensaje se renombra a secuencia, igual que en el contrato 0.1.0-tracer.40.
- **MensajerÃ­a: textos en espaÃ±ol**: los textos por defecto pasan a espaÃ±ol (Minimizar, Enviar mensaje, Escribe un mensajeâ€¦, Mensajes nuevos, etc.). Se sobrescriben con labels.
- **Muelle**: sus paneles usan el token --ui-z-dock (900), por debajo de Modal (1000). Antes quedaban en 1000 y se apilaban igual que el modal.
- **MessageBubble**: muestra la hora en es-MX y no muestra el alias en los mensajes de en medio de un grupo. Los radios de la burbuja dependen de su posiciÃ³n en el grupo (groupPosition).

## [0.2.0-beta.8] — 2026-11-06

### Agregado

- **`FilterBar`**: `FilterDefinition` acepta `variant` (`"searchable"` para filtrar escribiendo), `searchPlaceholder` y `noResultsText`, que se pasan al `Select`. Sin `variant`, el comportamiento no cambia.

### Corregido

- **`eslint.config.js`**: `storybook-static` queda excluido del lint, igual que `dist`. `pnpm lint` completo ya no falla por artefactos de build.
- **`formatSmartTimestamp`**: una fecha inválida devuelve cadena vacía en lugar de `NaN`.

## [0.2.0-beta.7] — 2026-11-06

### Agregado

- **`Select` con variante buscable**: nueva prop `variant="searchable"` que permite escribir para filtrar las opciones. Incluye las props `searchPlaceholder` y `noResultsText`, navegación con teclado (flechas, Enter, Escape, Tab) y atributos ARIA de combobox. La variante por defecto conserva su DOM; la única diferencia de comportamiento es la corrección listada en "Corregido". Spec en `.kiro/specs/select-buscable/`.
- **CI (E8-T1)**: Workflow `ci.yml` que corre `lint`, `typecheck` y `test` en cada pull request y en cada push a las tres ramas del flujo (`pf-lf-m/d/q`), al estilo de los backends de la plataforma. `publish.yml` no se tocó: la publicación sigue disparándose por `release`.
- **Flujo de ramas (E8-T1)**: Workflows `promotion-pr-dq.yml` y `promotion-pr-qm.yml`, copiados del patrón de la plataforma. Mantienen al día un PR `d → q` y otro `q → m`; derivan la rama destino del sufijo y no fusionan (merge manual).
- **Pruebas unitarias**: Proyecto `unit` de Vitest en jsdom (independiente del proyecto `storybook`, que corre en navegador real y queda fuera del CI de PR), con `Button.test.tsx` (render, `onClick`, estado deshabilitado y `aria-busy`). Scripts `test` y `test:watch` que corren solo el proyecto `unit`, y `typecheck` (`tsc -b`).
- **Pre-commit**: Hook de Husky (`lint-staged` + `tsc -b`) para alinear la línea base de calidad con los portales. No se introdujo Prettier en la librería (queda como decisión abierta del equipo).

- **Mensajería alineada al contrato `v0.1.0-tracer.9`**: tipos `Mensaje`, `AudienciaAutor`, `EstadoConversacion` y `EnviarMensajeEntrada`. `MessageBubble` acepta `mensaje`, `aliasMostrado`, `creadoEn`, `adjuntos` y `slotAuditoria`. `MessageList` acepta `hayMas`, `onCargarAnteriores` y `ultimaSecuencia`. `MessageComposer` acepta `estadoConversacion` y `textoSoloLectura`. `DockConversation` acepta `conversacionId`. Spec en `.kiro/specs/mensajes-contrato-tracer-9/`.

### Corregido

- **`Select` por defecto**: un `defaultValue` con `placeholder` ya se muestra. Antes, el placeholder reemplazaba el valor inicial. Este es el único cambio de comportamiento de la variante por defecto.

### Cambiado

- **`vite.config.ts`**: `test.projects` ahora declara dos proyectos (`unit` y `storybook`); antes solo `storybook`.
- **`tsconfig.build.json`**: excluye `src/vitest-env.d.ts` del build de publicación, además de las stories y los tests, para que `dist` no lleve artefactos de prueba.
- **`MessageComposer`**: `onSend` recibe `{ cuerpo, clientMessageId }`. El `clientMessageId` es un UUID nuevo por envío. Un callback sin parámetros sigue compilando.

### Obsoleto

- **`MessageBubble`**: las props `author` y `time` quedan obsoletas. Usar `aliasMostrado` y `creadoEn`. Siguen funcionando en esta beta.

## [0.2.0-beta.6] — 2026-09-28

### Agregado

- **Tooltip**: Nuevo componente de presentación flotante (`position: fixed` vía portal a `document.body`) para mostrar texto completo sin que lo recorten contenedores con `overflow`, `transform` o `backdrop-filter`. Se posiciona a partir de coordenadas de viewport; quien lo usa controla su visibilidad.
- **Badge — `truncate`**: Recorta el texto largo con puntos suspensivos ("…") en vez de dejar que crezca o se corte contra el borde. Acepta `true`, un número (px) o un string CSS de ancho máximo. Al desbordar, muestra el valor completo en un tooltip.
- **Badge — `expandOnHover`**: Con `truncate`, despliega el badge completo al pasar el cursor para leer todo el texto (sin animación de scroll).
- **Badge — `fixedWidth`**: Con `truncate`, da al badge un ancho fijo para que todos midan lo mismo y se vean parejos en una rejilla o columna.
- **Badge — `tooltip`**: Con `truncate`, elige cómo mostrar el texto completo al pasar el cursor: `"custom"` (tooltip propio, por defecto), `"native"` (atributo `title`) o `false`.
- **ImageCard — `BadgeConfig`**: Reenvía `truncate`, `expandOnHover`, `fixedWidth` y `tooltip` al Badge interno, para poder usar el recorte y el tooltip en los badges del grid.
- **Storybook**: Historias nuevas del Badge (`TruncatedInNarrowCells`, `TruncateComparison`, `ExpandOnHover`, `FixedWidthDiagnostic`, `InImageGrid`) y del `Tooltip`.

### Cambiado

- **Badge**: El `.badge` base ahora tiene `max-width: 100%` para no rebasar su contenedor. Solo tiene efecto visible cuando un badge se desbordaría; los badges que ya cabían no cambian.

### Arreglado

- **ImageCard**: Los badges anchos ya no se desbordan del borde de la card. Los `.badgeWrapper` ahora ceden espacio (`min-width: 0`, `flex` ajustado) en vez de empujar fuera del contenedor. Los badges que ya cabían no cambian de posición.

## [0.2.0-beta.2] — 2026-09-22

### Agregado

- **ImageCard**: Componente de tarjeta con imagen 16:9, badges posicionables (dot, pulse, pill) en 4 esquinas, footer customizable
- **ImageCarousel**: Carrusel responsivo con layout por secciones temáticas y scroll horizontal suave
- **ImageGrid**: Grid responsivo (1–6 columnas) con ImageCards e integración de FilterBar unificado
- **FilterBar**: Componente unificado de filtros reutilizable con header, contador de activos, grid-responsive
- **Visor**: Visualizador genérico `<T extends Medium>` para mediums (IMAGE/AUDIO) con:
  - Zoom 1x–8x (rueda, teclado, botones)
  - Rotación ±90° (teclado, botones)
  - Panning con drag cuando zoom > 1x
  - Reproductor de audio HTML5 integrado
  - Keyboard shortcuts: Esc, ←/→, +/−, r, 0
  - Navegación entre múltiples mediums
- **lucide-react@^1.47.0**: Integración de 1500+ iconos tree-shakeable (9 utilizados: ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut, RotateCcw, RotateCw, Maximize, Headphones)
- **CSS Modules**: Estilos locales para todos los componentes (sin colisiones globales)
- **Storybook stories**: Historias interactivas con código copy-paste para todos los componentes nuevos

### Cambiado

- **Visor tematización**: Sistema de temas ahora respeta `data-theme` global en `<html>` en lugar de forzar tema oscuro
- **Visor CSS**: Eliminación de fallbacks hardcodeados (`var(--ui-color-text, #e2e8f0)` → `var(--ui-color-text)`); confianza total en tokens `--ui-color-*`
- **FilterBar types**: `FilterDefinition` y `FilterValues` ahora compartidas entre FilterBar, FilterTable, ImageGrid (fuente única de verdad)
- **src/index.ts**: Consolidación de exports de todos los nuevos componentes y tipos
- **package.json**: Agregado `lucide-react@^1.47.0` en devDependencies

### Arreglado

- **Visor**: Alineación con arquitectura de temas Nocturne dark-first (respeta preferencias globales)
- **Build**: Resolución de dependencias React 19 con `lucide-react@^1.47.0` (compatible con React 18 y 19)

## [0.2.0-beta.1] — 2026-09-15

### Agregado

- Initial beta release with basic component structure
- Button, Input, Checkbox, Radio, Switch, FormField components
- Badge component with variants
- Card component with header, body, footer
- Modal component
- Toast / ToastContainer components
- MessagePanel ecosystem (MessageDock, MessageList, MessageBubble, MessageComposer)
- Table component with sorting
- Pagination component
- Form component with FormSection, FormRow, FormActions
- FilterTable component with inline filters
- Navbar, NavbarLink components
- Sidebar, SidebarGroup, SidebarItem components
- Design tokens (Nocturne dark-first)
- Storybook setup
- GitHub Packages publishing configuration

---

## Guía de Versiones

### Semver

- **PATCH** (0.2.1): Bug fixes, actualizaciones menores
- **MINOR** (0.3.0): Nuevas características (backward compatible)
- **MAJOR** (1.0.0): Breaking changes, rediseños

### Beta Versioning

- **0.2.0-beta.1** → **0.2.0-beta.2** → ... → **0.2.0-rc.1** → **0.2.0** (release)

---

## Cómo Actualizar Este CHANGELOG

1. **Antes de hacer release**, agrega cambios en sección `[Unreleased]`
2. **Al hacer release**, reemplaza `[Unreleased]` con `[VERSION] — YYYY-MM-DD`
3. **Commit**: `chore: bump version to X.Y.Z`

### Ejemplo

```markdown
## [Unreleased]

### Agregado
- Nueva feature X

## [0.2.1] — 2026-10-01

### Agregado
- Nueva feature X

### Arreglado
- Bug Y
```
