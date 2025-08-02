// =================== FUNCIONES DE CARPETAS ===================

// Variables globales para carpetas
let carpetaActual = 'General';

// =================== FUNCIONES DE GESTIÓN DE CARPETAS ===================

// Función para actualizar el select de carpetas con las carpetas existentes
function actualizarSelectorCarpetas(notas) {
    const conjuntoCarpetas = new Set(['General']);
    notas.forEach(nota => {
        if (nota.carpeta) conjuntoCarpetas.add(nota.carpeta);
    });
    
    const selectorCarpeta = document.getElementById('note-folder');
    if (selectorCarpeta) {
        selectorCarpeta.innerHTML = '';
        Array.from(conjuntoCarpetas).sort().forEach(carpeta => {
            const opcion = document.createElement('option');
            opcion.value = carpeta;
            opcion.textContent = carpeta;
            selectorCarpeta.appendChild(opcion);
        });
        
        // Agregar la opción de nueva carpeta al final
        const opcionNueva = document.createElement('option');
        opcionNueva.value = 'new';
        opcionNueva.textContent = '+ Nueva carpeta';
        selectorCarpeta.appendChild(opcionNueva);
    }
}

// Función para manejar la selección de nueva carpeta
function manejarSeleccionNuevaCarpeta() {
    const selectorCarpeta = document.getElementById('note-folder');
    const entradaNuevaCarpeta = document.getElementById('new-folder-input');
    
    if (!selectorCarpeta || !entradaNuevaCarpeta) return;
    
    selectorCarpeta.addEventListener('change', (e) => {
        if (e.target.value === 'new') {
            entradaNuevaCarpeta.style.display = 'inline-block';
            entradaNuevaCarpeta.focus();
        } else {
            entradaNuevaCarpeta.style.display = 'none';
        }
    });
}

// Función para manejar la entrada de nueva carpeta
function manejarEntradaNuevaCarpeta() {
    const entradaNuevaCarpeta = document.getElementById('new-folder-input');
    const selectorCarpeta = document.getElementById('note-folder');
    
    if (!entradaNuevaCarpeta || !selectorCarpeta) return;
    
    entradaNuevaCarpeta.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const entrada = e.target;
            const valor = entrada.value.trim();
            if (valor) {
                const opcion = document.createElement('option');
                opcion.value = valor;
                opcion.textContent = valor;
                selectorCarpeta.insertBefore(opcion, selectorCarpeta.lastElementChild);
                selectorCarpeta.value = valor;
                entrada.value = '';
                entrada.style.display = 'none';
            }
        }
    });
}

// Función para obtener la carpeta actual de una nota
function obtenerCarpetaActual() {
    const selectorCarpeta = document.getElementById('note-folder');
    const entradaNuevaCarpeta = document.getElementById('new-folder-input');
    
    let carpeta = selectorCarpeta.value;
    
    if (carpeta === 'new' && entradaNuevaCarpeta.value.trim()) {
        carpeta = entradaNuevaCarpeta.value.trim();
        const opcion = document.createElement('option');
        opcion.value = carpeta;
        opcion.textContent = carpeta;
        selectorCarpeta.insertBefore(opcion, selectorCarpeta.lastElementChild);
        selectorCarpeta.value = carpeta;
    }
    
    return carpeta || 'General';
}

// Función para establecer la carpeta de una nota
function establecerCarpetaNota(carpeta) {
    const selectorCarpeta = document.getElementById('note-folder');
    if (selectorCarpeta) {
        selectorCarpeta.value = carpeta || 'General';
    }
}

// =================== FUNCIONES DE AGRUPACIÓN DE NOTAS ===================

// Función para agrupar notas por carpeta
function agruparNotasPorCarpeta(notas) {
    const notasPorCarpeta = {};
    notas.forEach(nota => {
        const carpeta = nota.carpeta || 'General';
        if (!notasPorCarpeta[carpeta]) {
            notasPorCarpeta[carpeta] = [];
        }
        notasPorCarpeta[carpeta].push(nota);
    });
    return notasPorCarpeta;
}

// Función para obtener todas las carpetas únicas de las notas
function obtenerCarpetasUnicas(notas) {
    const conjuntoCarpetas = new Set(['General']);
    notas.forEach(nota => {
        if (nota.carpeta) conjuntoCarpetas.add(nota.carpeta);
    });
    return Array.from(conjuntoCarpetas).sort();
}

// =================== FUNCIONES DE VALIDACIÓN ===================

// Función para validar el nombre de una carpeta
function validarNombreCarpeta(nombreCarpeta) {
    if (!nombreCarpeta || nombreCarpeta.trim() === '') {
        return { valido: false, mensaje: 'El nombre de la carpeta no puede estar vacío' };
    }
    
    if (nombreCarpeta.length > 50) {
        return { valido: false, mensaje: 'El nombre de la carpeta no puede tener más de 50 caracteres' };
    }
    
    // Verificar caracteres especiales no permitidos
    const caracteresInvalidos = /[<>:"/\\|?*]/;
    if (caracteresInvalidos.test(nombreCarpeta)) {
        return { valido: false, mensaje: 'El nombre de la carpeta no puede contener caracteres especiales: < > : " / \\ | ? *' };
    }
    
    return { valido: true, mensaje: 'Nombre de carpeta válido' };
}

// Función para verificar si una carpeta existe
function carpetaExiste(nombreCarpeta, notas) {
    return notas.some(nota => nota.carpeta === nombreCarpeta);
}

// =================== FUNCIONES DE OPERACIONES DE CARPETAS ===================

// Función para crear una nueva carpeta
function crearCarpeta(nombreCarpeta, notas) {
    const validacion = validarNombreCarpeta(nombreCarpeta);
    if (!validacion.valido) {
        throw new Error(validacion.mensaje);
    }
    
    if (carpetaExiste(nombreCarpeta, notas)) {
        throw new Error('La carpeta ya existe');
    }
    
    // Agregar la nueva carpeta al select
    const selectorCarpeta = document.getElementById('note-folder');
    if (selectorCarpeta) {
        const opcion = document.createElement('option');
        opcion.value = nombreCarpeta;
        opcion.textContent = nombreCarpeta;
        selectorCarpeta.insertBefore(opcion, selectorCarpeta.lastElementChild);
    }
    
    return nombreCarpeta;
}

// Función para renombrar una carpeta
async function renombrarCarpeta(nombreAntiguo, nombreNuevo, notas, callbackActualizarNota) {
    const validacion = validarNombreCarpeta(nombreNuevo);
    if (!validacion.valido) {
        throw new Error(validacion.mensaje);
    }
    
    if (carpetaExiste(nombreNuevo, notas)) {
        throw new Error('Ya existe una carpeta con ese nombre');
    }
    
    // Actualizar todas las notas que usan la carpeta antigua
    const notasAActualizar = notas.filter(nota => nota.carpeta === nombreAntiguo);
    
    for (const nota of notasAActualizar) {
        nota.carpeta = nombreNuevo;
        if (callbackActualizarNota && typeof callbackActualizarNota === 'function') {
            await callbackActualizarNota(nota);
        }
    }
    
    // Actualizar el select de carpetas
    actualizarSelectorCarpetas(notas);
    
    return nombreNuevo;
}

// Función para eliminar una carpeta
async function eliminarCarpeta(nombreCarpeta, notas, callbackActualizarNota) {
    if (nombreCarpeta === 'General') {
        throw new Error('No se puede eliminar la carpeta General');
    }
    
    // Mover todas las notas de la carpeta a General
    const notasAActualizar = notas.filter(nota => nota.carpeta === nombreCarpeta);
    
    for (const nota of notasAActualizar) {
        nota.carpeta = 'General';
        if (callbackActualizarNota && typeof callbackActualizarNota === 'function') {
            await callbackActualizarNota(nota);
        }
    }
    
    // Actualizar el select de carpetas
    actualizarSelectorCarpetas(notas);
    
    return true;
}

// =================== FUNCIONES DE ESTADÍSTICAS ===================

// Función para obtener estadísticas de carpetas
function obtenerEstadisticasCarpetas(notas) {
    const estadisticas = {};
    const notasPorCarpeta = agruparNotasPorCarpeta(notas);
    
    Object.keys(notasPorCarpeta).forEach(carpeta => {
        estadisticas[carpeta] = {
            cantidad: notasPorCarpeta[carpeta].length,
            tamanoTotal: notasPorCarpeta[carpeta].reduce((total, nota) => {
                return total + (nota.contenido ? nota.contenido.length : 0);
            }, 0),
            ultimaModificacion: Math.max(...notasPorCarpeta[carpeta].map(nota => nota.fechaActualizacion || 0))
        };
    });
    
    return estadisticas;
}

// Función para obtener la carpeta más usada
function obtenerCarpetaMasUsada(notas) {
    const estadisticas = obtenerEstadisticasCarpetas(notas);
    let masUsada = 'General';
    let cantidadMaxima = 0;
    
    Object.keys(estadisticas).forEach(carpeta => {
        if (estadisticas[carpeta].cantidad > cantidadMaxima) {
            cantidadMaxima = estadisticas[carpeta].cantidad;
            masUsada = carpeta;
        }
    });
    
    return masUsada;
}

// =================== FUNCIONES DE BÚSQUEDA Y FILTRADO ===================

// Función para filtrar notas por carpeta
function filtrarNotasPorCarpeta(notas, nombreCarpeta) {
    if (nombreCarpeta === 'all' || nombreCarpeta === '') {
        return notas;
    }
    return notas.filter(nota => nota.carpeta === nombreCarpeta);
}

// Función para buscar carpetas por nombre
function buscarCarpetas(nombreCarpeta, notas) {
    const carpetasUnicas = obtenerCarpetasUnicas(notas);
    const terminoBusqueda = nombreCarpeta.toLowerCase();
    
    return carpetasUnicas.filter(carpeta => 
        carpeta.toLowerCase().includes(terminoBusqueda)
    );
}

// =================== FUNCIONES DE INICIALIZACIÓN ===================

// Función para inicializar todas las funcionalidades de carpetas
function inicializarFuncionalidadesCarpetas() {
    manejarSeleccionNuevaCarpeta();
    manejarEntradaNuevaCarpeta();
}

// =================== FUNCIONES DE UTILIDAD ===================

// Función para obtener el nombre de carpeta por defecto
function obtenerCarpetaPorDefecto() {
    return 'General';
}

// Función para formatear el nombre de carpeta para mostrar
function formatearNombreCarpeta(nombreCarpeta) {
    if (!nombreCarpeta || nombreCarpeta === 'General') {
        return 'General';
    }
    return nombreCarpeta.charAt(0).toUpperCase() + nombreCarpeta.slice(1);
}

// Función para obtener el ícono de carpeta
function obtenerIconoCarpeta(nombreCarpeta) {
    if (nombreCarpeta === 'General') {
        return 'fas fa-folder';
    }
    return 'fas fa-folder-open';
}

// Exportar funciones como módulo ES6
export {
    actualizarSelectorCarpetas,
    manejarSeleccionNuevaCarpeta,
    manejarEntradaNuevaCarpeta,
    obtenerCarpetaActual,
    establecerCarpetaNota,
    agruparNotasPorCarpeta,
    obtenerCarpetasUnicas,
    validarNombreCarpeta,
    carpetaExiste,
    crearCarpeta,
    renombrarCarpeta,
    eliminarCarpeta,
    obtenerEstadisticasCarpetas,
    obtenerCarpetaMasUsada,
    filtrarNotasPorCarpeta,
    buscarCarpetas,
    inicializarFuncionalidadesCarpetas,
    obtenerCarpetaPorDefecto,
    formatearNombreCarpeta,
    obtenerIconoCarpeta
};

// También mantener compatibilidad con window para transición
window.GestorCarpetas = {
    actualizarSelectorCarpetas,
    manejarSeleccionNuevaCarpeta,
    manejarEntradaNuevaCarpeta,
    obtenerCarpetaActual,
    establecerCarpetaNota,
    agruparNotasPorCarpeta,
    obtenerCarpetasUnicas,
    validarNombreCarpeta,
    carpetaExiste,
    crearCarpeta,
    renombrarCarpeta,
    eliminarCarpeta,
    obtenerEstadisticasCarpetas,
    obtenerCarpetaMasUsada,
    filtrarNotasPorCarpeta,
    buscarCarpetas,
    inicializarFuncionalidadesCarpetas,
    obtenerCarpetaPorDefecto,
    formatearNombreCarpeta,
    obtenerIconoCarpeta
}; 