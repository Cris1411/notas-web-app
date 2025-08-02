// Virtualización de lista de notas para alto rendimiento
// Uso: virtualizarNotas(notas, elementoListaNotas, renderizarElementoNota)
// renderizarElementoNota(nota) debe devolver un elemento DOM para una nota

export function virtualizarNotas({notas, contenedor, renderizarElementoNota, alturaElemento = 90, buffer = 3}) {
    let indiceInicio = 0;
    let indiceFin = 0;
    let cantidadVisible = 0;
    let desplazamientoSuperior = 0;

    const espaciadorSuperior = document.createElement('div');
    const espaciadorInferior = document.createElement('div');
    espaciadorSuperior.style.height = '0px';
    espaciadorInferior.style.height = '0px';

    function actualizar() {
        desplazamientoSuperior = contenedor.scrollTop;
        cantidadVisible = Math.ceil(contenedor.clientHeight / alturaElemento) + buffer * 2;
        indiceInicio = Math.max(0, Math.floor(desplazamientoSuperior / alturaElemento) - buffer);
        indiceFin = Math.min(notas.length, indiceInicio + cantidadVisible);

        // Limpiar y renderizar solo los visibles
        contenedor.innerHTML = '';
        espaciadorSuperior.style.height = (indiceInicio * alturaElemento) + 'px';
        espaciadorInferior.style.height = ((notas.length - indiceFin) * alturaElemento) + 'px';
        contenedor.appendChild(espaciadorSuperior);
        for (let i = indiceInicio; i < indiceFin; i++) {
            contenedor.appendChild(renderizarElementoNota(notas[i], i));
        }
        contenedor.appendChild(espaciadorInferior);
    }

    contenedor.addEventListener('scroll', actualizar);
    window.addEventListener('resize', actualizar);
    actualizar();

    // Permite actualizar la lista cuando cambian las notas
    return { actualizar, establecerNotas(nuevasNotas) { notas = nuevasNotas; actualizar(); } };
} 