//Estas son las variables globales y selectores
const form =  document.querySelector('#form-tarea');
const lista = document.querySelector('#lista-tareas');
const input = document.querySelector('#nueva-tarea');

//Funciones para crear elementos

function crearElementoTarea(texto){
    const div = document.createElement('div');
    div.className = 'tarea';
    div.innerHTML = `
        <span>${texto}</span>
        <div class="botones-tarea">
            <button class="completar">✓ Completar</button>
            <button class="eliminar">✕ Eliminar</button>
        </div>
    `;
    return div;
}

//Funcion para agregar una nueva tarea a la lista
function agregarTarea(texto){
    if(!texto.trim()){
        mostrarMensaje('Escribe una tarea válida', 'error!');
        return;
    }

    const nuevaTarea = crearElementoTarea(texto);
    lista.appendChild(nuevaTarea);
    input.value = '';
    input.focus();

    actualizarEstadisticas();
    mostrarMensaje('Tarea agregada correctamente');
}

//Funcion para manipular el DOM
function toggleCompletada(elementoTarea){
    elementoTarea.classList.toggle('completada');
    animarElemento(elementoTarea);

    const texto = elementoTarea.querySelector('span').textContent;
    const estado = elementoTarea.classList.contains('completada') ? 'completada' : 'pendiente';

    mostrarMensaje(`📝 Tarea "${texto}" marcada como ${estado}`);  
}

//Funcion para aplicar una animación al elemento
function animarElemento(elemento){
    elemento.style.transform = 'scale(0.95)';
    setTimeout(()=>{
        elemento.style.transform = 'scale(1)';
    },150);
}

//Funcion para eliminar una tarea del DOM
function eliminarTarea(elementoTarea){
    const texto = elementoTarea.querySelector('span').textContent;
    elementoTarea.style.opacity = '0';
    elementoTarea.style.transform = 'translateX(-100px)';

    setTimeout(()=>{
        elementoTarea.remove();
        actualizarEstadisticas();
        mostrarMensaje(`Tarea "${texto}" eliminada`);
    }, 300);
}

//Funcion para guardar Tareas
function guardarTareas(){
    const tareas = Array.from(lista.children).map(tareaElement => ({
        texto:  tareaElement.querySelector('span').textContent,
        completada: tareaElement.classList.contains('completada')
    }));

    localStorage.setItem('tareas', JSON.stringIfy(tareas));
}

//Función para cargar las tareas guardadas
function cargarTareasGuardadas(){
    const tareasGuardadas = localStorage.getItem('tareas');

    if(tareasGuardadas){
        try{
            const tareas = JSON.parse(tareasGuardadas);

            tareas.forEach(tarea=>{
                const elementoTarea = crearElementoTarea(tarea.texto);

                if(tarea.completada){
                    elementoTarea.classList.add('completada');
                }
                lista.appendChild(elementoTarea);
            });
            actualizarEstadisticas();
            mostrarMensaje('Tareas cargadas correctamente');
        }catch (error){
            console.error('Error cargando tareas: ', error);
            mostrarMensaje('Error al cargar tareas guardadas', 'error');
        }
    }
}

function actualizarEstadisticas(){
    const total = lista.children.lengthM
    const completadas = document.querySelector('.tarea.completada').length;
    const pendientes = total - completadas;

    const estadisticasElement = document.querySelector('#estadisticas');

    if(total === 0){
        estadisticasElement.innerHTML = `
            <div class= "estadisticas-vacio">
                No hay tareas. ¡Agrega una para empezar!
            </div>
        `;
    }else{
        estadisticasElement.innerHTML = `
            <div class="estadisticas">
                <h3>📊 Resumen</h3>
                <div class="stats-grid">
                    <div class="stat total">Total: ${total}</div>
                    <div class="stat completadas"> Completadas: ${completadas}</div>
                    <div class="stat pendientes"> Pendientes: ${pendientes}</div>
                    <div class="stat progreso"> Progreso: ${Math.round((completadas/total)*100)}%</div>
                </div>
            </div>
        
        `;
    }

    guardarTareas();
}

//Funcion para mostrar los mensajes temporales
function mostrarMensaje(mensaje, tipo = 'info'){
    const mensajeAnterior = document.querySelector('.mensaje-temporal');
    if(mensajeAnterior){
        mensajeAnterior.remove();
    }

    const mensajeElement = document.createElement('div');
    mensajeElement.className = `mensaje-temporal mensaje-${tipo}`;
    mensajeElement.textContent = mensaje;


    mensajeElement.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${tipo === 'error' ? '#e74c3c' : tipo === 'success' ? '#27ae60' : '#3498db'};
        color: white;
        border-radius: 8px;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    document.body.appendChild(mensajeElement);

    //auto eliminar después de 3 segundos
    setTimeout(()=>{
        if(mensajeElement.parentNode){
            mensajeElement.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(()=>mensajeElement.remove(), 300);
        }
    }, 3000);
}

//Utilización de eventos
function configurarEventListeners(){
    form.addEventListener('submit', (e)=>{
        e.preventDefault();
        agregarTarea(input.value);
    });

    lista.addEventListener('click', (e)=>{
        const elementoClickeado = e.target;
        const tarea = elementoClickeado.closest('.tarea');

        if(!tarea) return;

        if(elementoClickeado.classList.contains('eliminar')){
            eliminarTarea(tarea);
        }else if(elementoClickeado.classList.contains('completar')){
            toggleCompletada(tarea);
        }
    });


    document.addEventListener('keydown', (e)=>{
        if(e.ctrlKey && e.key === 'Delete'){
            if(lista.children.length > 0 && confirm('¿Eliminar todas las tareas?')){
                lista.innerHTML = '';
                actualizarEstadisticas();
                mostrarMensaje('Todas las tareas eliminadas');
            }
        }
    });
}

//Inicializar la aplicación

function inicializarAplicacion() {
    console.log('Inicializando aplicación de tareas...');
    
    configurarEventListeners();
    cargarTareasGuardadas();
    
    input.focus();
    
    mostrarMensaje('Aplicación lista para usar');
}

// Iniciar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', inicializarAplicacion);



