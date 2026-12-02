(() => {
  const F = window.Fraccion;
  const fraccionVisual = window.FormatoMatematico.fraccion;

  const panelU3 = document.getElementById('panel-unidad-3');
  const zonaVectores = document.getElementById('u3-zona-vectores');
  const errorEl = document.getElementById('u3-error');
  const resultadoEl = document.getElementById('u3-resultado');
  const veredictoEl = document.getElementById('u3-veredicto');
  const baseVectoresEl = document.getElementById('u3-base-vectores');
  const pipelineEl = document.getElementById('u3-pipeline');
  const propiedadesBoxEl = document.getElementById('u3-propiedades-box');
  const propiedadesEl = document.getElementById('u3-propiedades');
  const verificacionEl = document.getElementById('u3-verificacion');

  let actividad = 'ortogonal'; // 'ortogonal' | 'ortonormal'
  let baseParaNormalizar = null;
  let numVectores = 3;
  let dimension = 3;

  let vectoresS = [
    ['0', '0', '0'],
    ['0', '0', '0'],
    ['0', '0', '0']
  ];

function normalizarComponenteVisual(comp, normaSq) {
    if (comp.esCero()) return fraccionVisual(comp);

    const p = normaSq.n;
    const q = normaSq.d;
    const pq = p * q;

    const {fuera,dentro} = window.Unidad3.simplificarRaiz(pq);

    // 2. Simplificar el coeficiente racional: (comp.n * fuera) / (comp.d * p)
    //    Equivalencia exacta: (a/b) / sqrt(p/q) = (a * f * sqrt(d)) / (b * p)
    const coef = new F(comp.n * fuera, comp.d * p);

    // 3. Si dentro === 1n, la raíz era exacta y el resultado es puramente racional
    if (dentro === 1n) {
      return fraccionVisual(coef);
    }

    const negativo = coef.n < 0n;
    const absNum = negativo ? -coef.n : coef.n;
    const absDen = coef.d;

    const raiz = document.createElement('span');
    raiz.className = 'u3-radical';
    const signo = document.createElement('span');
    signo.className = 'u3-radical-simbolo';
    signo.textContent = '√';
    const contenido = document.createElement('span');
    contenido.className = 'u3-radical-contenido';
    contenido.textContent = dentro.toString();
    raiz.append(signo, contenido);

    const exprArriba = document.createElement('span');
    exprArriba.style.display = 'inline-flex';
    exprArriba.style.alignItems = 'center';
    exprArriba.style.gap = '1px';
    if (negativo) exprArriba.append('−');
    if (absNum !== 1n) exprArriba.append(absNum.toString());
    exprArriba.append(raiz);

    const ariaTexto = `${negativo ? 'menos ' : ''}${absNum !== 1n ? absNum.toString() + ' ' : ''}raíz de ${dentro}${absDen !== 1n ? ' sobre ' + absDen : ''}`;

    // 4. Si el denominador racionalizado es 1, devolver ±√d o ±N√d sin barra
    if (absDen === 1n) {
      exprArriba.setAttribute('aria-label', ariaTexto);
      return exprArriba;
    }

    // 5. Denominador racionalizado > 1: radical arriba en el numerador y entero abajo
    const frac = document.createElement('span');
    frac.className = 'fraccion';
    if (negativo) frac.classList.add('negativa');

    const num = document.createElement('span');
    num.className = 'numerador';
    num.append(exprArriba);

    const barra = document.createElement('span');
    barra.className = 'barra';

    const den = document.createElement('span');
    den.className = 'denominador';
    den.textContent = absDen.toString();

    frac.append(num, barra, den);
    frac.setAttribute('aria-label', ariaTexto);
    return frac;
  }
  function cambiarModoU3() {
    if (panelU3) panelU3.hidden = false;
    if (resultadoEl) resultadoEl.hidden = true;
    if (errorEl) errorEl.hidden = true;
  }

  window.inicializarUnidad3 = () => {
    cambiarModoU3();
    renderizarVectores();
  };

  function cambiarActividadU3(nueva) {
    actividad = nueva;
    document.getElementById('u3-tab-gs').setAttribute('aria-pressed', String(nueva === 'ortogonal'));
    document.getElementById('u3-tab-ortonormal').setAttribute('aria-pressed', String(nueva === 'ortonormal'));

    const titulo = document.getElementById('u3-titulo-actividad');
    const desc = document.getElementById('u3-desc-actividad');
    const btn = document.getElementById('u3-calcular');

    if (nueva === 'ortogonal') {
      titulo.textContent = 'Base ortogonal';
      desc.textContent = 'Captura S = {α₁, α₂, …, αₙ} para obtener una base ortogonal B = {u₁, u₂, …, uₙ} mediante Gram-Schmidt.';
      btn.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">calculate</span> Obtener base ortogonal';
    } else {
      titulo.textContent = 'Bases ortonormales';
      desc.textContent = 'Introduce vectores ortogonales no nulos. Cada uno se divide entre su norma, sin añadir ni quitar vectores.';
      btn.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">calculate</span> Normalizar vectores';
    }

    resultadoEl.hidden = true;
    errorEl.hidden = true;
  }

  document.getElementById('u3-tab-gs').onclick = () => cambiarActividadU3('ortogonal');
  document.getElementById('u3-tab-ortonormal').onclick = () => cambiarActividadU3('ortonormal');

  let origenDragU3 = null;

  function reordenarVectorU3(idxOrigen, idxDestino) {
    if (idxOrigen === null || idxDestino === null || idxOrigen === idxDestino) return;
    const [movido] = vectoresS.splice(idxOrigen, 1);
    vectoresS.splice(idxDestino, 0, movido);
    errorEl.hidden = true;
    renderizarVectores();
  }

  function vincularDragTarjetaU3(card, idxVector) {
    card.draggable = true;
    card.dataset.dragIdx = String(idxVector);

    card.addEventListener('dragstart', e => {
      origenDragU3 = idxVector;
      card.classList.add('arrastrando-vector');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(idxVector));
      }
    });

    card.addEventListener('dragend', () => {
      origenDragU3 = null;
      zonaVectores.querySelectorAll('.u2-vector-card').forEach(c => {
        c.classList.remove('arrastrando-vector', 'destino-valido');
      });
    });

    card.addEventListener('dragover', e => {
      if (origenDragU3 === null) return;
      e.preventDefault();
      if (origenDragU3 === idxVector) return;
      card.classList.add('destino-valido');
    });

    card.addEventListener('dragleave', e => {
      if (!card.contains(e.relatedTarget)) {
        card.classList.remove('destino-valido');
      }
    });

    card.addEventListener('drop', e => {
      e.preventDefault();
      e.stopPropagation();
      card.classList.remove('destino-valido');
      reordenarVectorU3(origenDragU3, idxVector);
      origenDragU3 = null;
    });

    const cabecera = card.querySelector('.u2-vector-cabecera-drag');
    if (cabecera) {
      cabecera.addEventListener('touchstart', () => {
        origenDragU3 = idxVector;
        card.classList.add('arrastrando-vector');
      }, { passive: true });

      cabecera.addEventListener('touchmove', e => {
        if (origenDragU3 === null || !e.touches[0]) return;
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
          reordenarVectorU3(origenDragU3, Number(bajoDedo.dataset.dragIdx));
        }
        origenDragU3 = null;
      });
    }
  }

  function crearTarjetaVector(nombre, datos, idxVector, esResultado = false, normaSq = null) {
    const card = document.createElement('div');
    card.className = 'u2-vector-card' + (esResultado ? ' u3-vector-ortogonal' : '');

    if (esResultado) {
      const etiqueta = document.createElement('span');
      etiqueta.className = 'u2-vector-nombre';
      etiqueta.textContent = nombre;
      card.append(etiqueta);
    } else {
      const cabecera = document.createElement('div');
      cabecera.className = 'u2-vector-cabecera-drag';
      cabecera.title = 'Arrastra para cambiar el orden en Gram-Schmidt';

      const grip = document.createElement('span');
      grip.className = 'u2-drag-grip';
      grip.setAttribute('aria-hidden', 'true');
      grip.textContent = '⋮⋮';

      const etiqueta = document.createElement('span');
      etiqueta.className = 'u2-vector-nombre';
      etiqueta.textContent = nombre;

      cabecera.append(grip, etiqueta);
      card.append(cabecera);
    }

    const corchetes = document.createElement('div');
    corchetes.className = 'u2-vector-corchetes';

    datos.forEach((val, compIdx) => {
      if (esResultado) {
        const celda = document.createElement('span');
        celda.className = 'valor-matriz';
        if (normaSq) {
          celda.append(normalizarComponenteVisual(val, normaSq));
        } else {
          celda.append(fraccionVisual(val));
        }
        corchetes.append(celda);
      } else {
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
        celda.addEventListener('click', () => editarComponente(idxVector, compIdx, celda));
        corchetes.append(celda);
      }
    });

    card.append(corchetes);
    if (!esResultado) vincularDragTarjetaU3(card, idxVector);
    return card;
  }

  function editarComponente(idxVector, compIdx, boton) {
    const arreglo = vectoresS[idxVector];
    window.EditorVectores.editar(boton, zonaVectores, arreglo[compIdx], valor => {
      arreglo[compIdx] = valor; errorEl.hidden = true;
    }, renderizarVectores, mostrarError);
  }

  function renderizarVectores() {
    resultadoEl.hidden = true;
    baseParaNormalizar = null;
    document.getElementById('u3-usar-ortogonal').hidden = true;
    zonaVectores.replaceChildren();

    const bloqueS = document.createElement('div');
    bloqueS.className = 'u2-bloque-conjunto';
    const tituloS = document.createElement('span');
    tituloS.className = 'u2-etiqueta-conjunto';
    tituloS.textContent = `Conjunto de entrada S = {α₁, …, α${numVectores}}`;
    bloqueS.append(tituloS);

    const filaS = document.createElement('div');
    filaS.className = 'u2-fila-vectores';
    for (let v = 0; v < numVectores; v++) {
      filaS.append(crearTarjetaVector(`α${v + 1}`, vectoresS[v], v, false));
    }
    bloqueS.append(filaS);
    zonaVectores.append(bloqueS);

    document.getElementById('u3-dimensiones').textContent =
      `${numVectores} ${numVectores === 1 ? 'vector' : 'vectores'} · ℝ${dimension}`;
    document.getElementById('u3-agregar-vector').disabled = numVectores >= window.col_max - 1;
    document.getElementById('u3-quitar-vector').disabled = numVectores <= 1;
    document.getElementById('u3-agregar-comp').disabled = dimension >= Math.min(window.fila_max, window.col_max - 1);
    document.getElementById('u3-quitar-comp').disabled = dimension <= 1;
  }

  document.getElementById('u3-agregar-vector').onclick = () => {
    if (numVectores >= window.col_max - 1) return;
    vectoresS.push(Array(dimension).fill('0'));
    numVectores++;
    renderizarVectores();
  };

  document.getElementById('u3-quitar-vector').onclick = () => {
    if (numVectores <= 1) return;
    vectoresS.pop();
    numVectores--;
    renderizarVectores();
  };

  document.getElementById('u3-agregar-comp').onclick = () => {
    if (dimension >= Math.min(window.fila_max, window.col_max - 1)) return;
    vectoresS.forEach(v => v.push('0'));
    dimension++;
    renderizarVectores();
  };

  document.getElementById('u3-quitar-comp').onclick = () => {
    if (dimension <= 1) return;
    vectoresS.forEach(v => v.pop());
    dimension--;
    renderizarVectores();
  };

  document.getElementById('u3-limpiar').onclick = () => {
    numVectores = 3;
    dimension = 3;
    vectoresS = Array.from({ length: numVectores }, () => Array(dimension).fill('0'));
    errorEl.hidden = true;
    renderizarVectores();
  };

  function mostrarError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
  }

  document.getElementById('u3-usar-ortogonal').onclick = () => {
    if (!baseParaNormalizar) return;
    vectoresS = baseParaNormalizar.map(v => v.map(x => x.aTexto()));
    numVectores = vectoresS.length;
    cambiarActividadU3('ortonormal');
    renderizarVectores();
    document.getElementById('u3-calcular').onclick();
  };
window.Unidad3UI = {recibirBase(base){
    vectoresS=base.map(v=>v.slice());numVectores=vectoresS.length;dimension=vectoresS[0].length;
    cambiarActividadU3('ortogonal');renderizarVectores();document.getElementById('u3-calcular').onclick();
  }};

  // Drag & Drop de archivos (.txt, .csv, .xlsx, .xls) sobre el panel de Unidad 3
  async function cargarArchivoVectoresU3(archivo) {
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
      errorEl.hidden = true;
      renderizarVectores();
      if (carga.errores && carga.errores.length) mostrarError(window.ImportarMatriz.aviso(carga.errores));
    } catch (err) {
      mostrarError(err.message);
    }
  }

  const btnSubirU3 = document.getElementById('u3-btn-subir');
  const inputArchivoU3 = document.getElementById('u3-input-archivo');
  if (btnSubirU3 && inputArchivoU3) {
    btnSubirU3.addEventListener('click', () => {
      inputArchivoU3.value = '';
      inputArchivoU3.click();
    });
    inputArchivoU3.addEventListener('change', async () => {
      if (inputArchivoU3.files && inputArchivoU3.files[0]) {
        await cargarArchivoVectoresU3(inputArchivoU3.files[0]);
      }
    });
  }

  if (panelU3 && window.ImportarMatriz) {
    let profundidadDragU3 = 0;

    const esArrastreDeArchivoU3 = e =>
      origenDragU3 === null && e.dataTransfer && e.dataTransfer.types && e.dataTransfer.types.indexOf('Files') !== -1;

    panelU3.addEventListener('dragenter', e => {
      if (!esArrastreDeArchivoU3(e)) return;
      e.preventDefault();
      profundidadDragU3++;
      if (profundidadDragU3 === 1) panelU3.classList.add('arrastrando');
    });

    panelU3.addEventListener('dragover', e => {
      if (!esArrastreDeArchivoU3(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    });

    panelU3.addEventListener('dragleave', e => {
      if (!esArrastreDeArchivoU3(e)) return;
      profundidadDragU3 = Math.max(0, profundidadDragU3 - 1);
      if (profundidadDragU3 === 0) panelU3.classList.remove('arrastrando');
    });

    panelU3.addEventListener('drop', async e => {
      profundidadDragU3 = 0;
      panelU3.classList.remove('arrastrando');
      if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
      e.preventDefault();
      e.stopPropagation();

      if (e.dataTransfer.files.length !== 1) {
        mostrarError('Carga un solo archivo de vectores a la vez.');
        return;
      }
      await cargarArchivoVectoresU3(e.dataTransfer.files[0]);
    });
  }

  document.getElementById('u3-calcular').onclick = () => {
    errorEl.hidden = true;
    try {
      const completa = actividad === 'ortonormal';
      const r = completa ? window.Unidad3.normalizar(vectoresS) : window.Unidad3.analizar(vectoresS);
      const base = r.ortogonales;
      pipelineEl.hidden = true;
      propiedadesBoxEl.hidden = !completa;
      baseParaNormalizar = !completa && base.length ? base : null;
      document.getElementById('u3-usar-ortogonal').hidden = !baseParaNormalizar;
      veredictoEl.textContent = completa
        ? `Base ortonormal del espacio generado · dimensión ${r.dimension} en ℝ${dimension}`
        : base.length ? `Base ortogonal del espacio generado ⟨S⟩ · dimensión ${r.dimension}` : 'Espacio generado {0}: su base es el conjunto vacío ∅.';
      baseVectoresEl.replaceChildren();
      const fila = document.createElement('div'); fila.className = 'u2-fila-vectores';
      base.forEach((v, i) => fila.append(crearTarjetaVector(`${completa ? 'v' : 'u'}${i + 1}`, v, i, true, completa ? r.normasCuadradas[i] : null)));
      baseVectoresEl.append(fila);
      propiedadesEl.replaceChildren();
      if (completa) {
        for (const texto of [`✓ Base del espacio generado: ${r.dimension} vectores independientes.`, '✓ Ortogonales: los productos punto entre vectores distintos son cero.', '✓ Unitarios: al dividir por su norma, cada norma al cuadrado es uno.']) {
          const p = document.createElement('p'); p.textContent = texto; propiedadesEl.append(p);
        }
      }
      verificacionEl.replaceChildren();
      const p = document.createElement('p');
      p.textContent = base.length > 1
        ? 'Se comprobaron todos los productos punto entre pares: son cero.'
        : base.length === 1 ? 'Un vector no nulo forma una base ortogonal de su recta.' : 'No hay vectores que normalizar.';
      verificacionEl.append(p);
      resultadoEl.hidden = false;
    } catch (err) { mostrarError(err.message); resultadoEl.hidden = true; }
  };
})();
