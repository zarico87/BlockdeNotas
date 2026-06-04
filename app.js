const formulario = document.getElementById("formulario");
const inputTarea = document.getElementById("tarea");
const categoria = document.getElementById("categoria");
const listaTareas = document.getElementById("lista-tareas");
const borrarTodo = document.getElementById("borrar-todo");

let tareas = JSON.parse(localStorage.getItem("tareas")) || [];

// Obtener categoría desde URL
const params = new URLSearchParams(window.location.search);
const categoriaFiltrada = params.get("categoria");

formulario.addEventListener("submit", (e) => {
    e.preventDefault();

    const texto = inputTarea.value.trim();

    if(texto === ""){
        alert("Debes escribir una tarea");
        return;
    }

    const nuevaTarea = {
        id: Date.now(),
        texto,
        categoria: categoria.value,
        completada:false
    };

    tareas.push(nuevaTarea);

    guardarLocalStorage();

    formulario.reset();

    mostrarTareas();
});

function mostrarTareas(){

    listaTareas.innerHTML = "";

    let tareasMostrar = tareas;

    if(categoriaFiltrada){
        tareasMostrar = tareas.filter(
            tarea => tarea.categoria === categoriaFiltrada
        );
    }

    tareasMostrar.forEach(tarea => {

        const div = document.createElement("div");
        div.classList.add("tarea");

        if(tarea.completada){
            div.classList.add("completada");
        }

        div.innerHTML = `
            <div>
                <strong>${tarea.texto}</strong><br>
                <small>${tarea.categoria}</small>
            </div>

            <div class="botones">
                <button class="completar">
                    ✓
                </button>

                <button class="eliminar">
                    🗑
                </button>
            </div>
        `;

        div.querySelector(".completar")
        .addEventListener("click", () => {

            tarea.completada = !tarea.completada;

            guardarLocalStorage();

            mostrarTareas();
        });

        div.querySelector(".eliminar")
        .addEventListener("click", () => {

            tareas = tareas.filter(t => t.id !== tarea.id);

            guardarLocalStorage();

            mostrarTareas();
        });

        listaTareas.appendChild(div);

    });

    actualizarContador();
}

function actualizarContador(){

    const pendientes = tareas.filter(
        tarea => !tarea.completada
    ).length;

    const completadas = tareas.filter(
        tarea => tarea.completada
    ).length;

    document.getElementById("pendientes").textContent =
        `Pendientes: ${pendientes}`;

    document.getElementById("completadas").textContent =
        `Completadas: ${completadas}`;
}

function guardarLocalStorage(){
    localStorage.setItem(
        "tareas",
        JSON.stringify(tareas)
    );
}

borrarTodo.addEventListener("click", () => {

    if(confirm("¿Deseas borrar todas las tareas?")){

        tareas = [];

        guardarLocalStorage();

        mostrarTareas();
    }
});

mostrarTareas();