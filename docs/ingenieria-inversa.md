# Ingeniería inversa · <Sitio de referencia>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- ¿Qué etiquetas semánticas usa (`header`, `nav`, `main`, `article`…)? ¿Cuáles faltan?
- ¿Cómo está organizado el layout (Flexbox, Grid)?

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | `rgb(32, 33, 36)` (`#202124`) |
| Color de fondo | `#fff` |
| Tipografía de títulos | `"Google Sans", Roboto, arial, sans-serif` |
| Tipografía de texto | `Roboto, arial, sans-serif` |
| Tamaño base del texto | `15px` |
| Espaciado típico | `16px 16px 0px 16px` (`padding-top/left/right: 16px`, `padding-bottom: 0px`) |
| Radio de bordes | `8px` |

![Radio de bordes de tarjetas en Computed](img/02-border-radius.png)
![Espaciado interno en Computed](img/03-padding.png)
![Tipografía de títulos en Computed](img/04-tipografia-titulos.png)

## 3. Red (pestaña Network → Fetch/XHR)

- **Peticiones al cargar y URL principal:** Al abrir Google Keep se disparan varias peticiones `XHR` y `fetch` en segundo plano:
  - `POST https://notes-pa.clients6.google.com/notes/v1/changes?alt=json&key=[API_KEY]` (sincronización incremental de notas con estado `200`).
  - Peticiones auxiliares de infraestructura y sesión: `GetAsyncData`, `Create`, `Ping`, `chooseServer`, `getFamilyInfo`, `channel` (canal de tiempo real) y `log` (telemetría).
- **Formato de los datos (JSON):** El endpoint `/notes/v1/changes` responde con un objeto JSON de tipo `notes#downSync` que controla la sincronización incremental mediante punteros de versión (`fromVersion` y `toVersion`) y estado de actualización (`UTD` = *Up To Date*):

```json
{
  "kind": "notes#downSync",
  "fromVersion": "AE6QCrv6SLOpyyeSv6zXb...",
  "toVersion": "AE6QCruc0fX66MVPRQjRRC...",
  "truncated": false,
  "incremental": true,
  "upgradeRecommended": false,
  "forceFullResync": false,
  "responseHeader": {
    "updateState": "UTD",
    "requestId": "request.761oc6wj5vja.1795883251768",
    "experimentIds": [21233063, 21232421]
  }
}

## 4. Estado (pestaña Application)

- **Qué guarda en la URL (parámetros y fragmentos):** Google Keep opera como una *Single Page Application* (SPA) que cambia de vista mediante fragmentos *hash* (`#...`) sin recargar la página:
  - Archivo: `https://keep.google.com/#archive`
  - Detalle de una nota (modal): `https://keep.google.com/#NOTE/<id_nota>`
  - Búsqueda con parámetros codificados: `https://keep.google.com/#search/text%253Dbusqueda`
- **Qué guarda en `localStorage`:** Para el origen `https://keep.google.com`, únicamente se registra una clave ligera de estado compartido de la barra de Google (`og::shared_state::...`) con un objeto JSON pequeño (`{"data": "...", "expires": ...}`). Esto confirma que las notas **no** se almacenan en `localStorage`.
- **Qué guarda en Cookies:** Almacena las cookies de autenticación y sesión de la cuenta de Google (como `SID`, `HSID`, `SSID`, `APISID`, `SAPISID`, `NID`), protegidas con banderas de seguridad (`Secure` / `HttpOnly`; se omiten los valores por privacidad).

![Inspección de Local Storage en Application](img/05-application-localstorage.png)

- **Service Workers y Cache Storage:** En esta sesión web de escritorio no se detectaron *Service Workers* registrados ni datos en *Cache Storage* (`No cache storage detected`), operando mediante el caché HTTP estándar del navegador y peticiones incrementales a `/notes/v1/changes`.

![Verificación de Cache Storage en Application](img/06-application-cache.png)


## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

- **Puntajes obtenidos (escritorio en `keep.google.com`):**
  - **Performance (Rendimiento):** `78 / 100`
  - **Accessibility (Accesibilidad):** `93 / 100`
- **Desglose de métricas de rendimiento:**
  - **FCP (First Contentful Paint):** `1801 ms` (puntaje `39`, principal cuello de botella inicial).
  - **SI (Speed Index):** `2250 ms` (puntaje `52`).
  - **LCP (Largest Contentful Paint):** `2165 ms` (puntaje `58`).
  - **TBT (Total Blocking Time):** `79 ms` (puntaje `99`, muy baja latencia de bloqueo del hilo principal).
  - **CLS (Cumulative Layout Shift):** `0.03` (puntaje `100`, excelente estabilidad visual sin saltos bruscos de diseño).
- **Observación técnica:** Lighthouse reportó que la página tardó más del límite esperado en estabilizar su carga completa (*"The page loaded too slowly to finish within the time limit"*), penalizando FCP/LCP, aunque una vez cargada mantiene estabilidad visual y fluidez interactiva altas. La accesibilidad es sólida (`93`) gracias al uso extensivo de atributos ARIA pese a la ausencia de etiquetas HTML5 como `<nav>`, `<main>` y `<article>`.

![Puntajes generales de Lighthouse en Google Keep](img/07-lighthouse-puntajes.png)
![Desglose de métricas de rendimiento en Lighthouse](img/08-lighthouse-metricas.png)

## 6. Flujos clave de interfaz

- **Barra de captura expansible (divulgación progresiva):** Al hacer clic en *"Añade una nota..."*, el campo se despliega revelando título, cuerpo, fijado y barra de herramientas contextual sin abandonar el muro principal.
- **Selector de color y fondos:** Permite personalizar visualmente cada tarjeta en tiempo real mediante una paleta de tonos pastel y fondos temáticos ilustrados.

![Barra de captura expandida en Google Keep](img/09-barra-captura.png)
![Selector de colores pastel y fondos en Google Keep](img/10-selector-colores.png)

## 7. Tres mejoras que hice en mi versión (H1.3)

1. **Soporte de formato Markdown ligero con vista previa en vivo:** Google Keep restringe las notas a texto plano. En mi versión implementé un renderizador seguro (con escape de caracteres HTML para evitar XSS) que interpreta `**negrita**`, `*cursiva*` y `` `código` `` tanto en las tarjetas del muro como en la vista previa del editor (`detalle.html`).

2. **Etiquetas jerárquicas con filtrado por categoría padre:** Google Keep solo maneja una lista plana de etiquetas. En mi versión las etiquetas admiten rutas como `universidad/lenguaje-3` y `universidad/git`; el menú lateral agrupa automáticamente las subetiquetas y hacer clic en `#universidad` filtra todas las notas de sus subcategorías.

3. **Historial de versiones restaurable por nota:** Google Keep sobrescribe las ediciones sin dejar registro previo. En mi versión cada cambio guardado en `detalle.html` almacena una instantánea con fecha y hora en el historial local de la nota, permitiendo restaurar cualquier versión anterior en un clic.