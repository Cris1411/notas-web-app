// =================== FUNCIONES DE CATEGORÍAS ===================

// Variables globales para categorías
// tipoModalActual se maneja globalmente en app.js

// Función para actualizar el select de categorías con las categorías existentes
function actualizarSelectorCategorias(notas) {
    const conjuntoCategorias = new Set(['Sin categoría']);
    notas.forEach(nota => {
        if (nota.categoria) conjuntoCategorias.add(nota.categoria);
    });
    
    const selectorCategoria = document.getElementById('note-category');
    if (selectorCategoria) {
        selectorCategoria.innerHTML = '';
        Array.from(conjuntoCategorias).sort().forEach(categoria => {
            const opcion = document.createElement('option');
            opcion.value = categoria;
            opcion.textContent = categoria;
            selectorCategoria.appendChild(opcion);
        });
    }
}

// Función para manejar la selección de nueva categoría
function manejarSeleccionNuevaCategoria() {
    const selectorCategoria = document.getElementById('note-category');
    const entradaNuevaCategoria = document.getElementById('new-category-input');
    
    if (!selectorCategoria || !entradaNuevaCategoria) return;
    
    selectorCategoria.addEventListener('change', (e) => {
        if (e.target.value === 'new') {
            entradaNuevaCategoria.style.display = 'inline-block';
            entradaNuevaCategoria.focus();
        } else {
            entradaNuevaCategoria.style.display = 'none';
        }
    });
}

// Función para manejar la entrada de nueva categoría
function manejarEntradaNuevaCategoria() {
    const entradaNuevaCategoria = document.getElementById('new-category-input');
    const selectorCategoria = document.getElementById('note-category');
    
    if (!entradaNuevaCategoria || !selectorCategoria) return;
    
    entradaNuevaCategoria.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const entrada = e.target;
            const valor = entrada.value.trim();
            if (valor) {
                const opcion = document.createElement('option');
                opcion.value = valor;
                opcion.textContent = valor;
                selectorCategoria.insertBefore(opcion, selectorCategoria.lastElementChild);
                selectorCategoria.value = valor;
                entrada.value = '';
                entrada.style.display = 'none';
            }
        }
    });
}

// Función para abrir el modal de gestión de categorías
function abrirModalGestionCategorias() {
    const modal = document.getElementById('modal');
    const tituloModal = document.getElementById('modal-title');
    const areaTextoModal = document.getElementById('modal-textarea');
    
    if (!modal || !tituloModal || !areaTextoModal) return;
    
    // Establecer el tipo de modal global para que app.js lo reconozca
    if (window.tipoModalActual !== undefined) {
        window.tipoModalActual = 'categorias';
    }
    
    tituloModal.textContent = 'Gestionar categorías';
    const categorias = Array.from(document.getElementById('note-category').options)
        .map(opcion => opcion.value)
        .filter(valor => valor !== 'new' && valor !== 'Sin categoría');
    areaTextoModal.value = categorias.join('\n');
    modal.style.display = 'block';
    modal.classList.add('active');
}

// Función para guardar cambios en el modal de categorías
function guardarCambiosCategorias() {
    const modal = document.getElementById('modal');
    const areaTextoModal = document.getElementById('modal-textarea');
    const selectorCategoria = document.getElementById('note-category');
    
    if (!modal || !areaTextoModal || !selectorCategoria) return;
    
    const nuevosValores = areaTextoModal.value.split('\n').map(v => v.trim()).filter(v => v);
    selectorCategoria.innerHTML = `<option value="Sin categoría">Sin categoría</option><option value="new">+ Nueva categoría</option>`;
    nuevosValores.forEach(valor => {
        const opcion = document.createElement('option');
        opcion.value = valor;
        opcion.textContent = valor;
        selectorCategoria.insertBefore(opcion, selectorCategoria.lastElementChild);
    });
    modal.style.display = 'none';
    modal.classList.remove('active');
}

// Función para obtener la categoría actual de una nota
function obtenerCategoriaActual() {
    const selectorCategoria = document.getElementById('note-category');
    const entradaNuevaCategoria = document.getElementById('new-category-input');
    
    let categoria = selectorCategoria.value;
    
    if (categoria === 'new' && entradaNuevaCategoria.value.trim()) {
        categoria = entradaNuevaCategoria.value.trim();
        const opcion = document.createElement('option');
        opcion.value = categoria;
        opcion.textContent = categoria;
        selectorCategoria.insertBefore(opcion, selectorCategoria.lastElementChild);
        selectorCategoria.value = categoria;
    }
    
    return categoria || 'Sin categoría';
}

// Función para establecer la categoría de una nota
function establecerCategoriaNota(categoria) {
    const selectorCategoria = document.getElementById('note-category');
    if (selectorCategoria) {
        selectorCategoria.value = categoria || 'Sin categoría';
    }
}

// Función para inicializar todas las funcionalidades de categorías
function inicializarFuncionalidadesCategorias() {
    manejarSeleccionNuevaCategoria();
    manejarEntradaNuevaCategoria();
    
    // Event listener para el botón de gestionar categorías
    const botonGestionarCategorias = document.getElementById('manage-categories-btn');
    if (botonGestionarCategorias) {
        botonGestionarCategorias.addEventListener('click', abrirModalGestionCategorias);
    }
}

// Exportar funciones como módulo ES6
export {
    actualizarSelectorCategorias,
    manejarSeleccionNuevaCategoria,
    manejarEntradaNuevaCategoria,
    abrirModalGestionCategorias,
    guardarCambiosCategorias,
    obtenerCategoriaActual,
    establecerCategoriaNota,
    inicializarFuncionalidadesCategorias
};

// También mantener compatibilidad con window para transición
window.GestorCategorias = {
    actualizarSelectorCategorias,
    manejarSeleccionNuevaCategoria,
    manejarEntradaNuevaCategoria,
    abrirModalGestionCategorias,
    guardarCambiosCategorias,
    obtenerCategoriaActual,
    establecerCategoriaNota,
    inicializarFuncionalidadesCategorias
}; 