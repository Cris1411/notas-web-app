// =================== FUNCIONES DE INTERFAZ DE USUARIO ===================

// Variables globales para interfaz
// tipoModalActual se maneja globalmente en app.js

// Elementos del DOM para interfaz
const modal = document.getElementById('modal');
const tituloModal = document.getElementById('modal-title');
const areaTextoModal = document.getElementById('modal-textarea');
const botonGuardarModal = document.getElementById('modal-save');
const botonCerrar = document.querySelector('.close');

// =================== FUNCIONES DE MODAL ===================

// Función para mostrar el modal
function mostrarModal(titulo, contenido = '') {
    if (!modal || !tituloModal || !areaTextoModal) return;
    
    tituloModal.textContent = titulo;
    areaTextoModal.value = contenido;
    modal.style.display = 'block';
    modal.classList.add('active');
}

// Función para ocultar el modal
function ocultarModal() {
    if (!modal) return;
    
    modal.style.display = 'none';
    modal.classList.remove('active');
}

// Función para abrir el modal de gestión de carpetas
function abrirModalGestionCarpetas() {
    if (window.tipoModalActual !== undefined) {
        window.tipoModalActual = 'carpetas';
    }
    const carpetas = Array.from(document.getElementById('note-folder').options)
        .map(opcion => opcion.value)
        .filter(valor => valor !== 'new' && valor !== 'General');
    mostrarModal('Gestionar carpetas', carpetas.join('\n'));
}

// Función para guardar cambios del modal de carpetas
function guardarCambiosCarpetas() {
    if (!areaTextoModal || !modal) return;
    
    const nuevosValores = areaTextoModal.value.split('\n').map(v => v.trim()).filter(v => v);
    const selector = document.getElementById('note-folder');
    selector.innerHTML = `<option value="General">General</option><option value="new">+ Nueva carpeta</option>`;
    nuevosValores.forEach(valor => {
        const opcion = document.createElement('option');
        opcion.value = valor;
        opcion.textContent = valor;
        selector.insertBefore(opcion, selector.lastElementChild);
    });
    ocultarModal();
}

// =================== FUNCIONES DE EVENTOS ===================

// Función para inicializar todos los event listeners de interfaz
function inicializarEventListenersInterfaz() {
    // Event listeners del modal
    if (botonCerrar) {
        botonCerrar.addEventListener('click', ocultarModal);
    }
    
    if (window) {
        window.addEventListener('click', (evento) => {
            if (evento.target === modal) {
                ocultarModal();
            }
        });
    }
    
    if (botonGuardarModal) {
        botonGuardarModal.addEventListener('click', () => {
            if (window.tipoModalActual === 'categorias' && window.GestorCategorias) {
                window.GestorCategorias.guardarCambiosCategorias();
            } else if (window.tipoModalActual === 'carpetas') {
                guardarCambiosCarpetas();
            }
        });
    }
    
    // Event listener para el botón de gestionar carpetas
    const botonGestionarCarpetas = document.getElementById('manage-folders-btn');
    if (botonGestionarCarpetas) {
        botonGestionarCarpetas.addEventListener('click', abrirModalGestionCarpetas);
    }
}

// =================== FUNCIONES DE DRAG & DROP ===================

// Función para hacer una nota arrastrable
function hacerNotaArrastrable(elementoNota, idNota) {
    elementoNota.setAttribute('draggable', 'true');
    elementoNota.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', idNota);
        elementoNota.classList.add('dragging');
    });
    elementoNota.addEventListener('dragend', () => {
        elementoNota.classList.remove('dragging');
    });
}

// Función para hacer una carpeta receptora de drop
function hacerCarpetaReceptoraDrop(elementoCarpeta, nombreCarpeta, callbackDrop) {
    elementoCarpeta.addEventListener('dragover', (e) => {
        e.preventDefault();
        elementoCarpeta.classList.add('drag-over');
    });
    elementoCarpeta.addEventListener('dragleave', () => {
        elementoCarpeta.classList.remove('drag-over');
    });
    elementoCarpeta.addEventListener('drop', async (e) => {
        e.preventDefault();
        elementoCarpeta.classList.remove('drag-over');
        const idNota = e.dataTransfer.getData('text/plain');
        
        if (callbackDrop && typeof callbackDrop === 'function') {
            await callbackDrop(idNota, nombreCarpeta);
        }
    });
}

// =================== FUNCIONES DE NOTAS EN LA LISTA ===================

// Función para marcar una nota como activa en la lista
function establecerNotaActiva(idNota) {
    document.querySelectorAll('.note-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.id === idNota.toString()) {
            item.classList.add('active');
        }
    });
}

// Función para crear un elemento de nota en la lista
function crearElementoNota(nota, callbackClicNota) {
    const elementoNota = document.createElement('div');
    elementoNota.className = 'note-item';
    elementoNota.dataset.id = nota.id;

    const divTemporal = document.createElement('div');
    divTemporal.innerHTML = nota.contenido;
    const textoPlano = divTemporal.textContent || divTemporal.innerText || '';

    const fecha = new Date(nota.fechaActualizacion);
    const fechaFormateada = fecha.toLocaleDateString() + ' ' + fecha.toLocaleTimeString();

    elementoNota.innerHTML = `
        <h3>${nota.titulo || 'Sin título'}</h3>
        <p>${textoPlano.substring(0, 100)}${textoPlano.length > 100 ? '...' : ''}</p>
        <div class="note-meta">
            <span class="note-category">
                <i class="fas fa-tag"></i>
                ${nota.categoria || 'Sin categoría'}
            </span>
            <span class="note-date">
                <i class="far fa-clock"></i>
                ${fechaFormateada}
            </span>
        </div>
    `;

    if (callbackClicNota && typeof callbackClicNota === 'function') {
        elementoNota.addEventListener('click', () => callbackClicNota(nota.id));
    }

    return elementoNota;
}

// Función para crear un elemento de carpeta
function crearElementoCarpeta(nombreCarpeta, notas) {
    const elementoCarpeta = document.createElement('div');
    elementoCarpeta.className = 'folder-group';
    elementoCarpeta.innerHTML = `
        <div class="folder-header">
            <i class="fas fa-folder"></i>
            <span>${nombreCarpeta}</span>
        </div>
        <div class="folder-notes"></div>
    `;
    
    return elementoCarpeta;
}

// Función para mostrar estado vacío
function mostrarEstadoVacio(contenedor) {
    contenedor.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-sticky-note"></i>
            <p>No hay notas disponibles</p>
            <p>Crea una nueva nota haciendo clic en el botón "Nueva Nota"</p>
        </div>
    `;
}

// =================== FUNCIONES DE BARRA DE HERRAMIENTAS ===================

// Función para inicializar event listeners de la barra de herramientas
function inicializarEventListenersBarraHerramientas() {
    const botonesBarraHerramientas = document.querySelectorAll('.toolbar button[data-command]');
    const selectorEncabezado = document.getElementById('heading-select');
    const colorTexto = document.getElementById('text-color');
    
    botonesBarraHerramientas.forEach(boton => {
        boton.addEventListener('click', () => {
            const comando = boton.dataset.command;
            if (window.ejecutarComando && typeof window.ejecutarComando === 'function') {
                window.ejecutarComando(comando);
            }
        });
    });
    
    if (selectorEncabezado) {
        selectorEncabezado.addEventListener('change', () => {
            const valor = selectorEncabezado.value;
            if (window.ejecutarComando && typeof window.ejecutarComando === 'function') {
                window.ejecutarComando('formatBlock', valor || '<p>');
            }
        });
    }
    
    if (colorTexto) {
        colorTexto.addEventListener('input', () => {
            if (window.ejecutarComando && typeof window.ejecutarComando === 'function') {
                window.ejecutarComando('foreColor', colorTexto.value);
            }
        });
    }
}

// =================== FUNCIONES DE BÚSQUEDA ===================

// Función para inicializar la búsqueda
function inicializarBusqueda() {
    const entradaBusqueda = document.getElementById('search-notes');
    if (entradaBusqueda && window.mostrarNotas && typeof window.mostrarNotas === 'function') {
        entradaBusqueda.addEventListener('input', () => {
            window.mostrarNotas(entradaBusqueda.value.trim());
        });
    }
}

// =================== FUNCIONES DE BOTONES PRINCIPALES ===================

// Función para inicializar botones principales
function inicializarBotonesPrincipales() {
    const botonGuardar = document.getElementById('save-note');
    const botonEliminar = document.getElementById('delete-note');
    const botonNuevaNota = document.getElementById('new-note-btn');
    
    if (botonGuardar && window.guardarNota && typeof window.guardarNota === 'function') {
        botonGuardar.addEventListener('click', window.guardarNota);
    }
    
    if (botonEliminar && window.eliminarNota && typeof window.eliminarNota === 'function') {
        botonEliminar.addEventListener('click', window.eliminarNota);
    }
    
    if (botonNuevaNota && window.nuevaNota && typeof window.nuevaNota === 'function') {
        botonNuevaNota.addEventListener('click', window.nuevaNota);
    }
}

// =================== FUNCIÓN DE INICIALIZACIÓN PRINCIPAL ===================

// Función para inicializar toda la interfaz
function inicializarInterfaz() {
    inicializarEventListenersInterfaz();
    inicializarEventListenersBarraHerramientas();
    inicializarBusqueda();
    inicializarBotonesPrincipales();
}

// =================== FUNCIONES DE BLOQUES DE CÓDIGO ===================

// Función para crear un bloque de código
function crearBloqueCodigo(seleccion, rango) {
    // Prevenir anidación: si ya está dentro de un bloque de código, no crear otro
    let nodo = rango.startContainer;
    while (nodo) {
        if (nodo.classList && nodo.classList.contains('code-area')) {
            return; // Ya está dentro de un bloque de código
        }
        nodo = nodo.parentNode;
    }

    // Crear el contenedor del bloque de código
    const contenedorCodigo = document.createElement('div');
    contenedorCodigo.className = 'code-block';
    contenedorCodigo.setAttribute('contenteditable', 'false');

    // Crear la barra de herramientas del bloque de código
    const barraHerramientas = document.createElement('div');
    barraHerramientas.className = 'code-toolbar';

    // Selector de lenguaje
    const selectorLenguaje = document.createElement('select');
    selectorLenguaje.className = 'code-lang-select';
    const lenguajes = [
        { value: '', label: 'Seleccionar lenguaje' },
        { value: 'javascript', label: 'JavaScript' },
        { value: 'html', label: 'HTML' },
        { value: 'css', label: 'CSS' },
        { value: 'python', label: 'Python' },
        { value: 'java', label: 'Java' },
        { value: 'csharp', label: 'C#' },
        { value: 'php', label: 'PHP' },
        { value: 'ruby', label: 'Ruby' },
        { value: 'sql', label: 'SQL' }
    ];
    lenguajes.forEach(lenguaje => {
        const opcion = document.createElement('option');
        opcion.value = lenguaje.value;
        opcion.textContent = lenguaje.label;
        selectorLenguaje.appendChild(opcion);
    });

    // Botones de la barra de herramientas
    const botonExpandir = document.createElement('button');
    botonExpandir.className = 'code-expand-btn';
    botonExpandir.innerHTML = '<i class="fas fa-expand-alt"></i>';
    botonExpandir.title = 'Expandir/Colapsar';

    const botonCopiar = document.createElement('button');
    botonCopiar.className = 'code-copy-btn';
    botonCopiar.innerHTML = '<i class="fas fa-copy"></i>';
    botonCopiar.title = 'Copiar código';

    const botonEliminar = document.createElement('button');
    botonEliminar.className = 'code-delete-btn';
    botonEliminar.innerHTML = '<i class="fas fa-trash"></i>';
    botonEliminar.title = 'Eliminar bloque de código';

    barraHerramientas.appendChild(selectorLenguaje);
    barraHerramientas.appendChild(botonExpandir);
    barraHerramientas.appendChild(botonCopiar);
    barraHerramientas.appendChild(botonEliminar);

    // Crear el área editable del código
    const areaCodigo = document.createElement('div');
    areaCodigo.className = 'code-area';
    areaCodigo.setAttribute('contenteditable', 'true');
    areaCodigo.setAttribute('spellcheck', 'false');
    areaCodigo.style.minHeight = '1.4em';

    // Si hay texto seleccionado, lo movemos dentro del área de código
    if (!seleccion.isCollapsed) {
        const contenidoSeleccionado = rango.extractContents();
        areaCodigo.appendChild(contenidoSeleccionado);
    }

    contenedorCodigo.appendChild(barraHerramientas);
    contenedorCodigo.appendChild(areaCodigo);
    rango.insertNode(contenedorCodigo);

    // Event listeners para el bloque de código
    configurarEventListenersBloqueCodigo(contenedorCodigo, areaCodigo, selectorLenguaje, botonExpandir, botonCopiar, botonEliminar);

    return contenedorCodigo;
}

// Función para configurar event listeners del bloque de código
function configurarEventListenersBloqueCodigo(contenedorCodigo, areaCodigo, selectorLenguaje, botonExpandir, botonCopiar, botonEliminar) {
    botonExpandir.addEventListener('click', () => {
        contenedorCodigo.classList.toggle('expanded');
        botonExpandir.innerHTML = contenedorCodigo.classList.contains('expanded') 
            ? '<i class="fas fa-compress-alt"></i>' 
            : '<i class="fas fa-expand-alt"></i>';
    });

    botonCopiar.addEventListener('click', () => {
        const textoCodigo = areaCodigo.textContent;
        navigator.clipboard.writeText(textoCodigo).then(() => {
            botonCopiar.innerHTML = '<i class="fas fa-check"></i>';
            setTimeout(() => {
                botonCopiar.innerHTML = '<i class="fas fa-copy"></i>';
            }, 2000);
        });
    });

    selectorLenguaje.addEventListener('change', () => {
        areaCodigo.className = `code-area ${selectorLenguaje.value}`;
    });

    // Tabulación y Enter
    areaCodigo.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            e.stopPropagation();
            const seleccion = window.getSelection();
            const rango = seleccion.getRangeAt(0);
            const tabulacion = document.createTextNode('    ');
            rango.insertNode(tabulacion);
            rango.setStartAfter(tabulacion);
            rango.setEndAfter(tabulacion);
            seleccion.removeAllRanges();
            seleccion.addRange(rango);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            const seleccion = window.getSelection();
            const rango = seleccion.getRangeAt(0);
            // Obtener la indentación actual
            let lineaActual = '';
            if (rango.startContainer.nodeType === 3) {
                const texto = rango.startContainer.textContent;
                lineaActual = texto.slice(0, rango.startOffset);
            }
            const coincidenciaIndentacion = lineaActual.match(/^\s*/);
            const indentacionActual = coincidenciaIndentacion ? coincidenciaIndentacion[0] : '';
            const nuevaLinea = document.createTextNode('\n' + indentacionActual);
            rango.insertNode(nuevaLinea);
            rango.setStartAfter(nuevaLinea);
            rango.setEndAfter(nuevaLinea);
            seleccion.removeAllRanges();
            seleccion.addRange(rango);
        }
    });

    // Foco y cursor al final del área de código
    setTimeout(() => {
        areaCodigo.focus();
        const seleccion = window.getSelection();
        seleccion.removeAllRanges();
        const rango = document.createRange();
        rango.selectNodeContents(areaCodigo);
        rango.collapse(false);
        seleccion.addRange(rango);
    }, 0);

    // Evento para eliminar el bloque de código
    botonEliminar.addEventListener('click', () => {
        contenedorCodigo.remove();
    });
}

// Exportar funciones como módulo ES6
export {
    mostrarModal,
    ocultarModal,
    abrirModalGestionCarpetas,
    guardarCambiosCarpetas,
    hacerNotaArrastrable,
    hacerCarpetaReceptoraDrop,
    establecerNotaActiva,
    crearElementoNota,
    crearElementoCarpeta,
    mostrarEstadoVacio,
    crearBloqueCodigo,
    inicializarInterfaz
};

// También mantener compatibilidad con window para transición
window.GestorInterfaz = {
    mostrarModal,
    ocultarModal,
    abrirModalGestionCarpetas,
    guardarCambiosCarpetas,
    hacerNotaArrastrable,
    hacerCarpetaReceptoraDrop,
    establecerNotaActiva,
    crearElementoNota,
    crearElementoCarpeta,
    mostrarEstadoVacio,
    crearBloqueCodigo,
    inicializarInterfaz
}; 