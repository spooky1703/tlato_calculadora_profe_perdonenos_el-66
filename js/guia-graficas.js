(() => {
  const $=id=>document.getElementById(id),canvas=$('demo-graficas'),ctx=canvas.getContext('2d');
  let tiempo=0,previo=null,frame=null,activo=false;
  function dibujar(){
    const fase=Math.min(3,Math.floor(tiempo/3500));
    const giro=tiempo>10500?(tiempo-10500)/3500*.8:0;
    const p=(x,y)=>[290+(x*Math.cos(giro)-y*Math.sin(giro))*75,235-(x*Math.sin(giro)+y*Math.cos(giro))*65];
    ctx.clearRect(0,0,620,300);ctx.fillStyle='#f4f8fb';ctx.fillRect(0,0,620,300);
    function flecha(a,b,color,texto){
      const u=p(...a),v=p(...b),ang=Math.atan2(v[1]-u[1],v[0]-u[0]);
      ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(...u);ctx.lineTo(...v);ctx.stroke();
      if(Math.hypot(v[0]-u[0],v[1]-u[1])>3){ctx.beginPath();ctx.moveTo(...v);ctx.lineTo(v[0]-9*Math.cos(ang-.4),v[1]-9*Math.sin(ang-.4));ctx.lineTo(v[0]-9*Math.cos(ang+.4),v[1]-9*Math.sin(ang+.4));ctx.closePath();ctx.fill();}
      const etiqueta=texto.startsWith('c')?[(u[0]+v[0])/2,(u[1]+v[1])/2]:v;
      ctx.font='16px system-ui';ctx.fillText(texto,etiqueta[0]+8,etiqueta[1]-8);
    }
    ctx.font='bold 18px system-ui';ctx.fillStyle='#0a4174';ctx.fillText('Ver gráfica',24,36);
    if(fase===0){ctx.strokeStyle='#0a4174';ctx.strokeRect(14,10,150,40);}
    if(fase===1){flecha([0,0],[2,0],'#8747a0','α₁');flecha([0,0],[0,2],'#8747a0','α₂');}
    if(fase>=1)flecha([0,0],[2,2],'#145da0','γ');
    if(fase>=2){
      const t=Math.min(2,(tiempo-7000)/1400);
      flecha([0,0],[2*Math.min(1,t),0],'#23845b','c₁α₁');
      if(t>1)flecha([2,0],[2,2*(t-1)],'#23845b','c₂α₂');
    }
    $('texto-guia-graficas').textContent=['Pulsa «Ver gráfica» después de comprobar pertenencia.','Morado: tus vectores. Azul: γ pertenece al espacio generado.','Activa «Mostrar recorrido»: suma los desplazamientos verdes hasta γ.','Arrastra para girar. Usa + y − para ajustar la vista.'][fase];
  }
  function parar(){activo=false;cancelAnimationFrame(frame);previo=null;$('pausa-guia-graficas').textContent='Reproducir';}
  function animar(ahora){if(!activo)return;if(previo!==null)tiempo=Math.min(14000,tiempo+Math.min(100,ahora-previo));previo=ahora;dibujar();if(tiempo>=14000)parar();else frame=requestAnimationFrame(animar);}
  function reproducir(){activo=true;previo=null;$('pausa-guia-graficas').textContent='Pausar';frame=requestAnimationFrame(animar);}
  function iniciar(){parar();tiempo=matchMedia('(prefers-reduced-motion: reduce)').matches?10500:0;dibujar();if(!tiempo)reproducir();}
  $('pausa-guia-graficas').onclick=()=>{if(activo)parar();else{if(tiempo>=14000)tiempo=0;reproducir();}};
  $('repetir-guia-graficas').onclick=iniciar;
  window.GuiaGraficas={iniciar,detener:parar};
})();
