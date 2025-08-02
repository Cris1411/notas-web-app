// =================== BASE DE DATOS (IndexedDB) ===================

// Clase para manejar la base de datos de forma moderna
class GestorBaseDatos {
    constructor() {
        this.baseDatos = null;
        this.nombreBaseDatos = 'BaseDatosNotasApp';
        this.version = 2;
    }

    // Inicializar la base de datos usando Async/Await
    async inicializar() {
        return new Promise((resolve, reject) => {
            const solicitud = indexedDB.open(this.nombreBaseDatos, this.version);

            solicitud.onerror = () => {
                reject(new Error('Error al abrir la base de datos'));
            };

            solicitud.onsuccess = (evento) => {
                this.baseDatos = evento.target.result;
                console.log('Base de datos abierta con éxito');
                resolve(this.baseDatos);
            };

            solicitud.onupgradeneeded = (evento) => {
                this.crearEstructura(evento.target.result);
            };
        });
    }

    // Crear la estructura de la base de datos
    crearEstructura(baseDatos) {
        if (!baseDatos.objectStoreNames.contains('notas')) {
            const almacenObjetos = baseDatos.createObjectStore('notas', { 
                keyPath: 'id', 
                autoIncrement: true 
            });
            
            // Crear índices para búsquedas eficientes
            almacenObjetos.createIndex('titulo', 'titulo', { unique: false });
            almacenObjetos.createIndex('contenido', 'contenido', { unique: false });
            almacenObjetos.createIndex('fechaActualizacion', 'fechaActualizacion', { unique: false });
            almacenObjetos.createIndex('carpeta', 'carpeta', { unique: false });
            almacenObjetos.createIndex('categoria', 'categoria', { unique: false });
            
            console.log('Estructura de la base de datos creada');
        }
    }

    // Cargar todas las notas usando Async/Await
    async cargarNotas(terminoBusqueda = '') {
        return new Promise((resolve, reject) => {
            try {
                const transaccion = this.baseDatos.transaction(['notas'], 'readonly');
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
                
                solicitud.onerror = () => {
                    reject(new Error('Error al cargar notas'));
                };
            } catch (error) {
                reject(error);
            }
        });
    }

    // Obtener una nota por ID usando Async/Await
    async obtenerNotaPorId(id) {
        return new Promise((resolve, reject) => {
            try {
                const transaccion = this.baseDatos.transaction(['notas'], 'readonly');
                const almacen = transaccion.objectStore('notas');
                const solicitud = almacen.get(id);
                
                solicitud.onsuccess = (evento) => {
                    resolve(evento.target.result);
                };
                
                solicitud.onerror = () => {
                    reject(new Error('Error al obtener la nota'));
                };
            } catch (error) {
                reject(error);
            }
        });
    }

    // Guardar una nota usando Async/Await
    async guardarNota(nota) {
        return new Promise((resolve, reject) => {
            try {
                const transaccion = this.baseDatos.transaction(['notas'], 'readwrite');
                const almacen = transaccion.objectStore('notas');
                
                const solicitud = nota.id ? almacen.put(nota) : almacen.add(nota);
                
                solicitud.onsuccess = (evento) => {
                    const idGenerado = evento.target.result;
                    resolve(idGenerado);
                };
                
                solicitud.onerror = () => {
                    reject(new Error('Error al guardar la nota'));
                };
            } catch (error) {
                reject(error);
            }
        });
    }

    // Eliminar una nota usando Async/Await
    async eliminarNota(id) {
        return new Promise((resolve, reject) => {
            try {
                const transaccion = this.baseDatos.transaction(['notas'], 'readwrite');
                const almacen = transaccion.objectStore('notas');
                const solicitud = almacen.delete(id);
                
                solicitud.onsuccess = () => {
                    resolve();
                };
                
                solicitud.onerror = () => {
                    reject(new Error('Error al eliminar la nota'));
                };
            } catch (error) {
                reject(error);
            }
        });
    }

    // Obtener estadísticas de la base de datos
    async obtenerEstadisticas() {
        try {
            const notas = await this.cargarNotas();
            return {
                totalNotas: notas.length,
                carpetas: [...new Set(notas.map(n => n.carpeta || 'General'))],
                categorias: [...new Set(notas.map(n => n.categoria || 'Sin categoría'))],
                fechaCreacionMasAntigua: Math.min(...notas.map(n => n.fechaActualizacion)),
                fechaCreacionMasReciente: Math.max(...notas.map(n => n.fechaActualizacion))
            };
        } catch (error) {
            throw new Error('Error al obtener estadísticas');
        }
    }

    // Limpiar toda la base de datos
    async limpiarBaseDatos() {
        return new Promise((resolve, reject) => {
            try {
                const transaccion = this.baseDatos.transaction(['notas'], 'readwrite');
                const almacen = transaccion.objectStore('notas');
                const solicitud = almacen.clear();
                
                solicitud.onsuccess = () => {
                    resolve();
                };
                
                solicitud.onerror = () => {
                    reject(new Error('Error al limpiar la base de datos'));
                };
            } catch (error) {
                reject(error);
            }
        });
    }
}

// Exportar la clase para uso en otros módulos
export default GestorBaseDatos; 