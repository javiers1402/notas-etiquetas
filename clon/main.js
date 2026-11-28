const STORAGE_KEY = "notas_y_etiquetas_v2";

const NOTAS_INICIALES = [
    {
        id: "n-1",
        titulo: "Checklist Sprint 1 · Lenguaje 3",
        cuerpo:
            "**Entregables clave:**\n- Ingeniería inversa con 10 capturas\n- Recrear *3 pantallas* en `clon/`\n- Documentar **3 mejoras** en H1.3",
        etiquetas: ["universidad/lenguaje-3", "sprint-1"],
        color: "menta",
        fijada: true,
        estado: "activa",
        historial: [
            {
                fecha: "2026-11-28 10:00",
                titulo: "Borrador Sprint 1",
                cuerpo: "Pendiente iniciar ingeniería inversa de Google Keep.",
            },
        ],
    },
    {
        id: "n-2",
        titulo: "Comandos clave de Git",
        cuerpo:
            "Crear rama: `git switch -c feat/...`\nValidar: `npm run check`\nSubir y abrir PR: `gh pr create --web`",
        etiquetas: ["universidad/git", "estudio"],
        color: "cielo",
        fijada: true,
        estado: "activa",
        historial: [],
    },
    {
        id: "n-3",
        titulo: "Mejoras implementadas en H1.3",
        cuerpo:
            "1. **Markdown ligero** con vista previa\n2. *Etiquetas jerárquicas* con filtro padre\n3. `Historial de versiones` restaurable",
        etiquetas: ["universidad/arquitectura", "ideas"],
        color: "arena",
        fijada: false,
        estado: "activa",
        historial: [],
    },
    {
        id: "n-4",
        titulo: "Apuntes de clase pasada",
        cuerpo: "Revisar cómo funciona *Flexbox* en la cabecera y el ciclo de vida de notas.",
        etiquetas: ["universidad/lenguaje-3"],
        color: "lavanda",
        fijada: false,
        estado: "archivada",
        historial: [],
    },
];

function cargarNotas() {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (!guardado) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(NOTAS_INICIALES));
        return structuredClone(NOTAS_INICIALES);
    }
    try {
        return JSON.parse(guardado);
    } catch {
        return structuredClone(NOTAS_INICIALES);
    }
}

function guardarNotas(notas) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notas));
}

function parsearEtiquetas(texto) {
    return texto
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
}

/* Mejora 1: Renderizado seguro de Markdown ligero (escapa HTML primero) */
function renderMarkdown(texto) {
    const seguro = texto
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    return seguro
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>")
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\n/g, "<br>");
}

/* Mejora 2: Coincidencia de etiquetas jerárquicas (padre coincide con padre/hijo) */
function coincideEtiqueta(etiquetasNota, filtro) {
    if (!filtro) return true;
    return etiquetasNota.some((et) => et === filtro || et.startsWith(`${filtro}/`));
}

function actualizarSidebar(notas) {
    const activas = notas.filter((n) => n.estado === "activa").length;
    const archivadas = notas.filter((n) => n.estado === "archivada").length;
    const papelera = notas.filter((n) => n.estado === "papelera").length;

    const cAct = document.getElementById("contador-activas");
    const cArc = document.getElementById("contador-archivadas");
    const cPap = document.getElementById("contador-papelera");
    if (cAct) cAct.textContent = String(activas);
    if (cArc) cArc.textContent = String(archivadas);
    if (cPap) cPap.textContent = String(papelera);

    const lista = document.getElementById("lista-etiquetas-sidebar");
    if (!lista) return;

    const visibles = notas.filter((n) => n.estado !== "papelera");
    const conjunto = new Set();

    visibles.forEach((n) => {
        n.etiquetas.forEach((et) => {
            conjunto.add(et);
            if (et.includes("/")) {
                conjunto.add(et.split("/")[0]);
            }
        });
    });

    lista.innerHTML = "";
    Array.from(conjunto)
        .sort()
        .forEach((etiqueta) => {
            const cantidad = visibles.filter((n) => coincideEtiqueta(n.etiquetas, etiqueta)).length;
            const esSub = etiqueta.includes("/");
            const li = document.createElement("li");
            li.innerHTML = `<a class="menu-btn ${esSub ? "etiqueta-sub" : ""}" href="./listado.html?etiqueta=${encodeURIComponent(etiqueta)}">
        <span>${esSub ? "↳ " : "#"}${etiqueta}</span><span>${cantidad}</span>
      </a>`;
            lista.appendChild(li);
        });
}

function crearTarjetaHTML(nota) {
    const article = document.createElement("article");
    article.className = `tarjeta-nota color-${nota.color || "default"}`;

    const chips = nota.etiquetas
        .map((et) => `<span class="etiqueta-chip">#${et}</span>`)
        .join("");

    const textoFijar = nota.fijada ? "Desfijar" : "Fijar";
    const textoEstado = nota.estado === "archivada" ? "Restaurar" : "Archivar";

    article.innerHTML = `
    <div class="tarjeta-cabecera">
      <a class="tarjeta-titulo" href="./detalle.html?id=${encodeURIComponent(nota.id)}">${nota.titulo}</a>
      ${nota.estado === "activa" ? `<button type="button" class="accion-mini" data-accion="fijar" data-id="${nota.id}">${textoFijar}</button>` : ""}
    </div>
    <div class="tarjeta-cuerpo">${renderMarkdown(nota.cuerpo)}</div>
    <div class="etiquetas-lista">${chips}</div>
    <div class="tarjeta-acciones">
      <a class="accion-mini" href="./detalle.html?id=${encodeURIComponent(nota.id)}">Editar</a>
      <div>
        ${nota.estado === "papelera"
            ? `<button type="button" class="accion-mini" data-accion="restaurar" data-id="${nota.id}">Restaurar</button>
               <button type="button" class="accion-mini" data-accion="eliminar" data-id="${nota.id}">Borrar</button>`
            : `<button type="button" class="accion-mini" data-accion="archivar" data-id="${nota.id}">${textoEstado}</button>
               <button type="button" class="accion-mini" data-accion="papelera" data-id="${nota.id}">Papelera</button>`
        }
      </div>
    </div>
  `;
    return article;
}

function manejarAccionTarjeta(evento, renderCallback) {
    const btn = evento.target.closest("[data-accion]");
    if (!btn) return;

    const accion = btn.dataset.accion;
    const id = btn.dataset.id;
    let notas = cargarNotas();
    const nota = notas.find((n) => n.id === id);
    if (!nota) return;

    if (accion === "fijar") nota.fijada = !nota.fijada;
    if (accion === "archivar") {
        nota.estado = nota.estado === "archivada" ? "activa" : "archivada";
        nota.fijada = false;
    }
    if (accion === "papelera") {
        nota.estado = "papelera";
        nota.fijada = false;
    }
    if (accion === "restaurar") nota.estado = "activa";
    if (accion === "eliminar") notas = notas.filter((n) => n.id !== id);

    guardarNotas(notas);
    renderCallback();
}

function configurarPaleta(contenedorId, onSelect) {
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;
    contenedor.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-color]");
        if (!btn) return;
        contenedor.querySelectorAll(".color-circulo").forEach((b) => b.classList.remove("seleccionado"));
        btn.classList.add("seleccionado");
        onSelect(btn.dataset.color);
    });
}

/* =========================================
   Pantalla 1: Inicio (Muro principal)
   ========================================= */
function iniciarInicio() {
    let colorSeleccionado = "default";
    let busqueda = "";

    const formNueva = document.getElementById("form-nueva-nota");
    const inputBusqueda = document.getElementById("input-busqueda");
    const contFijadas = document.getElementById("contenedor-fijadas");
    const contOtras = document.getElementById("contenedor-otras");
    const bloqueFijadas = document.getElementById("bloque-fijadas");

    configurarPaleta("selector-color-nueva", (color) => {
        colorSeleccionado = color;
    });

    function render() {
        const notas = cargarNotas();
        actualizarSidebar(notas);

        const activas = notas.filter((n) => {
            if (n.estado !== "activa") return false;
            if (!busqueda) return true;
            const texto = `${n.titulo} ${n.cuerpo} ${n.etiquetas.join(" ")}`.toLowerCase();
            return texto.includes(busqueda);
        });

        const fijadas = activas.filter((n) => n.fijada);
        const otras = activas.filter((n) => !n.fijada);

        contFijadas.innerHTML = "";
        contOtras.innerHTML = "";

        bloqueFijadas.style.display = fijadas.length ? "block" : "none";
        fijadas.forEach((n) => contFijadas.appendChild(crearTarjetaHTML(n)));

        if (!otras.length && !fijadas.length) {
            contOtras.innerHTML = `<div class="estado-vacio">No hay notas que coincidan con tu búsqueda.</div>`;
        } else {
            otras.forEach((n) => contOtras.appendChild(crearTarjetaHTML(n)));
        }
    }

    formNueva.addEventListener("submit", (e) => {
        e.preventDefault();
        const titulo = document.getElementById("nueva-titulo").value.trim();
        const cuerpo = document.getElementById("nueva-cuerpo").value.trim();
        const etiquetas = parsearEtiquetas(document.getElementById("nueva-etiquetas").value);
        if (!titulo || !cuerpo) return;

        const notas = cargarNotas();
        notas.unshift({
            id: `n-${Date.now()}`,
            titulo,
            cuerpo,
            etiquetas,
            color: colorSeleccionado,
            fijada: false,
            estado: "activa",
            historial: [],
        });
        guardarNotas(notas);
        formNueva.reset();
        render();
    });

    inputBusqueda.addEventListener("input", (e) => {
        busqueda = e.target.value.trim().toLowerCase();
        render();
    });

    document.querySelector(".contenido-principal").addEventListener("click", (e) => manejarAccionTarjeta(e, render));
    render();
}

/* =========================================
   Pantalla 2: Listado (Explorar)
   ========================================= */
function iniciarListado() {
    const params = new URLSearchParams(window.location.search);
    let estadoActual = params.get("estado") || "todas";
    let etiquetaActual = params.get("etiqueta") || "";
    let busqueda = "";
    let vistaLista = false;

    const contenedor = document.getElementById("contenedor-listado");
    const titulo = document.getElementById("titulo-listado");
    const btnVista = document.getElementById("btn-cambiar-vista");
    const inputBusqueda = document.getElementById("input-busqueda");

    function render() {
        const notas = cargarNotas();
        actualizarSidebar(notas);

        document.querySelectorAll("[data-filtro-estado]").forEach((btn) => {
            btn.classList.toggle("btn-primario", btn.dataset.filtroEstado === estadoActual);
        });

        const filtradas = notas.filter((n) => {
            if (estadoActual !== "todas" && n.estado !== estadoActual) return false;
            if (!coincideEtiqueta(n.etiquetas, etiquetaActual)) return false;
            if (!busqueda) return true;
            const texto = `${n.titulo} ${n.cuerpo} ${n.etiquetas.join(" ")}`.toLowerCase();
            return texto.includes(busqueda);
        });

        titulo.textContent = etiquetaActual
            ? `Etiqueta #${etiquetaActual} (${filtradas.length})`
            : `Notas (${estadoActual}) · ${filtradas.length}`;

        contenedor.classList.toggle("vista-lista", vistaLista);
        contenedor.innerHTML = "";

        if (!filtradas.length) {
            contenedor.innerHTML = `<div class="estado-vacio">No hay notas en esta vista.</div>`;
        } else {
            filtradas.forEach((n) => contenedor.appendChild(crearTarjetaHTML(n)));
        }
    }

    document.getElementById("filtros-estado").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-filtro-estado]");
        if (!btn) return;
        estadoActual = btn.dataset.filtroEstado;
        etiquetaActual = "";
        render();
    });

    btnVista.addEventListener("click", () => {
        vistaLista = !vistaLista;
        btnVista.textContent = vistaLista ? "Vista: Lista" : "Vista: Cuadrícula";
        render();
    });

    inputBusqueda.addEventListener("input", (e) => {
        busqueda = e.target.value.trim().toLowerCase();
        render();
    });

    contenedor.addEventListener("click", (e) => manejarAccionTarjeta(e, render));
    render();
}

/* =========================================
   Pantalla 3: Detalle (Editor + Historial)
   ========================================= */
function iniciarDetalle() {
    const params = new URLSearchParams(window.location.search);
    const notas = cargarNotas();
    actualizarSidebar(notas);

    const idBuscado = params.get("id");
    const nota = notas.find((n) => n.id === idBuscado) || notas[0];
    if (!nota) return;
    if (!Array.isArray(nota.historial)) nota.historial = [];

    const form = document.getElementById("form-detalle");
    const inputTitulo = document.getElementById("detalle-titulo");
    const inputCuerpo = document.getElementById("detalle-cuerpo");
    const previewMd = document.getElementById("detalle-preview");
    const inputEtiquetas = document.getElementById("detalle-etiquetas");
    const btnFijar = document.getElementById("btn-detalle-fijar");
    const btnArchivar = document.getElementById("btn-detalle-archivar");
    const btnPapelera = document.getElementById("btn-detalle-papelera");
    const feedback = document.getElementById("detalle-feedback");
    const listaHistorial = document.getElementById("lista-historial");

    let colorActual = nota.color || "default";

    /* Mejora 3: Renderizar historial y restaurar versiones */
    function pintarHistorial() {
        listaHistorial.innerHTML = "";
        if (!nota.historial.length) {
            listaHistorial.innerHTML = `<li class="historial-meta">Aún no hay versiones anteriores. Edita y guarda la nota para registrar un punto de restauración.</li>`;
            return;
        }

        nota.historial.forEach((version, indice) => {
            const li = document.createElement("li");
            li.className = "historial-item";
            li.innerHTML = `
        <div>
          <strong>${version.titulo}</strong>
          <p class="historial-meta">${version.fecha}</p>
        </div>
        <button type="button" class="btn" data-restaurar="${indice}">Restaurar</button>
      `;
            listaHistorial.appendChild(li);
        });
    }

    function pintarFormulario() {
        inputTitulo.value = nota.titulo;
        inputCuerpo.value = nota.cuerpo;
        previewMd.innerHTML = renderMarkdown(nota.cuerpo);
        inputEtiquetas.value = nota.etiquetas.join(", ");
        form.className = `editor-detalle color-${colorActual}`;
        btnFijar.textContent = nota.fijada ? "Desfijar nota" : "Fijar nota";
        btnArchivar.textContent = nota.estado === "archivada" ? "Restaurar a activas" : "Archivar";

        document.querySelectorAll("#selector-color-detalle .color-circulo").forEach((b) => {
            b.classList.toggle("seleccionado", b.dataset.color === colorActual);
        });
        pintarHistorial();
    }

    inputCuerpo.addEventListener("input", () => {
        previewMd.innerHTML = renderMarkdown(inputCuerpo.value);
    });

    configurarPaleta("selector-color-detalle", (color) => {
        colorActual = color;
        form.className = `editor-detalle color-${colorActual}`;
    });

    btnFijar.addEventListener("click", () => {
        nota.fijada = !nota.fijada;
        guardarNotas(notas);
        pintarFormulario();
    });

    btnArchivar.addEventListener("click", () => {
        nota.estado = nota.estado === "archivada" ? "activa" : "archivada";
        guardarNotas(notas);
        actualizarSidebar(notas);
        pintarFormulario();
        feedback.textContent = `Estado actualizado a: ${nota.estado}.`;
    });

    btnPapelera.addEventListener("click", () => {
        nota.estado = "papelera";
        nota.fijada = false;
        guardarNotas(notas);
        window.location.href = "./listado.html?estado=papelera";
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nuevoTitulo = inputTitulo.value.trim();
        const nuevoCuerpo = inputCuerpo.value.trim();

        if (nuevoTitulo !== nota.titulo || nuevoCuerpo !== nota.cuerpo) {
            nota.historial.unshift({
                fecha: new Date().toLocaleString("es-VE", { dateStyle: "short", timeStyle: "short" }),
                titulo: nota.titulo,
                cuerpo: nota.cuerpo,
            });
        }

        nota.titulo = nuevoTitulo;
        nota.cuerpo = nuevoCuerpo;
        nota.etiquetas = parsearEtiquetas(inputEtiquetas.value);
        nota.color = colorActual;
        guardarNotas(notas);
        actualizarSidebar(notas);
        pintarFormulario();
        feedback.textContent = "Cambios guardados y versión anterior registrada en el historial.";
    });

    listaHistorial.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-restaurar]");
        if (!btn) return;
        const version = nota.historial[Number(btn.dataset.restaurar)];
        if (!version) return;

        nota.titulo = version.titulo;
        nota.cuerpo = version.cuerpo;
        guardarNotas(notas);
        pintarFormulario();
        feedback.textContent = `Versión del ${version.fecha} restaurada.`;
    });

    pintarFormulario();
}

const pagina = document.body.dataset.pagina;
if (pagina === "inicio") iniciarInicio();
if (pagina === "listado") iniciarListado();
if (pagina === "detalle") iniciarDetalle();