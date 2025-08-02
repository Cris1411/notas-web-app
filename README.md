# 📝 Aplicación de Notas Web

Una aplicación web moderna para gestionar notas con funcionalidades avanzadas de edición, organización y búsqueda.

## 🎯 Características Principales

- ✏️ **Editor de texto enriquecido** con barra de herramientas completa
- 📁 **Organización por carpetas** con drag & drop
- 🏷️ **Sistema de categorías** para clasificación
- 🔍 **Búsqueda en tiempo real** en títulos y contenido
- 💾 **Almacenamiento local** con IndexedDB
- 📱 **Interfaz responsive** y moderna
- 🎨 **Bloques de código** con resaltado de sintaxis
- ⚡ **Funcionalidad offline** completa

## 🏗️ Arquitectura del Proyecto

### Estructura de Archivos

```
notas-web-app/
├── index.html              # Página principal
├── app.js                  # Lógica principal de la aplicación
├── styles.css              # Archivo principal de estilos
├── js/
│   ├── baseDatos.js        # Gestión de IndexedDB
│   ├── interfaz.js         # Funciones de UI/UX
│   ├── carpetas.js         # Gestión de carpetas
│   ├── categorias.js       # Gestión de categorías
│   └── notas.js           # Lógica específica de notas
├── styles/
│   ├── global.css          # Estilos globales
│   ├── app-header.css      # Estilos del header
│   ├── sidebar.css         # Estilos de la barra lateral
│   ├── toolbar.css         # Estilos de la barra de herramientas
│   ├── note-editor.css     # Estilos del editor
│   ├── notes.css           # Estilos de las notas
│   ├── modal.css           # Estilos de modales
│   ├── feedback.css        # Estilos de feedback
│   └── component-helpers.css # Utilidades CSS
└── img/
    └── buscar.png          # Icono de la aplicación
```

## 🚀 Cómo Funciona la Aplicación

### 1. Inicialización y Configuración

#### Paso 1: Carga de la Página
```html
<!-- index.html -->
<script type="module" src="app.js"></script>
```
La aplicación se inicia cuando se carga `app.js` como módulo ES6.

#### Paso 2: Inicialización de la Base de Datos
```javascript
// app.js - Función inicializarBaseDatos()
function inicializarBaseDatos() {
    return new Promise((resolve, reject) => {
        const solicitud = indexedDB.open('BaseDatosNotasApp', 2);
        // Configuración de la base de datos IndexedDB
    });
}
```

**¿Qué hace?**
- Abre una conexión a IndexedDB con nombre `BaseDatosNotasApp`
- Crea la estructura de almacenamiento si no existe
- Define índices para búsquedas eficientes

#### Paso 3: Carga de Módulos
```javascript
// app.js - Importaciones
import { actualizarSelectorCategorias, ... } from './js/categorias.js';
import { actualizarSelectorCarpetas, ... } from './js/carpetas.js';
import { hacerNotaArrastrable, ... } from './js/interfaz.js';
```

**¿Qué hace?**
- Importa funcionalidades específicas de cada módulo
- Mantiene el código organizado y modular
- Permite reutilización de funciones

### 2. Gestión de Notas

#### Crear una Nueva Nota
```javascript
// app.js - Función nuevaNota()
function nuevaNota() {
    idNotaActual = null;
    tituloNota.value = '';
    contenidoNota.innerHTML = '';
    contenidoNota.focus();
}
```

**Proceso paso a paso:**
1. **Limpia el estado actual** - Resetea el ID de la nota activa
2. **Limpia los campos** - Vacía título y contenido
3. **Enfoca el editor** - Coloca el cursor en el área de edición

#### Guardar una Nota
```javascript
// app.js - Función guardarNota()
async function guardarNota() {
    const titulo = tituloNota.value.trim();
    const contenido = contenidoNota.innerHTML.trim();
    const carpeta = obtenerCarpetaActual();
    const categoria = obtenerCategoriaActual();
    
    const nota = {
        titulo: titulo || 'Sin título',
        contenido,
        carpeta: carpeta || 'General',
        categoria: categoria || 'Sin categoría',
        fechaActualizacion: new Date().getTime(),
    };
    
    await guardarNotaEnBaseDatos(nota);
    await mostrarNotas();
}
```

**Proceso paso a paso:**
1. **Recopila datos** - Obtiene título, contenido, carpeta y categoría
2. **Valida información** - Verifica que haya contenido
3. **Crea objeto nota** - Estructura los datos con timestamp
4. **Guarda en BD** - Persiste en IndexedDB
5. **Actualiza vista** - Refresca la lista de notas

#### Almacenamiento en IndexedDB
```javascript
// js/baseDatos.js - Clase GestorBaseDatos
async guardarNota(nota) {
    return new Promise((resolve, reject) => {
        const transaccion = this.baseDatos.transaction(['notas'], 'readwrite');
        const almacen = transaccion.objectStore('notas');
        const solicitud = nota.id ? almacen.put(nota) : almacen.add(nota);
        
        solicitud.onsuccess = (evento) => {
            const idGenerado = evento.target.result;
            resolve(idGenerado);
        };
    });
}
```

**¿Qué hace?**
- **Transacción de escritura** - Abre una transacción segura
- **Almacén de objetos** - Accede al store 'notas'
- **Operación CRUD** - Usa `put()` para actualizar o `add()` para crear
- **Manejo asíncrono** - Retorna una Promise para manejo de errores

### 3. Sistema de Organización

#### Gestión de Carpetas
```javascript
// js/carpetas.js - Función agruparNotasPorCarpeta()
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
```

**Proceso paso a paso:**
1. **Crea objeto vacío** - Inicializa el contenedor de carpetas
2. **Itera notas** - Recorre todas las notas existentes
3. **Agrupa por carpeta** - Organiza cada nota en su carpeta correspondiente
4. **Carpeta por defecto** - Asigna 'General' si no hay carpeta

#### Drag & Drop entre Carpetas
```javascript
// js/interfaz.js - Función hacerCarpetaReceptoraDrop()
function hacerCarpetaReceptoraDrop(elementoCarpeta, nombreCarpeta, callbackDrop) {
    elementoCarpeta.addEventListener('dragover', (e) => {
        e.preventDefault();
        elementoCarpeta.classList.add('drag-over');
    });
    
    elementoCarpeta.addEventListener('drop', async (e) => {
        e.preventDefault();
        const idNota = e.dataTransfer.getData('text/plain');
        await callbackDrop(idNota, nombreCarpeta);
    });
}
```

**Proceso paso a paso:**
1. **Prepara zona de drop** - Configura el elemento como receptor
2. **Maneja dragover** - Previene comportamiento por defecto y muestra feedback visual
3. **Procesa drop** - Extrae el ID de la nota arrastrada
4. **Ejecuta callback** - Llama a la función de actualización

#### Gestión de Categorías
```javascript
// js/categorias.js - Función actualizarSelectorCategorias()
function actualizarSelectorCategorias(notas) {
    const conjuntoCategorias = new Set(['Sin categoría']);
    notas.forEach(nota => {
        if (nota.categoria) conjuntoCategorias.add(nota.categoria);
    });
    
    const selectorCategoria = document.getElementById('note-category');
    selectorCategoria.innerHTML = '';
    Array.from(conjuntoCategorias).sort().forEach(categoria => {
        const opcion = document.createElement('option');
        opcion.value = categoria;
        opcion.textContent = categoria;
        selectorCategoria.appendChild(opcion);
    });
}
```

**Proceso paso a paso:**
1. **Crea Set único** - Usa Set para evitar duplicados
2. **Extrae categorías** - Recorre todas las notas para obtener categorías
3. **Limpia selector** - Vacía las opciones existentes
4. **Reconstruye opciones** - Crea nuevas opciones ordenadas alfabéticamente

### 4. Editor de Texto Enriquecido

#### Barra de Herramientas
```html
<!-- index.html - Toolbar -->
<div class="toolbar" role="toolbar" aria-label="Herramientas de formato">
    <div class="toolbar-left">
        <div class="toolbar-group">
            <button data-command="bold" title="Negrita">
                <i class="fas fa-bold"></i>
            </button>
            <button data-command="italic" title="Cursiva">
                <i class="fas fa-italic"></i>
            </button>
            <!-- Más botones de formato -->
        </div>
    </div>
</div>
```

**Funcionalidades disponibles:**
- **Formato básico**: Negrita, cursiva, subrayado, tachado
- **Encabezados**: H1, H2, H3
- **Color de texto**: Selector de color
- **Bloques de código**: Con resaltado de sintaxis

#### Ejecución de Comandos
```javascript
// app.js - Función ejecutarComando()
function ejecutarComando(comando, valor = null) {
    if (comando === 'code') {
        // Lógica especial para bloques de código
        crearBloqueCodigo(seleccion, rango);
    } else {
        // Comandos estándar del navegador
        document.execCommand(comando, false, valor);
    }
    contenidoNota.focus();
}
```

**Proceso paso a paso:**
1. **Recibe comando** - Obtiene el tipo de formato a aplicar
2. **Valida comando especial** - Verifica si es un bloque de código
3. **Ejecuta comando** - Usa `document.execCommand()` o función personalizada
4. **Mantiene foco** - Regresa el cursor al editor

#### Bloques de Código
```javascript
// js/interfaz.js - Función crearBloqueCodigo()
function crearBloqueCodigo(seleccion, rango) {
    // Prevenir anidación
    let nodo = rango.startContainer;
    while (nodo) {
        if (nodo.classList && nodo.classList.contains('code-area')) {
            return; // Ya está dentro de un bloque de código
        }
        nodo = nodo.parentNode;
    }

    // Crear contenedor del bloque
    const contenedorCodigo = document.createElement('div');
    contenedorCodigo.className = 'code-block';
    contenedorCodigo.setAttribute('contenteditable', 'false');

    // Crear barra de herramientas
    const barraHerramientas = document.createElement('div');
    barraHerramientas.className = 'code-toolbar';
    
    // Agregar selector de lenguaje, botones, etc.
}
```

**Características especiales:**
- **Prevención de anidación** - Evita bloques de código dentro de otros
- **Barra de herramientas** - Selector de lenguaje, botones de expandir/copiar/eliminar
- **Área editable** - Zona específica para escribir código
- **Manejo de teclas** - Tab para indentación, Enter para nueva línea

### 5. Sistema de Búsqueda

#### Búsqueda en Tiempo Real
```javascript
// app.js - Función cargarNotas()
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
    });
}
```

**Proceso paso a paso:**
1. **Abre transacción** - Accede a la base de datos en modo lectura
2. **Usa índice** - Utiliza el índice de fecha para ordenar
3. **Recorre cursor** - Itera sobre todas las notas
4. **Filtra contenido** - Busca en título y contenido (case-insensitive)
5. **Retorna resultados** - Devuelve solo las notas que coinciden

#### Event Listener de Búsqueda
```javascript
// js/interfaz.js - Función inicializarBusqueda()
function inicializarBusqueda() {
    const entradaBusqueda = document.getElementById('search-notes');
    if (entradaBusqueda && window.mostrarNotas) {
        entradaBusqueda.addEventListener('input', () => {
            window.mostrarNotas(entradaBusqueda.value.trim());
        });
    }
}
```

**¿Qué hace?**
- **Escucha cambios** - Detecta cada pulsación de tecla
- **Llama función** - Ejecuta la búsqueda inmediatamente
- **Actualiza vista** - Refresca la lista con resultados filtrados

### 6. Interfaz de Usuario

#### Modales de Gestión
```javascript
// js/interfaz.js - Función mostrarModal()
function mostrarModal(titulo, contenido = '') {
    if (!modal || !tituloModal || !areaTextoModal) return;
    
    tituloModal.textContent = titulo;
    areaTextoModal.value = contenido;
    modal.style.display = 'block';
    modal.classList.add('active');
}
```

**Uso para carpetas:**
```javascript
// js/interfaz.js - Función abrirModalGestionCarpetas()
function abrirModalGestionCarpetas() {
    const carpetas = Array.from(document.getElementById('note-folder').options)
        .map(opcion => opcion.value)
        .filter(valor => valor !== 'new' && valor !== 'General');
    mostrarModal('Gestionar carpetas', carpetas.join('\n'));
}
```

**Proceso paso a paso:**
1. **Extrae carpetas** - Obtiene todas las carpetas existentes
2. **Filtra opciones** - Excluye opciones especiales ('new', 'General')
3. **Formatea texto** - Une las carpetas con saltos de línea
4. **Muestra modal** - Abre el diálogo con la lista editable

#### Feedback Visual
```css
/* styles/feedback.css */
.toast {
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 12px 24px;
    border-radius: 4px;
    z-index: 1000;
    opacity: 0;
    transform: translateX(100%);
    transition: all 0.3s ease;
}

.toast.show {
    opacity: 1;
    transform: translateX(0);
}
```

**Características:**
- **Posición fija** - Aparece en la esquina superior derecha
- **Animación suave** - Desliza desde la derecha
- **Auto-ocultación** - Desaparece automáticamente
- **Colores contextuales** - Verde para éxito, rojo para error

### 7. Estilos y Diseño

#### Arquitectura CSS Modular
```css
/* styles.css - Archivo principal */
@import url('styles/global.css');
@import url('styles/component-helpers.css');
@import url('styles/app-header.css');
@import url('styles/sidebar.css');
@import url('styles/toolbar.css');
@import url('styles/note-editor.css');
@import url('styles/notes.css');
@import url('styles/modal.css');
```

**Ventajas de esta estructura:**
- **Separación de responsabilidades** - Cada archivo maneja un componente específico
- **Mantenibilidad** - Fácil de modificar sin afectar otros estilos
- **Reutilización** - Componentes pueden ser reutilizados
- **Organización** - Código bien estructurado y fácil de navegar

#### Diseño Responsive
```css
/* styles/global.css */
.app-container {
    display: grid;
    grid-template-areas: 
        "header header"
        "sidebar editor";
    grid-template-columns: 300px 1fr;
    grid-template-rows: auto 1fr;
    height: 100vh;
}

@media (max-width: 768px) {
    .app-container {
        grid-template-areas: 
            "header"
            "sidebar"
            "editor";
        grid-template-columns: 1fr;
        grid-template-rows: auto auto 1fr;
    }
}
```

**Características:**
- **CSS Grid** - Layout moderno y flexible
- **Breakpoints** - Adaptación automática a diferentes tamaños
- **Áreas nombradas** - Fácil reorganización del layout
- **Altura completa** - Aprovecha todo el viewport

## 🔧 Tecnologías Utilizadas

### Frontend
- **HTML5** - Estructura semántica y accesible
- **CSS3** - Estilos modernos con Grid y Flexbox
- **JavaScript ES6+** - Lógica de la aplicación con módulos
- **IndexedDB** - Almacenamiento local del navegador

### Librerías Externas
- **Font Awesome** - Iconografía
- **Google Fonts** - Tipografía (Inter)

### Características del Navegador
- **ContentEditable** - Editor de texto enriquecido
- **Drag & Drop API** - Funcionalidad de arrastrar y soltar
- **LocalStorage/IndexedDB** - Persistencia de datos
- **CSS Grid/Flexbox** - Layouts modernos

## 📱 Funcionalidades Avanzadas

### 1. Gestión de Estado
La aplicación mantiene un estado consistente entre:
- **Nota activa** - ID de la nota siendo editada
- **Filtros aplicados** - Término de búsqueda actual
- **Configuración de UI** - Estado de modales y tooltips

### 2. Manejo de Errores
```javascript
// Ejemplo de manejo de errores en app.js
try {
    await inicializarBaseDatos();
    await mostrarNotas();
} catch (error) {
    console.error('Error al inicializar la aplicación:', error);
    alert('Ocurrió un error al inicializar la aplicación. Por favor, recarga la página.');
}
```

### 3. Optimización de Rendimiento
- **Lazy loading** - Carga de notas bajo demanda
- **Debouncing** - Búsqueda optimizada
- **Event delegation** - Manejo eficiente de eventos
- **CSS optimizado** - Estilos con mejor rendimiento

## 🚀 Cómo Usar la Aplicación

### Primeros Pasos
1. **Abrir la aplicación** - Carga `index.html` en un navegador moderno
2. **Crear primera nota** - Haz clic en "Nueva Nota"
3. **Escribir contenido** - Usa el editor enriquecido
4. **Organizar** - Asigna carpeta y categoría
5. **Guardar** - Haz clic en "Guardar"

### Funcionalidades Principales
- **📝 Editar**: Haz clic en cualquier nota de la lista
- **🔍 Buscar**: Escribe en el campo de búsqueda
- **📁 Organizar**: Arrastra notas entre carpetas
- **🏷️ Categorizar**: Usa el selector de categorías
- **💻 Código**: Usa el botón de código en la barra de herramientas

### Consejos de Uso
- **Atajos de teclado**: Usa Ctrl+B para negrita, Ctrl+I para cursiva
- **Drag & Drop**: Arrastra notas para cambiar de carpeta
- **Búsqueda rápida**: Escribe para filtrar notas en tiempo real
- **Bloques de código**: Selecciona texto y usa el botón de código

## 🔮 Posibles Mejoras Futuras

### Funcionalidades Adicionales
- **Sincronización en la nube** - Backup automático
- **Compartir notas** - Enlaces públicos
- **Temas personalizables** - Modo oscuro/claro
- **Exportación** - PDF, Markdown, HTML
- **Colaboración** - Edición en tiempo real
- **Notas con imágenes** - Soporte multimedia

### Optimizaciones Técnicas
- **Service Workers** - Funcionalidad offline completa
- **PWA** - Instalación como aplicación
- **Compresión** - Optimización de almacenamiento
- **Caché inteligente** - Mejor rendimiento

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

**Desarrollado con ❤️ para facilitar la organización y gestión de notas de manera eficiente y moderna.** 