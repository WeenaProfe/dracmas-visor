/* Camino de niveles y avisos al estudiante cuando gana algo.
   Para saber qué es nuevo, este equipo recuerda lo último que se vio de cada ficha
   (bajo una huella del código, no el código mismo). */
const huella = codigo => {
  let h = 5381;
  for(const c of codigo) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return 'agoraVisto' + h.toString(36);
};

function estadoFicha(){
  const ganado = allMovements.filter(m => m.monto > 0).reduce((s, m) => s + m.monto, 0);
  const cartas = new Set();
  allMovements.forEach(m => {
    if(/\[VENDIDA\]/.test(m.motivo || '')) return;
    const nombre = extractCardName(m.motivo || '');
    if(nombre) cartas.add(nombre);
  });
  return {
    ganado,
    ids: allMovements.map(m => m.id),
    nivel: TITLES.indexOf(titleFor(ganado).current),
    logros: ACHIEVEMENTS.filter(a => a.check(cartas, allMovements, ganado)).map(a => a.label)
  };
}

function novedades(antes, ahora){
  const lista = [];
  if(ahora.nivel > antes.nivel){
    lista.push({ icono: TITLES[ahora.nivel].icon, texto: '¡Subiste de nivel! Ahora eres ' + TITLES[ahora.nivel].label });
  }
  const vistos = new Set(antes.ids);
  allMovements.filter(m => !vistos.has(m.id)).forEach(m => {
    const motivo = m.motivo || '';
    const carta = extractCardName(motivo);
    if(carta) lista.push({ icono: '🃏', texto: '¡Nueva carta: ' + carta + '!' });
    else if(m.monto > 0) lista.push({ icono: '🪙', texto: '¡Ganaste Ð' + m.monto + '! ' + motivo });
  });
  ahora.logros.filter(l => !antes.logros.includes(l))
    .forEach(l => lista.push({ icono: '🏅', texto: 'Logro desbloqueado: ' + l }));
  return lista;
}

function mostrarAvisos(lista){
  let caja = document.getElementById('avisos');
  if(!caja){
    caja = document.createElement('div');
    caja.id = 'avisos';
    caja.setAttribute('role', 'status');
    caja.style.cssText = 'position:fixed; left:50%; transform:translateX(-50%); bottom:16px; width:min(92vw,420px); max-height:60vh; overflow:auto; background:var(--parchment3); border:3px solid var(--gold); border-radius:14px; box-shadow:0 10px 30px rgba(0,0,0,0.35); padding:12px 14px; z-index:50;';
    caja.innerHTML = '<div id="avisosLista"></div><button class="guia-toggle-btn" id="avisosCerrar" style="width:100%; margin-top:8px;">¡Genial!</button>';
    document.body.appendChild(caja);
    caja.querySelector('#avisosCerrar').onclick = () => caja.remove();
  }
  const donde = caja.querySelector('#avisosLista');
  lista.forEach(a => {
    const fila = document.createElement('div');
    fila.style.cssText = 'display:flex; gap:10px; align-items:center; padding:5px 0; font-weight:600;';
    const icono = document.createElement('span');
    icono.style.fontSize = '24px';
    icono.textContent = a.icono;
    const texto = document.createElement('span');
    texto.textContent = a.texto;
    fila.append(icono, texto);
    donde.appendChild(fila);
  });
}

function pintarCamino(ganado){
  const pista = document.querySelector('#cardView .level-next-hint');
  if(!pista) return;
  const { current, next } = titleFor(ganado);
  const pct = next ? Math.round((ganado - current.min) / (next.min - current.min) * 100) : 100;
  const camino = document.createElement('div');
  camino.id = 'caminoNiveles';
  camino.style.cssText = 'margin:8px 0 4px;';
  camino.innerHTML =
    '<div class="collection-track"><div class="collection-fill" style="width:' + pct + '%;"></div></div>' +
    '<div style="display:flex; justify-content:space-between; gap:4px; margin-top:8px;">' +
    TITLES.map(t => {
      const logrado = ganado >= t.min;
      return '<div style="flex:1; text-align:center; font-size:11px; line-height:1.2;' + (logrado ? '' : ' opacity:0.35;') + (t === current ? ' font-weight:700;' : '') + '">' +
        '<div style="font-size:20px;">' + t.icon + '</div>' + t.label + '<br>Ð' + t.min + '</div>';
    }).join('') + '</div>';
  pista.after(camino);
}

(function conectarAvisos(){
  const pintarFicha = refreshCard;
  refreshCard = function(student){
    pintarFicha(student);
    const ahora = estadoFicha();
    pintarCamino(ahora.ganado);
    const clave = huella(activeStudentId);
    let antes = null;
    try{ antes = JSON.parse(localStorage.getItem(clave)); }catch(e){}
    if(antes){
      const lista = novedades(antes, ahora);
      if(lista.length) mostrarAvisos(lista.slice(-6));
    }
    try{ localStorage.setItem(clave, JSON.stringify(ahora)); }catch(e){}
  };

  const salir = goBack;
  goBack = function(){
    const caja = document.getElementById('avisos');
    if(caja) caja.remove();
    salir();
  };
})();
