// =================== FUNCIONES DE NOTAS ===================
import { guardarNotaEnBaseDatos, obtenerNotaPorId, eliminarNotaDeBaseDatos } from './baseDatos.js';

let idNotaActual = null;

export function cargarNotas(terminoBusqueda = '') {
    return new Promise((resolve, reject) => {
        const baseDatos = window.baseDatos;
        const transaccion = baseDatos.transaction(['notas'], 'readonly');
        const almacen = transaccion.objectStore('notas');
        const indice = almacen.index('fechaActualizacion');
        const solicitud = indice.openCursor(null, 'prev');
        const notas = [];
        solicitud.onsuccess = (evento) => {
            const cursor = evento.target.result;
            if (cursor) {
                const nota = cursor.value;
                if (!terminoBusqueda || nota.titulo.toLowerCase().includes(terminoBusqueda.toLowerCase()) || nota.contenido.toLowerCase().includes(terminoBusqueda.toLowerCase())) {
                    notas.push(nota);
                }
                cursor.continue();
            } else {
                resolve(notas);
            }
        };
        solicitud.onerror = (evento) => {
            reject('Error al cargar notas');
        };
    });
}

import { virtualizarNotas } from './notas-virtuales.js';

export async function mostrarNotas(terminoBusqueda = '') {
    const notas = await cargarNotas(terminoBusqueda);
    const listaNotas = document.getElementById('notes-list');
    if (!listaNotas) return notas;

    // Renderizador de cada nota (ajusta según tu HTML actual)
    function renderizarElementoNota(nota, i) {
        const li = document.createElement('li');
        li.className = 'note-item';
        li.dataset.id = nota.id;
        li.innerHTML = `
            <h3>${nota.titulo ? nota.titulo : 'Sin título'}</h3>
            <p>${nota.contenido ? nota.contenido.replace(/<[^>]+>/g, '').slice(0, 60) : ''}</p>
            <span class="note-date">${nota.fechaActualizacion ? new Date(nota.fechaActualizacion).toLocaleDateString() : ''}</span>
        `;
        // Puedes añadir aquí eventos, iconos, etc.
        li.addEventListener('click', () => {
            document.querySelectorAll('.note-item').forEach(item => item.classList.remove('active'));
            li.classList.add('active');
            // Aquí deberías cargar la nota para edición
            if (window.cargarNotaParaEdicion) window.cargarNotaParaEdicion(nota.id);
        });
        return li;
    }

    // Virtualizar la lista
    virtualizarNotas({
        notas,
        contenedor: listaNotas,
        renderizarElementoNota,
        alturaElemento: 90,
        buffer: 3
    });
    return notas;
}

export async function cargarNotaParaEdicion(id) {
    const nota = await obtenerNotaPorId(id);
    if (nota) {
        idNotaActual = id;
        return nota;
    }
    return null;
}

export async function guardarNota(datosNota) {
    // datosNota: {titulo, contenido, carpeta, categoria}
    const nota = {
        ...datosNota,
        fechaActualizacion: new Date().getTime(),
    };
    if (idNotaActual) {
        nota.id = idNotaActual;
    }
    const guardada = await guardarNotaEnBaseDatos(nota);
    idNotaActual = guardada.id;
    return guardada;
}

export async function eliminarNota() {
    if (!idNotaActual) return false;
    await eliminarNotaDeBaseDatos(idNotaActual);
    idNotaActual = null;
    return true;
}

export function nuevaNota() {
    idNotaActual = null;
    return {
        titulo: '',
        contenido: '',
        carpeta: '',
        categoria: ''
    };
} 