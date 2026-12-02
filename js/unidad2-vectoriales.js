(() => {
  const F = window.Fraccion;
  const fraccionVisual = window.FormatoMatematico.fraccion;

  const subtituloHeader = document.querySelector('.identidad-tlato p');
  const navMovil = document.querySelector('.unidad-actual-movil');
  const tarjetasUnidades = document.querySelectorAll('.tarjeta-unidad[data-unidad]');

  // Secciones de Unidad 1
  const bloquesU1 = [
    document.querySelector('.barra-herramientas'),
    document.getElementById('practica-proximamente'),
    document.getElementById('reabrir-guia-practica'),
    document.getElementById('editor-sistema'),
    document.getElementById('panel-cuadrada'),
    document.getElementById('panel-practica'),
    document.getElementById('seccion-resultado')
  ].filter(Boolean);

  const contenedorU2 = document.getElementById('contenedor-unidad-2');
  const panelU2 = document.getElementById('panel-unidad-2');
  const zonaVectores = document.getElementById('u2-zona-vectores');
  const errorEl = document.getElementById('u2-error');
  const resultadoEl = document.getElementById('u2-resultado');
  const veredictoEl = document.getElementById('u2-veredicto');
  const detalleEl = document.getElementById('u2-detalle');
  const matrizRrefEl = document.getElementById('u2-matriz-rref');

  let unidadActiva = '1';
  let actividad = 'generado'; // 'generado' | 'li-ld' | 'base' | 'completar'
  let datosGrafica = null, baseParaEditor = null;
  let numVectores = 3;
  let dimension = 3;

  let vectoresS = [
    ['0', '0', '0'],
    ['0', '0', '0'],
    ['0', '0', '0']
  ];
  let vectorGamma = ['0', '0', '0'];

  const textosActividad = {
    'generado': {
      titulo: '¿γ pertenece al espacio generado?',
      desc: 'Introduce tu conjunto S y el vector γ que quieres comprobar.',
      boton: 'Verificar si γ ∈ ⟨S⟩'
    },
    'li-ld': {
      titulo: 'Analizar tu conjunto',
      desc: 'Comprueba si tus vectores son independientes o si hay redundancias.',
      boton: 'Determinar LI o LD'
    },
    'base': {
      titulo: 'Extraer una base de ⟨S⟩',
      desc: 'Conserva los vectores necesarios para generar el mismo espacio.',
      boton: 'Obtener base de ⟨S⟩'
    },
    'completar': {
      titulo: 'Añadir vectores a tu conjunto LI',
      desc: 'Conserva tu conjunto LI y añade solo los vectores necesarios para generar ℝⁿ.',
      boton: 'Añadir vectores'
    }
  };

  function cambiarModoU2() {
    if (panelU2) panelU2.hidden = false;
    if (resultadoEl) resultadoEl.hidden = true;
    if (errorEl) errorEl.hidden = true;
  }

  function cambiarUnidad(num) {
    if (num === unidadActiva) return;

    if (unidadActiva === '1') {
      bloquesU1.forEach(el => {
        el.dataset.u1Visible = el.hidden ? '0' : '1';
      });
    }

    unidadActiva = num;

    tarjetasUnidades.forEach(btn => {
      const esActual = btn.dataset.unidad === num;
      btn.classList.toggle('activa', esActual);
      if (esActual) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    const contenedorU3 = document.getElementById('contenedor-unidad-3');

    if (num === '1') {
      if (contenedorU2) contenedorU2.hidden = true;
      if (contenedorU3) contenedorU3.hidden = true;
      bloquesU1.forEach(el => {
        if (el.dataset.u1Visible === undefined) {
          el.hidden = !(el.classList.contains('barra-herramientas') || el.id === 'editor-sistema');
        } else {
          el.hidden = el.dataset.u1Visible === '0';
        }
      });
      if (subtituloHeader) subtituloHeader.textContent = 'Resolución de sistemas de ecuaciones lineales mediante Gauss-Jordan';
      if (navMovil) {
        navMovil.innerHTML = '<span class="indicador-activo" aria-hidden="true"></span> Unidad 1 <span class="detalle-unidad-movil">· Gauss-Jordan</span>';
      }
    } else if (num === '2') {
      bloquesU1.forEach(el => { el.hidden = true; });
      if (contenedorU3) contenedorU3.hidden = true;
      if (contenedorU2) contenedorU2.hidden = false;
      if (subtituloHeader) subtituloHeader.textContent = 'Espacios vectoriales';
      if (navMovil) {
        navMovil.innerHTML = '<span class="indicador-activo" aria-hidden="true"></span> Unidad 2 <span class="detalle-unidad-movil">· Espacios vectoriales</span>';
      }
      cambiarModoU2();
      renderizarVectores();
    } else if (num === '3') {
      bloquesU1.forEach(el => { el.hidden = true; });
      if (contenedorU2) contenedorU2.hidden = true;
      if (contenedorU3) contenedorU3.hidden = false;
      if (subtituloHeader) subtituloHeader.textContent = 'Ortogonalidad';
      if (navMovil) {
        navMovil.innerHTML = '<span class="indicador-activo" aria-hidden="true"></span> Unidad 3 <span class="detalle-unidad-movil">· Ortogonalidad</span>';
      }
      if (typeof window.inicializarUnidad3 === 'function') {
        window.inicializarUnidad3();
      }
    }

    const nav = document.getElementById('navegacion-unidades');
    const menuBtn = document.getElementById('menu-unidades');
    if (nav && nav.classList.contains('abierta')) {
      nav.classList.remove('abierta');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }
  }

  tarjetasUnidades.forEach(btn => {
    if (!btn.disabled) {
      btn.addEventListener('click', () => cambiarUnidad(btn.dataset.unidad));
    }
  });
let origenDragU2 = null;

function intercambiarOMoverVectorU2(origen, destino) {
  if (!origen || !destino) return;
  if (origen.esGamma === destino.esGamma && origen.idx === destino.idx) return;

  if (!origen.esGamma && !destino.esGamma) {
    const [movido] = vectoresS.splice(origen.idx, 1);
    vectoresS.splice(destino.idx, 0, movido);
  } else if (!origen.esGamma && destino.esGamma) {
    const temp = [...vectoresS[origen.idx]];
    vectoresS[origen.idx] = [...vectorGamma];
    vectorGamma = temp;
  } else if (origen.esGamma && !destino.esGamma) {
    const temp = [...vectorGamma];
    vectorGamma = [...vectoresS[destino.idx]];
    vectoresS[destino.idx] = temp;
  }
  errorEl.hidden = true;
  renderizarVectores();
}

function vincularDragTarjetaU2(card, esGamma, idxVector) {
  card.draggable = true;
  card.dataset.dragTipo = esGamma ? 'gamma' : 's';
  card.dataset.dragIdx = String(idxVector);

  card.addEventListener('dragstart', e => {
    origenDragU2 = { esGamma, idx: idxVector };
    card.classList.add('arrastrando-vector');
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', `${esGamma ? 'g' : 's'}:${idxVector}`);
    }
  });

  card.addEventListener('dragend', () => {
    origenDragU2 = null;
    zonaVectores.querySelectorAll('.u2-vector-card').forEach(c => {
      c.classList.remove('arrastrando-vector', 'destino-valido', 'destino-invalido');
    });
  });

  card.addEventListener('dragover', e => {
    if (!origenDragU2) return;
    e.preventDefault();
    if (origenDragU2.esGamma === esGamma && origenDragU2.idx === idxVector) return;
    card.classList.add('destino-valido');
  });

  card.addEventListener('dragleave', e => {
    if (!card.contains(e.relatedTarget)) {
      card.classList.remove('destino-valido', 'destino-invalido');
    }
  });

  card.addEventListener('drop', e => {
    e.preventDefault();
    e.stopPropagation();
    card.classList.remove('destino-valido', 'destino-invalido');
    intercambiarOMoverVectorU2(origenDragU2, { esGamma, idx: idxVector });
    origenDragU2 = null;
  });

  // Soporte táctil para dispositivos móviles y tabletas desde la manija de agarre
  const cabecera = card.querySelector('.u2-vector-cabecera-drag');
  if (cabecera) {
    cabecera.addEventListener('touchstart', () => {
      origenDragU2 = { esGamma, idx: idxVector };
      card.classList.add('arrastrando-vector');
    }, { passive: true });

    cabecera.addEventListener('touchmove', e => {
      if (!origenDragU2 || !e.touches[0]) return;
      e.preventDefault();
      const toque = e.touches[0];
      zonaVectores.querySelectorAll('.u2-vector-card').forEach(c => c.classList.remove('destino-valido'));
      const bajoDedo = document.elementFromPoint(toque.clientX, toque.clientY)?.closest('.u2-vector-card');
      if (bajoDedo && bajoDedo !== card && zonaVectores.contains(bajoDedo)) {
        bajoDedo.classList.add('destino-valido');
      }
    }, { passive: false });

    cabecera.addEventListener('touchend', e => {
      const toque = e.changedTouches[0];
      const bajoDedo = toque ? document.elementFromPoint(toque.clientX, toque.clientY)?.closest('.u2-vector-card') : null;
      zonaVectores.querySelectorAll('.u2-vector-card').forEach(c => {
        c.classList.remove('arrastrando-vector', 'destino-valido');
      });
      if (bajoDedo && bajoDedo !== card && zonaVectores.contains(bajoDedo)) {
        intercambiarOMoverVectorU2(origenDragU2, {
          esGamma: bajoDedo.dataset.dragTipo === 'gamma',
          idx: Number(bajoDedo.dataset.dragIdx)
        });
      }
      origenDragU2 = null;
    });
  }
}

function crearTarjetaVector(nombre, datos, esGamma, idxVector) {
  const card = document.createElement('div');
  card.className = 'u2-vector-card' + (esGamma ? ' u2-gamma-card' : '');

  const cabecera = document.createElement('div');
  cabecera.className = 'u2-vector-cabecera-drag';
  cabecera.title = esGamma
    ? 'Arrastra para intercambiar con un vector de S'
    : 'Arrastra para reordenar vectores o intercambiar con γ';

  const grip = document.createElement('span');
  grip.className = 'u2-drag-grip';
  grip.setAttribute('aria-hidden', 'true');
  grip.textContent = '⋮⋮';

  const etiqueta = document.createElement('span');
  etiqueta.className = 'u2-vector-nombre';
  etiqueta.textContent = nombre;

  cabecera.append(grip, etiqueta);
  card.append(cabecera);

  const corchetes = document.createElement('div');
  corchetes.className = 'u2-vector-corchetes';

  datos.forEach((val, compIdx) => {
    const celda = document.createElement('button');
    celda.type = 'button';
    celda.className = 'celda';
    celda.setAttribute('aria-label', `${nombre}, componente ${compIdx + 1}`);
    try {
      const num = F.desdeTexto(val);
      celda.append(window.FormatoMatematico.expresion(val));
    } catch {
      celda.textContent = val || '—';
      celda.classList.add('invalida');
    }
    celda.addEventListener('click', () => editarComponente(esGamma, idxVector, compIdx, celda));
    corchetes.append(celda);
  });

  card.append(corchetes);
  vincularDragTarjetaU2(card, esGamma, idxVector);
  return card;
}

  function editarComponente(esGamma, idxVector, compIdx, boton) {
    const arreglo = esGamma ? vectorGamma : vectoresS[idxVector];
    window.EditorVectores.editar(boton, zonaVectores, arreglo[compIdx], valor => {
      arreglo[compIdx] = valor; errorEl.hidden = true;
    }, renderizarVectores, mostrarError);
  }

  function renderizarVectores() {
    resultadoEl.hidden = true;
    datosGrafica = null; baseParaEditor = null;
    for(const id of ['u2-ver-li','u2-preparar-base','u2-ortogonalizar']) document.getElementById(id).hidden=true;
    document.getElementById('u2-graficar').hidden = true;
    document.getElementById('u2-usar-base').hidden = true;
    document.getElementById('u2-limite-grafica').hidden = true;
    zonaVectores.replaceChildren();

    const bloqueS = document.createElement('div');
    bloqueS.className = 'u2-bloque-conjunto';
    const tituloS = document.createElement('span');
    tituloS.className = 'u2-etiqueta-conjunto';
    tituloS.textContent = `Conjunto S = {α₁, …, α${numVectores}}`;
    bloqueS.append(tituloS);

    const filaS = document.createElement('div');
    filaS.className = 'u2-fila-vectores';
    for (let v = 0; v < numVectores; v++) {
      filaS.append(crearTarjetaVector(`α${v + 1}`, vectoresS[v], false, v));
    }
    bloqueS.append(filaS);
    zonaVectores.append(bloqueS);

    if (actividad === 'generado') {
      const sep = document.createElement('span');
      sep.className = 'u2-separador-gamma';
      sep.setAttribute('aria-hidden', 'true');
      zonaVectores.append(sep);

      const bloqueG = document.createElement('div');
      bloqueG.className = 'u2-bloque-conjunto';
      const tituloG = document.createElement('span');
      tituloG.className = 'u2-etiqueta-conjunto';
      tituloG.textContent = 'Vector objetivo';
      bloqueG.append(tituloG);
      bloqueG.append(crearTarjetaVector('γ', vectorGamma, true, -1));
      zonaVectores.append(bloqueG);
    }

    document.getElementById('u2-dimensiones').textContent =
      `${numVectores} ${numVectores === 1 ? 'vector' : 'vectores'} · ℝ${dimension}`;
    document.getElementById('u2-agregar-vector').disabled = numVectores >= window.col_max - 1;
    document.getElementById('u2-quitar-vector').disabled = numVectores <= 1;
    document.getElementById('u2-agregar-comp').disabled = dimension >= Math.min(window.fila_max, window.col_max - 1);
    document.getElementById('u2-quitar-comp').disabled = dimension <= 1;
  }

  function cambiarActividad(nueva) {
    actividad = nueva;
    document.getElementById('u2-tab-generado').setAttribute('aria-pressed', String(nueva === 'generado'));
    document.getElementById('u2-tab-li-ld').setAttribute('aria-pressed', String(nueva === 'li-ld'));
    document.getElementById('u2-tab-base').setAttribute('aria-pressed', String(nueva === 'base'));
    document.getElementById('u2-tab-completar').setAttribute('aria-pressed', String(nueva === 'completar'));

    const info = textosActividad[nueva];
    document.getElementById('u2-titulo-actividad').textContent = info.titulo;
    const descU2 = document.getElementById('u2-desc-actividad');
    if (descU2) {
      descU2.textContent = '';
      descU2.hidden = true;
    }
    document.getElementById('u2-calcular').innerHTML =
      `<span class="material-symbols-outlined" aria-hidden="true">calculate</span> ${info.boton}`;
    errorEl.hidden = true;
    renderizarVectores();
  }

  document.getElementById('u2-tab-generado').onclick = () => cambiarActividad('generado');
  document.getElementById('u2-tab-li-ld').onclick = () => cambiarActividad('li-ld');
  document.getElementById('u2-tab-base').onclick = () => cambiarActividad('base');
  document.getElementById('u2-tab-completar').onclick = () => cambiarActividad('completar');

  document.getElementById('u2-agregar-vector').onclick = () => {
    if (numVectores >= window.col_max - 1) return;
    vectoresS.push(Array(dimension).fill('0'));
    numVectores++;
    renderizarVectores();
  };

  document.getElementById('u2-quitar-vector').onclick = () => {
    if (numVectores <= 1) return;
    vectoresS.pop();
    numVectores--;
    renderizarVectores();
  };

  document.getElementById('u2-agregar-comp').onclick = () => {
    if (dimension >= Math.min(window.fila_max, window.col_max - 1)) return;
    vectoresS.forEach(v => v.push('0'));
    vectorGamma.push('0');
    dimension++;
    renderizarVectores();
  };

  document.getElementById('u2-quitar-comp').onclick = () => {
    if (dimension <= 1) return;
    vectoresS.forEach(v => v.pop());
    vectorGamma.pop();
    dimension--;
    renderizarVectores();
  };

  document.getElementById('u2-limpiar').onclick = () => {
    numVectores = 3;
    dimension = 3;
    vectoresS = Array.from({ length: numVectores }, () => Array(dimension).fill('0'));
    vectorGamma = Array(dimension).fill('0');
    errorEl.hidden = true;
    renderizarVectores();
  };

  function mostrarError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
  }

  function renderizarRref(matriz, colsIncognitas, aumentada = true) {
    const tabla = document.createElement('div');
    tabla.className = 'tabla-resultado';
    tabla.style.gridTemplateColumns = `repeat(${colsIncognitas}, minmax(56px, max-content))${aumentada ? " 2px minmax(56px, max-content)" : ""}`;
    matriz.forEach((fila, i) => {
      const filaEl = document.createElement('div');
      filaEl.className = 'fila-resultado';
      fila.forEach((val, j) => {
        const celda = document.createElement('span');
        celda.className = 'valor-matriz';
        celda.style.gridRow = i + 1;
        celda.style.gridColumn = j < colsIncognitas ? j + 1 : j + 2;
        if (j === colsIncognitas) celda.classList.add('aumentada');
        celda.append(fraccionVisual(val));
        filaEl.append(celda);
      });
      tabla.append(filaEl);
    });
    if (aumentada) {
    const sep = document.createElement('span');
    sep.className = 'separador-aumentada';
    sep.setAttribute('aria-hidden', 'true');
    sep.style.gridColumn = colsIncognitas + 1;
    sep.style.gridRow = `1 / span ${matriz.length}`;
    tabla.append(sep);
    }
    matrizRrefEl.replaceChildren(tabla);
  }

  document.getElementById('u2-ver-li').onclick = () => {
    cambiarActividad('li-ld'); document.getElementById('u2-calcular').onclick();
  };
  document.getElementById('u2-preparar-base').onclick = () => {
    try {
      errorEl.hidden=true;
      const r=window.Unidad2.completar(vectoresS);
      baseParaEditor=r.baseCompleta;
      const quitados=r.originales.length-r.base.length, añadidos=r.agregados.length;
      veredictoEl.textContent=`Base de ℝ${dimension}`;
      detalleEl.replaceChildren();
      const p=document.createElement('p');p.className='ayuda';
      p.textContent=quitados||añadidos?`Se quitaron ${quitados} vectores redundantes y se añadieron ${añadidos}.`:'Tu conjunto ya es una base; no fue necesario cambiarlo.';
      detalleEl.append(p);
      renderizarRref(Array.from({length:dimension},(_,i)=>baseParaEditor.map(v=>v[i])),baseParaEditor.length,false);
      document.getElementById('u2-titulo-resultado').textContent='Base preparada';
      document.getElementById('u2-ortogonalizar').hidden=false;
      document.getElementById('u2-usar-base').hidden=false;
      document.getElementById('u2-preparar-base').hidden=true;
      document.getElementById('u2-graficar').hidden=true;
      document.getElementById('u2-limite-grafica').hidden=true;
      document.getElementById('u2-ver-li').hidden=true;
      resultadoEl.hidden=false;
    } catch(e){mostrarError(e.message);}
  };
  document.getElementById('u2-ortogonalizar').onclick = () => {
    if(!baseParaEditor?.length)return;
    const copia=baseParaEditor.map(v=>v.map(x=>x.aTexto()));
    cambiarUnidad('3');window.Unidad3UI.recibirBase(copia);
  };

  document.getElementById('u2-graficar').onclick = () => {
    if (datosGrafica) window.GraficaColumnas.abrirVectores(datosGrafica, numVectores);
  };
  document.getElementById('u2-usar-base').onclick = () => {
    if (!baseParaEditor || !baseParaEditor.length) return;
    vectoresS = baseParaEditor.map(v => v.map(x => x.aTexto()));
    numVectores = vectoresS.length;
    renderizarVectores();
  };

// Carga unificada de archivos (.txt, .csv, .xlsx, .xls) por botón o Drag & Drop en Unidad 2
  async function cargarArchivoVectoresU2(archivo) {
    if (!archivo || !window.ImportarMatriz) return;
    try {
      const carga = await window.ImportarMatriz.leer(archivo, false);
      const filasMat = carga.valores;
      const nFilas = filasMat.length;
      const nCols = filasMat[0].length;
      const maxDim = Math.min(window.fila_max, window.col_max - 1);
      if (nFilas < 1 || nCols < 1 || nFilas > maxDim || nCols >= window.col_max) {
        mostrarError(`El archivo debe tener entre 1 y ${window.col_max - 1} vectores en ℝ${maxDim}.`);
        return;
      }
      dimension = nFilas;
      numVectores = nCols;
      vectoresS = Array.from({ length: nCols }, (_, j) =>
        Array.from({ length: nFilas }, (_, i) => filasMat[i][j])
      );
      vectorGamma = Array(dimension).fill('0');
      errorEl.hidden = true;
      renderizarVectores();
      if (carga.errores && carga.errores.length) mostrarError(window.ImportarMatriz.aviso(carga.errores));
    } catch (err) {
      mostrarError(err.message);
    }
  }

  const btnSubirU2 = document.getElementById('u2-btn-subir');
  const inputArchivoU2 = document.getElementById('u2-input-archivo');
  if (btnSubirU2 && inputArchivoU2) {
    btnSubirU2.addEventListener('click', () => {
      inputArchivoU2.value = '';
      inputArchivoU2.click();
    });
    inputArchivoU2.addEventListener('change', async () => {
      if (inputArchivoU2.files && inputArchivoU2.files[0]) {
        await cargarArchivoVectoresU2(inputArchivoU2.files[0]);
      }
    });
  }

  if (panelU2 && window.ImportarMatriz) {
    let profundidadDragU2 = 0;

    const esArrastreDeArchivo = e =>
      !origenDragU2 && e.dataTransfer && e.dataTransfer.types && e.dataTransfer.types.indexOf('Files') !== -1;

    panelU2.addEventListener('dragenter', e => {
      if (!esArrastreDeArchivo(e)) return;
      e.preventDefault();
      profundidadDragU2++;
      if (profundidadDragU2 === 1) panelU2.classList.add('arrastrando');
    });

    panelU2.addEventListener('dragover', e => {
      if (!esArrastreDeArchivo(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    });

    panelU2.addEventListener('dragleave', e => {
      if (!esArrastreDeArchivo(e)) return;
      profundidadDragU2 = Math.max(0, profundidadDragU2 - 1);
      if (profundidadDragU2 === 0) panelU2.classList.remove('arrastrando');
    });

    panelU2.addEventListener('drop', async e => {
      profundidadDragU2 = 0;
      panelU2.classList.remove('arrastrando');
      if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
      e.preventDefault();
      e.stopPropagation();

      if (e.dataTransfer.files.length !== 1) {
        mostrarError('Carga un solo archivo de vectores a la vez.');
        return;
      }
      await cargarArchivoVectoresU2(e.dataTransfer.files[0]);
    });
  }

  document.getElementById('u2-calcular').onclick = () => {
    errorEl.hidden = true;
    try {
      const datos = actividad === 'completar'
        ? window.Unidad2.anadir(vectoresS)
        : window.Unidad2.analizar(vectoresS, vectorGamma, actividad);
      const res = datos.resultado;
      document.getElementById('u2-ver-li').hidden=actividad!=='generado';
      document.getElementById('u2-preparar-base').hidden=false;
      document.getElementById('u2-ortogonalizar').hidden=actividad!=='base'&&actividad!=='completar';
      datosGrafica = actividad === 'generado' ? Array.from({length: dimension}, (_, i) => [...datos.originales.map(v => v[i]), F.desdeTexto(vectorGamma[i])]) : null;
      baseParaEditor = actividad === 'base' ? datos.base : actividad === 'completar' ? datos.baseCompleta : null;
      document.getElementById('u2-graficar').hidden = !datosGrafica || dimension > 3;
      document.getElementById('u2-limite-grafica').hidden = !datosGrafica || dimension <= 3;
      document.getElementById('u2-usar-base').hidden = !baseParaEditor || !baseParaEditor.length;
      document.getElementById('u2-ortogonalizar').hidden = !baseParaEditor?.length;
      renderizarRref(res.matriz, numVectores);
      detalleEl.replaceChildren();

      if (actividad === 'generado') {
        veredictoEl.textContent = datos.pertenece ? 'γ sí pertenece al espacio generado ⟨S⟩' : 'γ no pertenece al espacio generado ⟨S⟩';
        const ceros=datos.coeficientes?.map((c,i)=>c.esCero()?`c${i+1} = 0`:null).filter(Boolean)||[];
        if(ceros.length){const p=document.createElement('p');p.className='ayuda';p.textContent=ceros.join(' · ');detalleEl.append(p);}
      } else if (actividad === 'li-ld') {
        veredictoEl.textContent = datos.independientes ? 'Conjunto LI' : 'Conjunto LD';
      } else {
        const base = baseParaEditor;
        veredictoEl.textContent = actividad === 'base'
          ? (base.length ? 'Base del espacio generado ⟨S⟩' : 'Base vacía ∅ · espacio {0}')
          : `Base de ℝ${dimension}`;
        const mensaje = document.createElement('p');
        mensaje.className = 'ayuda';
        if (actividad === 'base') {
          const quitados = datos.originales.length - base.length;
          mensaje.textContent = quitados === 0
            ? 'No es necesario quitar vectores: tu conjunto ya es LI.'
            : `Se ${quitados === 1 ? 'quitó 1 vector redundante' : `quitaron ${quitados} vectores redundantes`}. El espacio generado se conserva.`;
        } else {
          const añadidos = datos.agregados.length;
          mensaje.textContent = añadidos === 0
            ? `No es necesario añadir vectores: tu conjunto ya es una base de ℝ${dimension}.`
            : `Se ${añadidos === 1 ? 'añadió 1 vector' : `añadieron ${añadidos} vectores`} para completar una base de ℝ${dimension}. Tus vectores originales se conservan.`;
        }
        detalleEl.append(mensaje);
        if (base.length) {
          const matrizBase = Array.from({length: dimension}, (_, i) => base.map(v => v[i]));
          renderizarRref(matrizBase, base.length, false);
        } else matrizRrefEl.replaceChildren();
      }

      document.getElementById('u2-titulo-resultado').textContent = {
        generado: 'Resultado de pertenencia', 'li-ld': 'Análisis del conjunto',
        base: 'Base del espacio generado', completar: `Base de ℝ${dimension}`
      }[actividad];
      resultadoEl.hidden = false;
    } catch (err) {
      mostrarError(err.message);
      resultadoEl.hidden = true;
    }
  };
})();