(() => {
  const $ = id => document.getElementById(id);
  const ayuda = $('modal-ayuda');
  const svgNS = 'http://www.w3.org/2000/svg';
  const valores = ['1', '1', '0', '3', '0', '1', '1', '2', '1', '0', '1', '3'];
  const celdas = valores.map((valor, i) => {
    const x = 48 + (i % 4) * 85, y = 77 + Math.floor(i / 4) * 56;
    const rect = document.createElementNS(svgNS, 'rect');
    Object.entries({x, y, width: 68, height: 44, rx: 7, fill: 'white', stroke: '#cbd0d8'}).forEach(([k,v]) => rect.setAttribute(k,v));
    const texto = document.createElementNS(svgNS, 'text');
    texto.setAttribute('x', x + 34); texto.setAttribute('y', y + 28); texto.setAttribute('text-anchor', 'middle');
    $('demo-celdas').append(rect, texto);
    return {texto, x, y, valor};
  });
  function svgElemento(tipo, atributos, padre, texto) {
    const el = document.createElementNS(svgNS, tipo);
    Object.entries(atributos).forEach(([k,v]) => el.setAttribute(k,v));
    if (texto !== undefined) el.textContent = texto;
    padre.append(el); return el;
  }
  const rejilla = [];
  for (let fila = 0; fila < 4; fila++) {
    for (let col = 0; col < 5; col++) {
      const grupo = svgElemento('g', {}, $('demo-rejilla'));
      svgElemento('rect', {width: 47, height: 30, rx: 5, fill: 'white', stroke: '#cbd0d8'}, grupo);
      svgElemento('text', {x: 23.5, y: 21, 'text-anchor': 'middle'}, grupo, '0');
      if (col === 4) svgElemento('path', {d: 'M-5 -3 V33', stroke: '#252a34'}, grupo);
      rejilla.push({grupo, fila, col});
    }
  }
  const botonesDimension = ['+ Fila', '+ Columna', '− Fila', '− Columna'].map((texto, i) => {
    const grupo = svgElemento('g', {}, $('demo-botones-dimension'));
    const rect = svgElemento('rect', {x: 410, y: 78 + i * 43, width: 149, height: 34, rx: 7, fill: 'white', stroke: '#cbd0d8'}, grupo);
    svgElemento('text', {x: 484, y: 100 + i * 43, 'text-anchor': 'middle'}, grupo, texto);
    return rect;
  });
  const pasos = [
    ['Fracciones, así de fácil', 'Escribe 1/2. Al salir de la celda, se verá como una fracción.'],
    ['También π y Euler', 'Usa pi, e o euler, solos o en expresiones como 2pi.'],
    ['Una matriz a tu medida', 'Añade o quita filas y columnas con los botones + y −.'],
    ['Escribe tu sistema', 'Una fila por ecuación. La última columna es b; Tab avanza.'],
    ['Resuelve con un clic', 'Pulsa Resolver para calcular tu sistema.'],
    ['Encuentra tu solución', 'Verás si hay una solución, infinitas o ninguna.']
  ];
  let tiempo = 0, anterior = null, reproduciendo = false, frame = null, pasoActual = -1;
  const duracion = 40000;
  const suave = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  function dibujar() {
    const t = Math.max(0, tiempo - 22000);
    const paso = tiempo < 6000 ? 0 : tiempo < 12000 ? 1 : tiempo < 22000 ? 2 : t < 10000 ? 3 : t < 13500 ? 4 : 5;
    if (paso !== pasoActual) {
      pasoActual = paso;
      $('titulo-paso').textContent = pasos[paso][0]; $('texto-paso').textContent = pasos[paso][1];
      $('contador-paso').textContent = `${paso + 1} / 6`;
      [...$('indicadores-recorrido').children].forEach((el,i)=>el.classList.toggle('activo',i===paso));
    }
    let x = 390, y = 265;
    const indice = Math.min(11, Math.max(0, Math.floor((t - 500) / 750)));
    const destino = celdas[indice], origen = indice ? celdas[indice - 1] : {x: 370, y: 235};
    const fase = (t - 500 - indice * 750) / 750;
    const movimiento = suave(fase / .42);
    x = origen.x + 40 + (destino.x - origen.x) * movimiento;
    y = origen.y + 25 + (destino.y - origen.y) * movimiento;
    celdas.forEach((c, i) => { c.texto.textContent = t > 500 + i * 750 + 420 ? c.valor : '0'; });
    $('demo-foco').setAttribute('x', destino.x); $('demo-foco').setAttribute('y', destino.y);
    $('demo-foco').style.opacity = t < 9750 && fase > .4 ? '1' : '0';
    let clic = t < 9750 ? Math.max(0, 1 - Math.abs(fase - .5) * 8) : 0;
    if (t >= 10000) {
      const m = suave((t - 10000) / 1000);
      x = 343 + (114 - 343) * m; y = 214 + (276 - 214) * m;
      clic = Math.max(0, 1 - Math.abs(t - 11700) / 300);
    }
    $('demo-cursor').setAttribute('transform', `translate(${x} ${y})`);
    $('demo-clic').style.opacity = clic;
    $('demo-clic').setAttribute('r', 10 + (1 - clic) * 12);
    $('demo-resolver').setAttribute('transform', `translate(${204 * clic * .025} ${276 * clic * .025}) scale(${1 - clic * .025})`);
    const revelation = suave((t - 13500) / 650);
    $('demo-editor').style.opacity = 1 - revelation;
    $('demo-resolver').style.opacity = 1 - revelation;
    $('demo-cursor').style.opacity = 1 - revelation;
    $('demo-respuesta').style.opacity = revelation;
    $('demo-respuesta').setAttribute('transform', `translate(0 ${(1 - revelation) * 14})`);
    [...$('demo-soluciones').children].forEach((el, i) => { el.style.opacity = suave((t - 14000 - i * 350) / 500); });
    $('demo-leyenda').textContent = paso === 3 ? 'Escribe los valores · Tab para avanzar' : paso === 4 ? (t > 11800 ? 'Calculando con fracciones exactas…' : 'Todo listo. Resolvamos el sistema.') : 'Sustituye los valores para comprobar las ecuaciones';
    if (tiempo < 22000) {
      $('demo-editor').style.opacity = '0'; $('demo-resolver').style.opacity = '0'; $('demo-respuesta').style.opacity = '0';
    }
    ['demo-fracciones', 'demo-constantes', 'demo-dimensiones'].forEach((id, i) => { $(id).style.opacity = paso === i ? '1' : '0'; });
    if (paso === 0) {
      const escrito = Math.max(0, Math.min(3, Math.floor((tiempo - 900) / 550)));
      $('demo-fraccion-texto').textContent = '1/2'.slice(0, escrito);
      const aparece = suave((tiempo - 3000) / 750);
      $('demo-fraccion-bonita').style.opacity = aparece;
      $('demo-fraccion-bonita').setAttribute('transform', `translate(0 ${(1 - aparece) * 12})`);
      x = 145 + (365 - 145) * suave((tiempo - 2600) / 800); y = 175 + 44 * suave((tiempo - 2600) / 800);
      $('demo-cursor').style.opacity = '1';
      $('demo-clic').style.opacity = Math.max(0, 1 - Math.abs(tiempo - 800) / 250);
      $('demo-leyenda').textContent = 'Escribe 1/2 → sal de la celda → aparece la fracción';
    }
    if (paso === 1) {
      const local = tiempo - 6000;
      const texto = local < 3200 ? 'euler' : '2pi';
      $('demo-constante-texto').textContent = texto.slice(0, Math.max(0, Math.floor((local % 3200 - 300) / 300)));
      $('demo-constante-valor').style.opacity = suave((local - 1600) / 600);
      x = 180; y = 159; $('demo-cursor').style.opacity = '1'; $('demo-clic').style.opacity = '0';
      $('demo-leyenda').textContent = 'π y Euler: aproximados a 4 decimales';
    }
    if (paso === 2) {
      const local = tiempo - 12000, fase = Math.min(3, Math.floor(local / 2500));
      const progreso = suave((local % 2500 - 750) / 650);
      const extraFila = fase === 0 ? progreso : fase === 1 ? 1 : fase === 2 ? 1 - progreso : 0;
      const extraColumna = fase === 0 ? 0 : fase < 3 ? (fase === 1 ? progreso : 1) : 1 - progreso;
      rejilla.forEach(({grupo, fila, col}) => {
        const columna = col === 4 ? 3 + extraColumna : col;
        grupo.setAttribute('transform', `translate(${55 + columna * 60} ${85 + fila * 37})`);
        grupo.style.opacity = (fila === 3 ? extraFila : 1) * (col === 3 ? extraColumna : 1);
      });
      const derecha = 55 + (3 + extraColumna) * 60 + 55;
      const abajo = 85 + (2 + extraFila) * 37 + 35;
      $('demo-corchetes-dimension').setAttribute('d', `M47 80 H40 V${abajo} H47 M${derecha-7} 80 H${derecha} V${abajo} H${derecha-7}`);
      botonesDimension.forEach((rect, i) => { rect.setAttribute('fill', i === fase ? '#e4ecff' : 'white'); rect.setAttribute('stroke', i === fase ? '#4773e8' : '#cbd0d8'); });
      const desde = fase === 0 ? 240 : 95 + (fase - 1) * 43;
      x = 490; y = desde + (95 + fase * 43 - desde) * suave((local % 2500) / 700);
      $('demo-clic').style.opacity = Math.max(0, 1 - Math.abs(local % 2500 - 750) / 250);
      $('demo-cursor').style.opacity = '1';
      $('demo-tamano').textContent = `${3 + Math.round(extraFila)} filas · ${3 + Math.round(extraColumna)} columnas`;
      $('demo-leyenda').textContent = ['Añade una fila', 'Añade una columna', 'Quita la última fila', 'Quita la última columna'][fase];
    }
    if (paso === 3 || paso === 4) x += 90;
    $('demo-cursor').setAttribute('transform', `translate(${x} ${y})`);
    $('progreso-guia').style.width = `${tiempo / duracion * 100}%`;
  }
  function animar(ahora) {
    if (!reproduciendo) return;
    if (anterior !== null) tiempo = Math.min(duracion, tiempo + Math.min(ahora - anterior, 100));
    anterior = ahora; dibujar();
    if (tiempo >= duracion) { reproducir(false); return; }
    frame = requestAnimationFrame(animar);
  }
  function reproducir(valor) {
    reproduciendo = valor; anterior = null; cancelAnimationFrame(frame);
    $('animar-ayuda').textContent = valor ? 'Pausar' : tiempo >= duracion ? 'Repetir' : 'Reproducir';
    $('animar-ayuda').setAttribute('aria-label', valor ? 'Pausar recorrido' : 'Reproducir recorrido');
    if (valor) frame = requestAnimationFrame(animar);
  }
  function mostrarTema(tema) {
    const carga = tema === 'archivo', grafica = tema === 'graficas';
    $('guia-graficas').hidden=!grafica;
    $('ayuda-graficas').setAttribute('aria-pressed',String(grafica));
    window.GuiaGraficas.detener();
    $('recorrido-calculadora').hidden = carga||grafica;
    $('guia-archivo').hidden = !carga;
    $('ayuda-calculadora').setAttribute('aria-pressed', String(!carga&&!grafica));
    $('ayuda-carga').setAttribute('aria-pressed', String(carga));
    if(grafica){reproducir(false);window.GuiaImportacion.detener();window.GuiaGraficas.iniciar();}
    else if (carga) { reproducir(false); window.GuiaImportacion.iniciar(); }
    else { window.GuiaImportacion.detener(); dibujar(); reproducir(!matchMedia('(prefers-reduced-motion: reduce)').matches); }
  }
  function abrirRecorrido() {
    tiempo = 0; pasoActual = -1; ayuda.showModal(); mostrarTema('calculadora');
  }
  window.AyudaTlato = {mostrar: mostrarTema};
  $('ayuda-calculadora').onclick = () => mostrarTema('calculadora');
  $('ayuda-graficas').onclick = () => mostrarTema('graficas');
  $('ayuda-carga').onclick = () => mostrarTema('archivo');
  $('como-usar').onclick = abrirRecorrido;
  $('cerrar-ayuda').onclick = () => ayuda.close();
  $('empezar-calculadora').onclick = () => { ayuda.close(); document.querySelector('#matriz .celda')?.focus(); };
  $('animar-ayuda').onclick = () => { if (tiempo >= duracion) tiempo = 0; reproducir(!reproduciendo); };
  function ir(delta) { const paso = (pasoActual + delta + 6) % 6; tiempo = [3800, 8500, 13200, 22000, 32500, 37500][paso]; anterior = null; dibujar(); }
  $('siguiente-ayuda').onclick = () => ir(1);
  $('anterior-ayuda').onclick = () => ir(-1);
  ayuda.addEventListener('close', () => {
    window.GuiaGraficas.detener();
    reproducir(false);
    try { localStorage.setItem('tlato-recorrido-visto', '1'); } catch { /* El recorrido manual sigue disponible. */ }
  });
  document.addEventListener('visibilitychange', () => { anterior = null; });
  let visto = false;
  try { visto = localStorage.getItem('tlato-recorrido-visto') === '1'; } catch { /* Primera visita sin almacenamiento disponible. */ }
  if (!visto) abrirRecorrido();
})();
