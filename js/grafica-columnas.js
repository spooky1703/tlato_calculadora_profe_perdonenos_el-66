(function(global) {
  const E=global.EspacioColumnas, $=id=>document.getElementById(id);
  const modal=$('modal-columnas'),canvas=$('grafica-columnas'),ctx=canvas.getContext('2d');
  const colores=['#8747a0','#ae601b','#285b40','#606875'];
  let modeloSistema=null,modoVectores=false;
  const nombreVector=j=>(modoVectores?'α':'𝛾')+sub(j+1);
  const nombreDestino=()=>modoVectores?'γ':'b';
  const colorVector=j=>modoVectores?colores[0]:colores[j%colores.length];
  let modelo=null,limite=5,azimut=-2.18,elevacion=-.38,arrastre=null;
  const numero=v=>v.map(E.numero);
  const sub=n=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
  const corto=n=>Number(n.toPrecision(4)).toString();
  let etiquetas=[],encuadre=null,limiteAjuste=5;
  const posicionesEtiquetas=new Map();
  function proyectar(v) {
    const a=v[0]*Math.cos(azimut)-v[1]*Math.sin(azimut);
    const b=v[0]*Math.sin(azimut)+v[1]*Math.cos(azimut);
    return [(encuadre?encuadre.x:canvas.width/2)+a*unidad(),(encuadre?encuadre.y:canvas.height/2)+(b*Math.sin(elevacion)-v[2]*Math.cos(elevacion))*unidad()];
  }
  function unidad(){return encuadre?encuadre.escala:Math.min(canvas.width,canvas.height)*.28/limite;}
  function encuadrarVectores() {
    encuadre=null;
    if(!modoVectores)return;
    const vectores=[[0,0,0],numero(modelo.b)];
    if($('ver-columnas').checked)modelo.columnas.forEach(v=>vectores.push(numero(v)));
    if($('ver-combinacion').checked)modelo.camino.forEach(p=>vectores.push(numero(p.fin)));
    const puntos=vectores.map(v=>{
      const a=v[0]*Math.cos(azimut)-v[1]*Math.sin(azimut),b=v[0]*Math.sin(azimut)+v[1]*Math.cos(azimut);
      return [a,b*Math.sin(elevacion)-v[2]*Math.cos(elevacion)];
    });
    const xs=puntos.map(p=>p[0]),ys=puntos.map(p=>p[1]);
    const minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);
    const escala=Math.min((canvas.width-130)/Math.max(maxx-minx,limiteAjuste*.25),(canvas.height-140)/Math.max(maxy-miny,limiteAjuste*.25))*limiteAjuste/limite;
    encuadre={escala,x:canvas.width/2-(minx+maxx)*escala/2,y:canvas.height/2+20-(miny+maxy)*escala/2};
  }
  function linea(a,b,color,ancho=1) {
    const p=proyectar(a),q=proyectar(b);ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.strokeStyle=color;ctx.lineWidth=ancho;ctx.stroke();
  }
  function rotulo(v,texto,color) {etiquetas.push({p:proyectar(v),texto,color});}
  function dibujarEtiquetas() {
    const cajas=[];ctx.font='14px system-ui';
    for(const {p,texto,color} of etiquetas) {
      const w=ctx.measureText(texto).width+12,h=24;
      let x=0,y=0;
      for(let candidato=0;candidato<37;candidato++) {
        const intento=candidato===0?(posicionesEtiquetas.get(texto)||0):candidato-1;
        const angulo=intento*Math.PI/4,distancia=14+Math.floor(intento/8)*24;
        x=Math.max(4,Math.min(canvas.width-w-4,p[0]+Math.cos(angulo)*distancia));
        y=Math.max(48,Math.min(canvas.height-h-(modoVectores?44:4),p[1]+Math.sin(angulo)*distancia-h));
        if(!cajas.some(c=>x<c.x+c.w+3&&x+w+3>c.x&&y<c.y+c.h+3&&y+h+3>c.y)){posicionesEtiquetas.set(texto,intento);break;}
      }
      cajas.push({x,y,w,h});
      ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(x+w/2,y+h/2);ctx.strokeStyle=color+'80';ctx.lineWidth=1;ctx.stroke();
      ctx.beginPath();ctx.arc(p[0],p[1],2.5,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.94)';ctx.fillRect(x,y,w,h);
      ctx.fillStyle=color;ctx.fillText(texto,x+6,y+17);
    }
  }
  function flecha(v,color,nombre) {
    const recorte=E.extremo(v,limite),fin=numero(recorte.punto);
    linea([0,0,0],fin,color,3);
    const p=proyectar([0,0,0]),q=proyectar(fin),angulo=Math.atan2(q[1]-p[1],q[0]-p[0]);
    if(Math.hypot(q[0]-p[0],q[1]-p[1])>2) {
      ctx.beginPath();ctx.moveTo(...q);ctx.lineTo(q[0]-10*Math.cos(angulo-.4),q[1]-10*Math.sin(angulo-.4));ctx.lineTo(q[0]-10*Math.cos(angulo+.4),q[1]-10*Math.sin(angulo+.4));ctx.closePath();ctx.fillStyle=color;ctx.fill();
    }
    if(nombre===nombreDestino()){ctx.beginPath();ctx.arc(...q,6,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();}
    rotulo(fin,nombre+(recorte.fuera?' ↗':''),color);
    return recorte.fuera;
  }
  function dibujar() {
    try { dibujarContenido(); } catch(e) { informarError(e); }
  }
  function informarError(e) {
    if(modal.open)modal.close();
    arrastre=null;
    const error=$(modoVectores?'u2-error':'error-grafica');error.textContent=e.message;error.hidden=false;
  }
  function ajustarEscala() {
    try { limite=E.escala(modelo,$('ver-combinacion').checked);limiteAjuste=limite;dibujar(); } catch(e) { informarError(e); }
  }
  function dibujarContenido() {
    if(!modelo||!modal.open)return;
    canvas.width=Math.max(280,Math.round(canvas.getBoundingClientRect().width));canvas.height=420;
    ctx.clearRect(0,0,canvas.width,canvas.height);etiquetas=[];encuadrarVectores();
    const pts=E.figura(modelo,limite).map(numero);
    if(modelo.dimension===2) {
      // Ordenar el contorno proyectado para rellenar un único plano.
      const pantalla=pts.map(proyectar),cx=pantalla.reduce((s,p)=>s+p[0],0)/pantalla.length,cy=pantalla.reduce((s,p)=>s+p[1],0)/pantalla.length;
      pantalla.sort((a,b)=>Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx));
      ctx.beginPath();pantalla.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle='#389b8a25';ctx.fill();ctx.strokeStyle='#278777';ctx.lineWidth=2;ctx.stroke();
    }
    // El borde gris solo delimita la ventana; no representa el espacio generado.
    const caja=Array.from({length:8},(_,k)=>[0,1,2].map(j=>(k>>j)&1?limite:-limite));
    if(!modoVectores)for(let i=0;i<8;i++)for(let j=0;j<3;j++)if(!(i&(1<<j)))linea(caja[i],caja[i|(1<<j)],'#9ca6ad70',1);
    if(modelo.dimension===1)linea(pts[0],pts[1],'#278777',7);
    for(let i=0;i<3;i++) {
      const a=[0,0,0],b=[0,0,0];a[i]=-limite;b[i]=limite;
      if(modoVectores){
        const fin=b.map(v=>v*.45);linea(a.map(v=>v*.45),fin,'#78909e45',1);
        const q=proyectar(fin);ctx.font='12px system-ui';ctx.fillStyle='#667b8c';ctx.fillText(['x','y','z'][i],q[0]+4,q[1]-4);
      } else {linea(a,b,'#78909e',1);rotulo(b,['x','y','z'][i]+' '+corto(limite),'#334b61');rotulo(a,corto(-limite),'#667b8c');}
    }
    const origen=proyectar([0,0,0]);ctx.beginPath();ctx.arc(...origen,modelo.dimension===0?6:3,0,Math.PI*2);ctx.fillStyle=modelo.dimension===0?'#278777':'#78909e';ctx.fill();
    let fuera=false;
    if($('ver-combinacion').checked&&modelo.pertenece) {
      for(const paso of modelo.camino) {
        if(modelo.coeficientes[paso.indice].esCero())continue;
        const recorte=E.segmento(paso.inicio,paso.fin,limite);
        if(E.extremo(paso.fin,limite).fuera)fuera=true;
        if(recorte.length) {
          ctx.setLineDash([6,5]);linea(numero(recorte[0]),numero(recorte[1]),'#23845b',3);ctx.setLineDash([]);
          const fin=numero(recorte[1]),q=proyectar(fin);ctx.beginPath();ctx.arc(...q,3,0,Math.PI*2);ctx.fillStyle='#23845b';ctx.fill();
          const inicio=proyectar(numero(recorte[0])),angulo=Math.atan2(q[1]-inicio[1],q[0]-inicio[0]);
          if(Math.hypot(q[0]-inicio[0],q[1]-inicio[1])>2){ctx.beginPath();ctx.moveTo(...q);ctx.lineTo(q[0]-9*Math.cos(angulo-.4),q[1]-9*Math.sin(angulo-.4));ctx.lineTo(q[0]-9*Math.cos(angulo+.4),q[1]-9*Math.sin(angulo+.4));ctx.closePath();ctx.fill();}
          const etiqueta = modoVectores ? `c${sub(paso.indice+1)}${nombreVector(paso.indice)}` : `α${sub(paso.indice+1)}${nombreVector(paso.indice)}`;
          const centro = numero(recorte[0]).map((v,i)=>(v+fin[i])/2);
          rotulo(modoVectores?centro:fin,etiqueta,'#23845b');
        }
      }
    }
    if($('ver-columnas').checked)modelo.columnas.forEach((v,j)=>{fuera=flecha(v,colorVector(j),nombreVector(j))||fuera;});
    fuera=flecha(modelo.b,modelo.pertenece?'#145da0':'#c23838',nombreDestino())||fuera;
    dibujarEtiquetas();
    if(modoVectores){
      const texto=`Límite de dibujo: ±${corto(limite)} por eje`;
      ctx.font='12px system-ui';
      ctx.fillStyle='rgba(255,255,255,.9)';
      ctx.fillRect(10,canvas.height-34,ctx.measureText(texto).width+20,26);
      ctx.fillStyle='#496174';ctx.fillText(texto,20,canvas.height-17);
    }
    $('recorte-columnas').hidden=!fuera;
    $('escala-columnas').hidden=modoVectores;
    $('escala-columnas').textContent=`−${corto(limite)} a ${corto(limite)}`;
  }
  function vectorTexto(padre,v) {
    padre.append('(');v.forEach((x,i)=>{if(i)padre.append(', ');padre.append(global.FormatoMatematico.fraccion(x));});padre.append(')');
  }
  function abrir() {
    if(!modelo)return;
    posicionesEtiquetas.clear();
    $('titulo-columnas').textContent=modoVectores?'Combinación lineal y espacio generado':'Espacio generado por las columnas';
    $('nombre-columnas').textContent=modoVectores?'Mostrar vectores α':'Mostrar columnas 𝛾 de A';
    $('nombre-combinacion').textContent=modoVectores?'Mostrar recorrido hasta γ':'Mostrar combinación';
    $('colores-grafica').textContent=modoVectores?'Morado: α · Verde: recorrido y espacio generado · Azul o rojo: γ. Arrastra para girar.':'Gris: ventana de dibujo · Verde: espacio generado · Azul: b dentro · Rojo: b fuera. Arrastra para girar.';
    $('ver-combinacion').checked=false;$('control-combinacion').hidden=!modelo.pertenece;
    limite=E.escala(modelo);limiteAjuste=limite;azimut=-2.18;elevacion=-.38;$('ver-columnas').checked=true;
    const forma=['el origen','una recta','un plano','todo ℝ³'][modelo.dimension];
    $('descripcion-columnas').textContent=`Las columnas de A generan ${forma}. ${modelo.pertenece?'b pertenece a ese espacio: el sistema tiene '+(modelo.tipo==='unica'?'solución única.':'infinitas soluciones.'):'b queda fuera: el sistema no tiene solución.'}`;
    if(modoVectores)$('descripcion-columnas').textContent=`${modelo.pertenece?'γ pertenece al espacio generado':'γ no pertenece al espacio generado'} · ${forma}.`;
    $('nota-columnas').hidden=modoVectores;
    $('nota-columnas').textContent=`Aquí se representan vectores de ℝ${modelo.ambiente===1?'¹':modelo.ambiente===2?'²':'³'}, no los valores de las incógnitas.${modelo.ambiente<3?' Las coordenadas restantes se completan con cero.':''}`;
    const leyenda=$('leyenda-columnas');leyenda.replaceChildren();
    modelo.columnas.forEach((v,j)=>{const p=document.createElement('p');p.style.color=colorVector(j);p.append(`${nombreVector(j)} = `);vectorTexto(p,v);leyenda.append(p);});
    const b=document.createElement('p');b.append(nombreDestino()+' · vector objetivo = ');vectorTexto(b,modelo.b);leyenda.append(b);
    const formula=$('formula-columnas');formula.replaceChildren();formula.hidden=modelo.dimension!==2;
    if(modelo.normal) {
      formula.append('Normal del plano: n = '+nombreVector(modelo.indices[0])+' × '+nombreVector(modelo.indices[1])+' = ');vectorTexto(formula,modelo.normal);
      const p=document.createElement('p');
      modelo.normal.forEach((v,i)=>{if(i)p.append(' + ');p.append('(',global.FormatoMatematico.fraccion(v),')'+['x','y','z'][i]);});p.append(' = 0');formula.append(p);
      const q=document.createElement('p');q.append('n · '+nombreDestino()+' = ',global.FormatoMatematico.fraccion(modelo.comprobacion),modelo.pertenece?' → está en el plano.':' → está fuera del plano.');formula.append(q);
    }
    const cuenta=$('cuenta-combinacion');cuenta.replaceChildren();
    if(modelo.pertenece) {
      const titulo=document.createElement('p');titulo.textContent=modelo.tipo==='infinitas'?'Una combinación posible (coeficientes libres en cero):':'Combinación que produce '+nombreDestino()+':';cuenta.append(titulo);
      const expresion=document.createElement('p'),numerica=document.createElement('p');
      modelo.coeficientes.forEach((a,j)=>{
        if(j){expresion.append(' + ');numerica.append(' + ');}
        expresion.append('(',global.FormatoMatematico.fraccion(a),`)${nombreVector(j)}`);
        numerica.append('(',global.FormatoMatematico.fraccion(a),') · ');vectorTexto(numerica,modelo.columnas[j]);
      });
      expresion.append(' = '+nombreDestino());numerica.append(' = ');vectorTexto(numerica,modelo.b);cuenta.append(expresion,numerica);
      const nota=document.createElement('p');nota.textContent=modoVectores?'Los coeficientes c multiplican cada α. El recorrido suma esos desplazamientos, punta con cola, desde el origen hasta γ.':'α son los coeficientes (las incógnitas del sistema); 𝛾 son las columnas de A. Los tramos punteados suman αᵢ𝛾ᵢ, punta a cola, hasta b.';cuenta.append(nota);
    } else cuenta.textContent='No existe una combinación de los vectores que produzca '+nombreDestino()+'.';
    modal.showModal();dibujar();
  }
  $('explicar-infinitas').onclick=()=>{try{modoVectores=false;modelo=modeloSistema;$('error-grafica').hidden=true;abrir();}catch(e){informarError(e);}};
  $('cerrar-columnas').onclick=()=>modal.close();
  $('ver-columnas').onchange=dibujar;
  $('ver-combinacion').onchange=()=>{if(modoVectores)$('ver-columnas').checked=!$('ver-combinacion').checked;ajustarEscala();};
  $('acercar-columnas').onclick=()=>{limite=Math.max(1e-100,limite/2);dibujar();};
  $('alejar-columnas').onclick=()=>{limite=Math.min(1e100,limite*2);dibujar();};
  $('reiniciar-columnas').onclick=()=>{azimut=-2.18;elevacion=-.38;ajustarEscala();};
  canvas.onpointerdown=e=>{arrastre=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(!arrastre)return;azimut+=(e.clientX-arrastre[0])*.01;elevacion=Math.max(-1.4,Math.min(1.4,elevacion+(e.clientY-arrastre[1])*.01));arrastre=[e.clientX,e.clientY];dibujar();};
  canvas.onpointerup=canvas.onpointercancel=()=>{arrastre=null;};
  canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')azimut-=.1;if(e.key==='ArrowRight')azimut+=.1;if(e.key==='ArrowUp')elevacion=Math.max(-1.4,elevacion-.1);if(e.key==='ArrowDown')elevacion=Math.min(1.4,elevacion+.1);dibujar();};
  if(global.ResizeObserver)new ResizeObserver(dibujar).observe(canvas);
  global.GraficaColumnas={
    abrirVectores(original,n){
      modoVectores=true;
      try {modelo=E.crear(original,n);abrir();}catch(e){informarError(e);}
    },
    limpiar(){modelo=null;modeloSistema=null;$('explicar-infinitas').hidden=true;$('limite-grafica').hidden=true;$('error-grafica').hidden=true;if(modal.open)modal.close();},
    preparar(resultado,original,n){
      this.limpiar();
      if(original.length>3){$('limite-grafica').hidden=false;return;}
      modeloSistema=E.crear(original,n);modelo=modeloSistema;$('explicar-infinitas').hidden=false;
    }
  };
})(window);
