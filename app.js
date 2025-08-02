// Importar módulos
import {
    actualizarSelectorCategorias,
    obtenerCategoriaActual,
    establecerCategoriaNota,
    inicializarFuncionalidadesCategorias
} from './js/categorias.js';

import {
    actualizarSelectorCarpetas,
    obtenerCarpetaActual,
    establecerCarpetaNota,
    agruparNotasPorCarpeta,
    inicializarFuncionalidadesCarpetas
} from './js/carpetas.js';

import {
    hacerNotaArrastrable,
    hacerCarpetaReceptoraDrop,
    establecerNotaActiva,
    crearElementoNota,
    crearElementoCarpeta,
    mostrarEstadoVacio,
    crearBloqueCodigo,
    inicializarInterfaz
} from './js/interfaz.js';

document.addEventListener('DOMContentLoaded', () => {
    // Variables globales
    let baseDatos;
    let idNotaActual = null;
    
    // Elementos del DOM
    const listaNotas = document.getElementById('notes-list');
    const tituloNota = document.getElementById('note-title');
    const contenidoNota = document.getElementById('note-content');
    const botonGuardar = document.getElementById('save-note');
    const botonEliminar = document.getElementById('delete-note');
    const botonNuevaNota = document.getElementById('new-note-btn');
    const entradaBusqueda = document.getElementById('search-notes');
    const botonesBarraHerramientas = document.querySelectorAll('.toolbar button');
    const selectorEncabezado = document.getElementById('heading-select');
    const colorTexto = document.getElementById('text-color');
    
    // Variables globales para interfaz (manejadas por GestorInterfaz)
    let tipoModalActual = null;
    // Hacer accesible globalmente para los gestores
    window.tipoModalActual = tipoModalActual;

    // Inicializar la base de datos
    function inicializarBaseDatos() {
        return new Promise((resolve, reject) => {
            // Cambiar la versión a 2 (o la versión actual de la base de datos)
            const solicitud = indexedDB.open('BaseDatosNotasApp', 2);

            solicitud.onerror = (evento) => {
                console.error('Error al abrir la base de datos:', evento.target.error);
                reject('Error al abrir la base de datos');
            };

            solicitud.onsuccess = (evento) => {
                baseDatos = evento.target.result;
                console.log('Base de datos abierta con éxito');
                resolve(baseDatos);
            };

            solicitud.onupgradeneeded = (evento) => {
                try {
                    const baseDatos = evento.target.result;

                    // Manejar actualizaciones de la base de datos
                    if (!baseDatos.objectStoreNames.contains('notas')) {
                        const almacenObjetos = baseDatos.createObjectStore('notas', { keyPath: 'id', autoIncrement: true });
                        almacenObjetos.createIndex('titulo', 'titulo', { unique: false });
                        almacenObjetos.createIndex('contenido', 'contenido', { unique: false });
                        almacenObjetos.createIndex('fechaActualizacion', 'fechaActualizacion', { unique: false });
                        almacenObjetos.createIndex('carpeta', 'carpeta', { unique: false });
                        almacenObjetos.createIndex('categoria', 'categoria', { unique: false });
                        console.log('Estructura de la base de datos creada');
                    } else {
                        console.log('El almacén de objetos "notas" ya existe');
                    }
                } catch (error) {
                    console.error('Error al crear la estructura de la base de datos:', error);
                    reject('Error al crear la estructura de la base de datos');
                }
            };
        });
    }
    
    // Cargar todas las notas
    function cargarNotas(terminoBusqueda = '') {
        return new Promise((resolve, reject) => {
            const transaccion = baseDatos.transaction(['notas'], 'readonly');
            const almacen = transaccion.objectStore('notas');
            const indice = almacen.index('fechaActualizacion');
            const solicitud = indice.openCursor(null, 'prev');
            
            const notas = [];
            
            solicitud.onsuccess = (evento) => {
                const cursor = evento.target.result;
                if (cursor) {
                    const nota = cursor.value;
                    // Filtrar si hay término de búsqueda
                    if (!terminoBusqueda || 
                        nota.titulo.toLowerCase().includes(terminoBusqueda.toLowerCase()) || 
                        nota.contenido.toLowerCase().includes(terminoBusqueda.toLowerCase())) {
                        notas.push(nota);
                    }
                    cursor.continue();
                } else {
                    resolve(notas);
                }
            };
            
            solicitud.onerror = (evento) => {
                console.error('Error al cargar notas', evento);
                reject('Error al cargar notas');
            };
        });
    }
    
    // Mostrar notas en la lista
    async function mostrarNotas(terminoBusqueda = '') {
        try {
            const notas = await cargarNotas(terminoBusqueda);
            listaNotas.innerHTML = '';
    
            // --- NUEVO: Actualizar select de carpetas y categorías ---
            // Actualizar carpetas usando GestorCarpetas
            try {
                actualizarSelectorCarpetas(notas);
            } catch (errorCarpetas) {
                console.warn('Error al actualizar carpetas:', errorCarpetas);
            }
            
            // Actualizar categorías usando GestorCategorias
            try {
                actualizarSelectorCategorias(notas);
            } catch (errorCategorias) {
                console.warn('Error al actualizar categorías:', errorCategorias);
            }
            // --- FIN NUEVO ---

            if (notas.length === 0) {
                try {
                    mostrarEstadoVacio(listaNotas);
                } catch (errorInterfaz) {
                    console.warn('Error al mostrar estado vacío:', errorInterfaz);
                    listaNotas.innerHTML = `
                        <div class="empty-state">
                            <i class="fas fa-sticky-note"></i>
                            <p>No hay notas disponibles</p>
                            <p>Crea una nueva nota haciendo clic en el botón "Nueva Nota"</p>
                        </div>
                    `;
                }
                return;
            }
    
            // Agrupar notas por carpeta
            let notasPorCarpeta;
            try {
                notasPorCarpeta = agruparNotasPorCarpeta(notas);
            } catch (errorCarpetas) {
                console.warn('Error al agrupar notas por carpeta:', errorCarpetas);
                notasPorCarpeta = {};
                notas.forEach(nota => {
                    const carpeta = nota.carpeta || 'General';
                    if (!notasPorCarpeta[carpeta]) {
                        notasPorCarpeta[carpeta] = [];
                    }
                    notasPorCarpeta[carpeta].push(nota);
                });
            }
    
            // Crear elementos para cada carpeta
            Object.keys(notasPorCarpeta).sort().forEach(carpeta => {
                let elementoCarpeta;
                try {
                    elementoCarpeta = crearElementoCarpeta(carpeta, notasPorCarpeta[carpeta]);
                } catch (errorInterfaz) {
                    console.warn('Error al crear elemento de carpeta:', errorInterfaz);
                    elementoCarpeta = document.createElement('div');
                    elementoCarpeta.className = 'folder-group';
                    elementoCarpeta.innerHTML = `
                        <div class="folder-header">
                            <i class="fas fa-folder"></i>
                            <span>${carpeta}</span>
                        </div>
                        <div class="folder-notes"></div>
                    `;
                }
                
                const notasCarpeta = elementoCarpeta.querySelector('.folder-notes');
                
                notasPorCarpeta[carpeta].forEach(nota => {
                    let elementoNota;
                    try {
                        elementoNota = crearElementoNota(nota, cargarNotaParaEdicion);
                    } catch (errorInterfaz) {
                        console.warn('Error al crear elemento de nota:', errorInterfaz);
                        elementoNota = document.createElement('div');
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

                        elementoNota.addEventListener('click', () => cargarNotaParaEdicion(nota.id));
                    }
                    
                    notasCarpeta.appendChild(elementoNota);
                    
                    try {
                        hacerNotaArrastrable(elementoNota, nota.id);
                    } catch (errorArrastre) {
                        console.warn('Error al hacer nota arrastrable:', errorArrastre);
                    }
                });
                
                listaNotas.appendChild(elementoCarpeta);
                
                try {
                    hacerCarpetaReceptoraDrop(elementoCarpeta, carpeta, async (idNota, nombreCarpeta) => {
                        const nota = await obtenerNotaPorId(parseInt(idNota));
                        if (nota) {
                            nota.carpeta = nombreCarpeta;
                            await guardarNotaEnBaseDatos(nota);
                            await mostrarNotas();
                        }
                    });
                } catch (errorDrop) {
                    console.warn('Error al hacer carpeta receptora de drop:', errorDrop);
                }
            });

            // --- FIN NUEVO ---

            // Los botones de gestión se manejan en GestorInterfaz y GestorCategorias

            // --- FIN NUEVO ---
        } catch (error) {
            console.error('Error al mostrar las notas:', error);
            alert('Ocurrió un error al cargar las notas. Inténtalo de nuevo.');
        }
    }
    
    // Cargar una nota para editar
    async function cargarNotaParaEdicion(id) {
        const nota = await obtenerNotaPorId(id);
        if (nota) {
            idNotaActual = id;
            tituloNota.value = nota.titulo;
            contenidoNota.innerHTML = nota.contenido;
            // Usar GestorCarpetas para establecer la carpeta si está disponible
            try {
                establecerCarpetaNota(nota.carpeta);
            } catch (errorCarpetas) {
                console.warn('Error al establecer carpeta:', errorCarpetas);
                document.getElementById('note-folder').value = nota.carpeta || 'General';
            }
            
            // Usar GestorCategorias para establecer la categoría si está disponible
            try {
                establecerCategoriaNota(nota.categoria);
            } catch (errorCategorias) {
                console.warn('Error al establecer categoría:', errorCategorias);
                document.getElementById('note-category').value = nota.categoria || 'Sin categoría';
            }
            
            // Marcar como activa en la lista
            try {
                establecerNotaActiva(id);
            } catch (errorInterfaz) {
                console.warn('Error al marcar nota como activa:', errorInterfaz);
                document.querySelectorAll('.note-item').forEach(item => {
                    item.classList.remove('active');
                    if (item.dataset.id === id.toString()) {
                        item.classList.add('active');
                    }
                });
            }
        }
    }
    
    // Obtener una nota por ID
    function obtenerNotaPorId(id) {
        return new Promise((resolve, reject) => {
            const transaccion = baseDatos.transaction(['notas'], 'readonly');
            const almacen = transaccion.objectStore('notas');
            const solicitud = almacen.get(id);
            
            solicitud.onsuccess = (evento) => {
                resolve(evento.target.result);
            };
            
            solicitud.onerror = (evento) => {
                console.error('Error al obtener la nota', evento);
                reject('Error al obtener la nota');
            };
        });
    }
    
    // Guardar una nota
    async function guardarNota() {
        const titulo = tituloNota.value.trim();
        const contenido = contenidoNota.innerHTML.trim();
        const selectorCarpeta = document.getElementById('note-folder');
        const selectorCategoria = document.getElementById('note-category');
        const entradaNuevaCarpeta = document.getElementById('new-folder-input');
        const entradaNuevaCategoria = document.getElementById('new-category-input');

        let carpeta = selectorCarpeta.value;
        let categoria = selectorCategoria.value;

        if (carpeta === 'new' && entradaNuevaCarpeta.value.trim()) {
            carpeta = entradaNuevaCarpeta.value.trim();
            const opcion = document.createElement('option');
            opcion.value = carpeta;
            opcion.textContent = carpeta;
            selectorCarpeta.insertBefore(opcion, selectorCarpeta.lastElementChild);
            selectorCarpeta.value = carpeta;
        }
        
        // Usar GestorCarpetas para obtener la carpeta si está disponible
        try {
            carpeta = obtenerCarpetaActual();
        } catch (errorCarpetas) {
            console.warn('Error al obtener carpeta actual:', errorCarpetas);
        }
        if (categoria === 'new' && entradaNuevaCategoria.value.trim()) {
            categoria = entradaNuevaCategoria.value.trim();
            const opcion = document.createElement('option');
            opcion.value = categoria;
            opcion.textContent = categoria;
            selectorCategoria.insertBefore(opcion, selectorCategoria.lastElementChild);
            selectorCategoria.value = categoria;
        }
        
        // Usar GestorCategorias para obtener la categoría si está disponible
        try {
            categoria = obtenerCategoriaActual();
        } catch (errorCategorias) {
            console.warn('Error al obtener categoría actual:', errorCategorias);
        }

        if (!contenido) {
            alert('La nota no puede estar vacía');
            return;
        }

        if (!titulo) {
            if (!confirm('El título está vacío. ¿Deseas guardar la nota sin título?')) {
                return;
            }
        }

        const nota = {
            titulo: titulo || 'Sin título',
            contenido,
            carpeta: carpeta || 'General',
            categoria: categoria || 'Sin categoría',
            fechaActualizacion: new Date().getTime(),
        };

        if (idNotaActual) {
            nota.id = idNotaActual;
        }

        try {
            await guardarNotaEnBaseDatos(nota);
            await mostrarNotas();

            // Si es una nueva nota, cargarla para edición
            if (!idNotaActual) {
                const notas = await cargarNotas();
                if (notas.length > 0) {
                    cargarNotaParaEdicion(notas[0].id);
                }
            }
        } catch (error) {
            console.error('Error al guardar la nota:', error);
            alert('Ocurrió un error al guardar la nota. Inténtalo de nuevo.');
        }
    }
    
    // Guardar nota en la base de datos
    function guardarNotaEnBaseDatos(nota) {
        return new Promise((resolve, reject) => {
            const transaccion = baseDatos.transaction(['notas'], 'readwrite');
            const almacen = transaccion.objectStore('notas');
            
            const solicitud = nota.id ? almacen.put(nota) : almacen.add(nota);
            
            solicitud.onsuccess = (evento) => {
                if (!nota.id) {
                    idNotaActual = evento.target.result;
                }
                resolve();
            };
            
            solicitud.onerror = (evento) => {
                console.error('Error al guardar la nota', evento);
                reject('Error al guardar la nota');
            };
        });
    }
    
    // Eliminar una nota
    async function eliminarNota() {
        if (!idNotaActual) {
            alert('No hay ninguna nota seleccionada para eliminar');
            return;
        }
    
        if (!confirm('¿Estás seguro de que quieres eliminar esta nota?')) {
            return;
        }
    
        try {
            await eliminarNotaDeBaseDatos(idNotaActual);
            idNotaActual = null;
            tituloNota.value = '';
            contenidoNota.innerHTML = '';
            await mostrarNotas();
        } catch (error) {
            console.error('Error al eliminar la nota:', error);
            alert('Ocurrió un error al eliminar la nota. Inténtalo de nuevo.');
        }
    }
    
    // Eliminar nota de la base de datos
    function eliminarNotaDeBaseDatos(id) {
        return new Promise((resolve, reject) => {
            const transaccion = baseDatos.transaction(['notas'], 'readwrite');
            const almacen = transaccion.objectStore('notas');
            const solicitud = almacen.delete(id);
            
            solicitud.onsuccess = () => {
                resolve();
            };
            
            solicitud.onerror = (evento) => {
                console.error('Error al eliminar la nota', evento);
                reject('Error al eliminar la nota');
            };
        });
    }
    
    // Crear una nueva nota
    function nuevaNota() {
        idNotaActual = null;
        tituloNota.value = '';
        contenidoNota.innerHTML = '';
        contenidoNota.focus();
        
        // Quitar la selección activa de la lista
        document.querySelectorAll('.note-item').forEach(item => {
            item.classList.remove('active');
        });
    }
    
    // Funcionalidad de la barra de herramientas
    function ejecutarComando(comando, valor = null) {
        if (comando === 'code') {
            const seleccion = window.getSelection();
            const rango = seleccion.getRangeAt(0);

            try {
                crearBloqueCodigo(seleccion, rango);
            } catch (errorInterfaz) {
                console.warn('Error al crear bloque de código:', errorInterfaz);
                // Código de respaldo si GestorInterfaz no está disponible
                // Prevenir anidación: si ya está dentro de un bloque de código, no crear otro
                let nodo = rango.startContainer;
                while (nodo) {
                    if (nodo.classList && nodo.classList.contains('code-area')) {
                        return;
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

                // Botón para expandir/colapsar
                const botonExpandir = document.createElement('button');
                botonExpandir.className = 'code-expand-btn';
                botonExpandir.innerHTML = '<i class="fas fa-expand-alt"></i>';
                botonExpandir.title = 'Expandir/Colapsar';

                // Botón para copiar código
                const botonCopiar = document.createElement('button');
                botonCopiar.className = 'code-copy-btn';
                botonCopiar.innerHTML = '<i class="fas fa-copy"></i>';
                botonCopiar.title = 'Copiar código';

                // Botón para eliminar código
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

                // Event listeners básicos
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

                // Evento para eliminar el bloque de código
                botonEliminar.addEventListener('click', () => {
                    contenedorCodigo.remove();
                });
            }
        } else {
            document.execCommand(comando, false, valor);
        }
        contenidoNota.focus();
    }
    

    
    // Inicializar la aplicación
    async function inicializarAplicacion() {
        try {
            await inicializarBaseDatos();
            await mostrarNotas();
            
            // Inicializar funcionalidades de carpetas
            try {
                inicializarFuncionalidadesCarpetas();
            } catch (errorCarpetas) {
                console.warn('Error al inicializar funcionalidades de carpetas:', errorCarpetas);
            }
            
            // Inicializar funcionalidades de categorías
            try {
                inicializarFuncionalidadesCategorias();
            } catch (errorCategorias) {
                console.warn('Error al inicializar funcionalidades de categorías:', errorCategorias);
            }
            
            // Inicializar funcionalidades de interfaz
            try {
                inicializarInterfaz();
            } catch (errorInterfaz) {
                console.warn('Error al inicializar funcionalidades de interfaz:', errorInterfaz);
            }
        } catch (error) {
            console.error('Error al inicializar la aplicación:', error);
            alert('Ocurrió un error al inicializar la aplicación. Por favor, recarga la página.');
        }
    }



    // Hacer funciones disponibles globalmente para GestorInterfaz
    window.guardarNota = guardarNota;
    window.eliminarNota = eliminarNota;
    window.nuevaNota = nuevaNota;
    window.mostrarNotas = mostrarNotas;
    window.ejecutarComando = ejecutarComando;
    
    inicializarAplicacion();
});