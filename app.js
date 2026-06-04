/* ============================================
   📌 Planifica, Haz, Disfruta
   Block de Notas Diario — Lógica + Efectos
   ============================================ */

// ========================
// ELEMENTOS DEL DOM
// ========================
const formulario = document.getElementById("formulario");
const inputTarea = document.getElementById("tarea");
const selectCategoria = document.getElementById("categoria");
const selectPrioridad = document.getElementById("prioridad");
const listaTareas = document.getElementById("lista-tareas");
const borrarTodo = document.getElementById("borrar-todo");
const tituloPrincipal = document.getElementById("titulo-principal");
const subtitulo = document.getElementById("subtitulo");
const fechaActual = document.getElementById("fecha-actual");
const progresoFill = document.getElementById("progreso-fill");
const progresoTexto = document.getElementById("progreso-texto");
const filtrosContainer = document.getElementById("filtros");
const particulasContainer = document.getElementById("particulas-container");

// ========================
// ESTADO
// ========================
let tareas = JSON.parse(localStorage.getItem("tareas")) || [];
let filtroActivo = "todas";
let contadorPendientesAnterior = 0;
let contadorCompletadasAnterior = 0;

// Filtro de categoría por URL
const params = new URLSearchParams(window.location.search);
const categoriaFiltrada = params.get("categoria");

// Detectar prefers-reduced-motion
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ========================
// COLORES DE LA PALETA
// ========================
const COLORES_CONFETTI = ["#2563EB", "#22C55E", "#F97316", "#FACC15"];

// Mapeo de categorías con emojis
const CATEGORIAS_EMOJI = {
    "Hogar": "🏠",
    "Trabajo": "💼",
    "Estudio": "📚",
    "Compras": "🛒",
    "Personal": "❤️"
};

const PRIORIDAD_ORDEN = { "alta": 0, "media": 1, "baja": 2 };

// ========================
// 1. FECHA ACTUAL
// ========================
function mostrarFecha() {
    const ahora = new Date();
    const opciones = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    };
    const fechaFormateada = ahora.toLocaleDateString("es-AR", opciones);
    fechaActual.textContent = fechaFormateada;
}

// ========================
// 2. EFECTO TYPEWRITER
// ========================
function efectoTypewriter(texto, elemento, velocidad, callback) {
    if (prefersReducedMotion) {
        elemento.textContent = texto;
        if (callback) callback();
        return;
    }

    let i = 0;
    elemento.textContent = "";

    // Crear cursor
    const cursor = document.createElement("span");
    cursor.classList.add("typewriter-cursor");
    elemento.appendChild(cursor);

    function escribir() {
        if (i < texto.length) {
            // Insertar el carácter antes del cursor
            elemento.insertBefore(
                document.createTextNode(texto.charAt(i)),
                cursor
            );
            i++;
            setTimeout(escribir, velocidad);
        } else {
            // Remover cursor después de un breve delay
            setTimeout(() => {
                if (cursor.parentNode) {
                    cursor.remove();
                }
                if (callback) callback();
            }, 800);
        }
    }

    escribir();
}

// ========================
// 3. PARTÍCULAS FLOTANTES
// ========================
function crearParticulas() {
    if (prefersReducedMotion) return;

    const NUM_PARTICULAS = 10;
    const particulas = [];

    for (let i = 0; i < NUM_PARTICULAS; i++) {
        const p = document.createElement("div");
        p.classList.add("particula");
        const size = 3 + Math.random() * 3;
        p.style.width = size + "px";
        p.style.height = size + "px";
        p.style.opacity = 0.15 + Math.random() * 0.2;

        const datos = {
            el: p,
            x: Math.random() * 100,
            y: Math.random() * 100,
            vx: (Math.random() - 0.5) * 0.15,
            vy: (Math.random() - 0.5) * 0.1
        };

        p.style.left = datos.x + "%";
        p.style.top = datos.y + "%";

        particulasContainer.appendChild(p);
        particulas.push(datos);
    }

    function animar() {
        particulas.forEach(datos => {
            datos.x += datos.vx;
            datos.y += datos.vy;

            // Rebote en bordes
            if (datos.x < 0 || datos.x > 100) datos.vx *= -1;
            if (datos.y < 0 || datos.y > 100) datos.vy *= -1;

            datos.x = Math.max(0, Math.min(100, datos.x));
            datos.y = Math.max(0, Math.min(100, datos.y));

            datos.el.style.left = datos.x + "%";
            datos.el.style.top = datos.y + "%";
        });

        requestAnimationFrame(animar);
    }

    animar();
}

// ========================
// 4. CONFETTI
// ========================
function lanzarConfetti(x, y, cantidad) {
    if (prefersReducedMotion) return;

    cantidad = cantidad || 35;
    const particulas = [];

    for (let i = 0; i < cantidad; i++) {
        const p = document.createElement("div");
        p.classList.add("confetti");
        p.style.background = COLORES_CONFETTI[Math.floor(Math.random() * COLORES_CONFETTI.length)];
        p.style.left = x + "px";
        p.style.top = y + "px";

        // Forma aleatoria: cuadrado o rectángulo
        const w = 6 + Math.random() * 6;
        const h = 4 + Math.random() * 4;
        p.style.width = w + "px";
        p.style.height = h + "px";

        document.body.appendChild(p);

        particulas.push({
            el: p,
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 12,
            vy: -4 - Math.random() * 8,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 15,
            gravity: 0.3 + Math.random() * 0.2,
            opacity: 1
        });
    }

    const inicio = performance.now();
    const duracion = 1200;

    function animar(tiempo) {
        const progreso = (tiempo - inicio) / duracion;

        if (progreso >= 1) {
            particulas.forEach(p => p.el.remove());
            return;
        }

        particulas.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.rotation += p.rotationSpeed;
            p.opacity = 1 - progreso;

            p.el.style.left = p.x + "px";
            p.el.style.top = p.y + "px";
            p.el.style.transform = "rotate(" + p.rotation + "deg)";
            p.el.style.opacity = p.opacity;
        });

        requestAnimationFrame(animar);
    }

    requestAnimationFrame(animar);
}

// ========================
// 5. SHAKE
// ========================
function efectoShake(elemento) {
    elemento.classList.add("shake");
    setTimeout(() => {
        elemento.classList.remove("shake");
    }, 500);
}

// ========================
// 6. ANIMACIÓN DE CONTADORES
// ========================
function animarContador(elemento, desde, hasta, prefijo, sufijo) {
    if (prefersReducedMotion || desde === hasta) {
        elemento.textContent = prefijo + hasta + (sufijo || "");
        return;
    }

    const duracion = 400;
    const inicio = performance.now();

    function animar(tiempo) {
        const progreso = Math.min((tiempo - inicio) / duracion, 1);
        // Easing: ease-out
        const eased = 1 - Math.pow(1 - progreso, 3);
        const valor = Math.round(desde + (hasta - desde) * eased);
        elemento.textContent = prefijo + valor + (sufijo || "");

        if (progreso < 1) {
            requestAnimationFrame(animar);
        }
    }

    requestAnimationFrame(animar);
}

// ========================
// FORMULARIO — AGREGAR TAREA
// ========================
formulario.addEventListener("submit", (e) => {
    e.preventDefault();

    const texto = inputTarea.value.trim();

    if (texto === "") {
        // Efecto shake en lugar de alert
        efectoShake(inputTarea);
        return;
    }

    const nuevaTarea = {
        id: Date.now(),
        texto,
        categoria: selectCategoria.value,
        prioridad: selectPrioridad.value,
        completada: false
    };

    tareas.push(nuevaTarea);
    guardarLocalStorage();
    formulario.reset();
    mostrarTareas(nuevaTarea.id);
});

// ========================
// MOSTRAR TAREAS
// ========================
function mostrarTareas(nuevaTareaId) {
    listaTareas.innerHTML = "";

    let tareasMostrar = [...tareas];

    // Filtro por categoría (URL)
    if (categoriaFiltrada) {
        tareasMostrar = tareasMostrar.filter(
            t => t.categoria === categoriaFiltrada
        );
    }

    // Filtro por estado
    if (filtroActivo === "pendientes") {
        tareasMostrar = tareasMostrar.filter(t => !t.completada);
    } else if (filtroActivo === "completadas") {
        tareasMostrar = tareasMostrar.filter(t => t.completada);
    }

    // Ordenar: pendientes primero, por prioridad
    tareasMostrar.sort((a, b) => {
        if (a.completada !== b.completada) {
            return a.completada ? 1 : -1;
        }
        const prioA = PRIORIDAD_ORDEN[a.prioridad] !== undefined ? PRIORIDAD_ORDEN[a.prioridad] : 2;
        const prioB = PRIORIDAD_ORDEN[b.prioridad] !== undefined ? PRIORIDAD_ORDEN[b.prioridad] : 2;
        return prioA - prioB;
    });

    if (tareasMostrar.length === 0) {
        // Si hay tareas pero todas completadas
        const todasCompletadas = tareas.length > 0 && tareas.every(t => t.completada);

        if (todasCompletadas && filtroActivo !== "completadas") {
            const msg = document.createElement("div");
            msg.classList.add("mensaje-motivacional");
            msg.textContent = "🏆 ¡Día productivo! Todas las tareas completadas.";
            listaTareas.appendChild(msg);
            setTimeout(() => msg.classList.add("visible"), 50);
        } else {
            const msg = document.createElement("div");
            msg.classList.add("mensaje-vacio");
            if (filtroActivo === "pendientes") {
                msg.textContent = "🎉 ¡No hay tareas pendientes!";
            } else if (filtroActivo === "completadas") {
                msg.textContent = "📋 Aún no has completado ninguna tarea.";
            } else {
                msg.textContent = "✏️ Agrega tu primera tarea del día.";
            }
            listaTareas.appendChild(msg);
            setTimeout(() => msg.classList.add("visible"), 50);
        }
    }

    tareasMostrar.forEach((tarea, index) => {
        const div = document.createElement("div");
        div.classList.add("tarea");
        div.classList.add("prioridad-" + (tarea.prioridad || "baja"));

        if (tarea.completada) {
            div.classList.add("completada");
        }

        const emoji = CATEGORIAS_EMOJI[tarea.categoria] || "📌";
        const prioridadTexto = tarea.prioridad
            ? tarea.prioridad.charAt(0).toUpperCase() + tarea.prioridad.slice(1)
            : "Baja";

        div.innerHTML =
            '<div class="tarea-info">' +
                '<div class="tarea-texto">' + escapeHTML(tarea.texto) + '</div>' +
                '<div class="tarea-meta">' +
                    '<span class="badge">' + emoji + ' ' + escapeHTML(tarea.categoria) + '</span>' +
                    '<span class="badge badge-prioridad-' + (tarea.prioridad || "baja") + '">' + prioridadTexto + '</span>' +
                '</div>' +
            '</div>' +
            '<div class="botones">' +
                '<button class="completar" title="' + (tarea.completada ? 'Desmarcar' : 'Completar') + '">' +
                    (tarea.completada ? '↩️' : '✓') +
                '</button>' +
                '<button class="eliminar" title="Eliminar">' +
                    '🗑' +
                '</button>' +
            '</div>';

        // Evento: Completar/Descompletar
        div.querySelector(".completar").addEventListener("click", (e) => {
            const estabaCompletada = tarea.completada;
            tarea.completada = !tarea.completada;
            guardarLocalStorage();

            // Confetti al completar
            if (!estabaCompletada && tarea.completada) {
                const rect = e.target.getBoundingClientRect();
                lanzarConfetti(rect.left + rect.width / 2, rect.top);
            }

            mostrarTareas();

            // Verificar si se completaron todas
            const todasListas = tareas.length > 0 && tareas.every(t => t.completada);
            if (todasListas && !estabaCompletada) {
                // Confetti especial desde la barra de progreso
                const barraRect = progresoFill.getBoundingClientRect();
                setTimeout(() => {
                    lanzarConfetti(barraRect.left + barraRect.width / 2, barraRect.top, 60);
                }, 300);
            }
        });

        // Evento: Eliminar con efecto de desintegración
        div.querySelector(".eliminar").addEventListener("click", () => {
            div.classList.add("eliminando");

            setTimeout(() => {
                tareas = tareas.filter(t => t.id !== tarea.id);
                guardarLocalStorage();
                mostrarTareas();
            }, 300);
        });

        listaTareas.appendChild(div);

        // Animación de entrada escalonada
        const delay = index * 60;
        setTimeout(() => {
            div.classList.add("visible");
        }, delay + 30);

        // Highlight + scroll para tarea nueva
        if (nuevaTareaId && tarea.id === nuevaTareaId) {
            div.classList.add("highlight");
            setTimeout(() => {
                div.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }, 100);
            setTimeout(() => {
                div.classList.remove("highlight");
            }, 800);
        }
    });

    actualizarContador();
}

// ========================
// ACTUALIZAR CONTADORES + PROGRESO
// ========================
function actualizarContador() {
    const pendientes = tareas.filter(t => !t.completada).length;
    const completadas = tareas.filter(t => t.completada).length;
    const total = tareas.length;
    const porcentaje = total > 0 ? Math.round((completadas / total) * 100) : 0;

    // Animar contadores
    const elPendientes = document.getElementById("pendientes");
    const elCompletadas = document.getElementById("completadas");

    animarContador(elPendientes, contadorPendientesAnterior, pendientes, "⏳ Pendientes: ", "");
    animarContador(elCompletadas, contadorCompletadasAnterior, completadas, "✅ Completadas: ", "");

    contadorPendientesAnterior = pendientes;
    contadorCompletadasAnterior = completadas;

    // Barra de progreso
    progresoFill.style.width = porcentaje + "%";

    // Pulso en la barra
    const barraProgreso = document.getElementById("barra-progreso");
    barraProgreso.classList.remove("pulso-barra");
    void barraProgreso.offsetWidth; // Forzar reflow
    barraProgreso.classList.add("pulso-barra");

    // Texto de progreso
    if (porcentaje === 100 && total > 0) {
        progresoTexto.textContent = "🎉 ¡Todo listo!";
    } else {
        progresoTexto.textContent = porcentaje + "% completado";
    }
}

// ========================
// FILTROS
// ========================
filtrosContainer.addEventListener("click", (e) => {
    if (!e.target.classList.contains("filtro")) return;

    // Actualizar filtro activo
    document.querySelectorAll(".filtro").forEach(btn => {
        btn.classList.remove("activo");
    });
    e.target.classList.add("activo");

    filtroActivo = e.target.getAttribute("data-filtro");
    mostrarTareas();
});

// ========================
// BORRAR TODO
// ========================
borrarTodo.addEventListener("click", () => {
    if (tareas.length === 0) return;

    if (confirm("¿Deseas borrar todas las tareas?")) {
        tareas = [];
        contadorPendientesAnterior = 0;
        contadorCompletadasAnterior = 0;
        guardarLocalStorage();
        mostrarTareas();
    }
});

// ========================
// LOCALSTORAGE
// ========================
function guardarLocalStorage() {
    localStorage.setItem("tareas", JSON.stringify(tareas));
}

// ========================
// UTILIDADES
// ========================
function escapeHTML(str) {
    const div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

// ========================
// INICIALIZACIÓN
// ========================
function inicializar() {
    // Mostrar fecha
    mostrarFecha();

    // Efecto typewriter en el título
    efectoTypewriter("📌 Planifica, Haz, Disfruta", tituloPrincipal, 60, () => {
        // Fade-in del subtítulo al terminar
        subtitulo.classList.add("visible");
        // Fade-in de la fecha
        fechaActual.classList.add("visible");
    });

    // Partículas flotantes
    crearParticulas();

    // Inicializar contadores anteriores
    contadorPendientesAnterior = tareas.filter(t => !t.completada).length;
    contadorCompletadasAnterior = tareas.filter(t => t.completada).length;

    // Mostrar tareas guardadas
    mostrarTareas();
}

inicializar();