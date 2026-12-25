/* Desafíos en el visor: el estudiante ve los abiertos de su curso y envía una sola respuesta.
   No entrega Dracmas: eso lo hace el profesor después de la pizarra. */
(function(){
  let retos = [];
  let curso = null;
  let codigo = null;
  let mias = {};          // desafío -> respuesta enviada
  let oyentes = [];

  const aFecha = v => v && v.toDate ? v.toDate() : new Date(v);
  const caja = document.createElement('div');
  caja.id = 'desafiosVisor';
  document.getElementById('cardView').before(caja);

  function queda(cierra){
    const min = Math.max(0, Math.floor((aFecha(cierra) - new Date()) / 60000));
    const d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60);
    return d ? 'Quedan ' + d + ' d ' + h + ' h' : h ? 'Quedan ' + h + ' h ' + (min % 60) + ' min' : 'Quedan ' + min + ' min';
  }

  const abiertos = () => curso === null ? [] :
    retos.filter(r => (!r.curso || r.curso === curso) && aFecha(r.cierra) > new Date())
      .sort((a, b) => aFecha(a.cierra) - aFecha(b.cierra));

  /* Cada tarjeta se crea una sola vez, para no borrar lo que el estudiante está escribiendo. */
  function pintar(){
    const lista = abiertos();
    [...caja.children].forEach(t => { if(!lista.some(r => r.id === t.dataset.id)) t.remove(); });
    lista.forEach(r => {
      let t = [...caja.children].find(x => x.dataset.id === r.id);
      if(!t){
        t = document.createElement('div');
        t.dataset.id = r.id;
        t.style.cssText = 'background:var(--parchment3); border:3px solid var(--gold); border-radius:14px; padding:14px; margin-bottom:14px;';
        t.innerHTML = '<div style="font-weight:700;" class="dv-titulo"></div><div class="dv-enunciado" style="white-space:pre-wrap; margin:10px 0; font-size:20px; line-height:2;"></div><div class="dv-queda" style="font-size:13px; color:var(--ink-soft);"></div><div class="dv-zona" style="margin-top:8px;"></div>';
        caja.appendChild(t);
        mias[r.id] = undefined;
        oyentes.push(db.collection('respuestas').doc(r.id + '_' + codigo).onSnapshot(
          foto => { mias[r.id] = foto.exists ? foto.data() : null; pintarZona(r, t); },
          () => { t.querySelector('.dv-zona').textContent = 'No se pudo conectar. Recarga la página.'; }
        ));
      }
      t.querySelector('.dv-titulo').textContent = '🧩 ' + r.titulo + ' · premio Ð' + r.premio;
      pintarFormulas(t.querySelector('.dv-enunciado'), r.enunciado);
      t.querySelector('.dv-queda').textContent = '⏳ ' + queda(r.cierra);
    });
  }

  function pintarZona(r, t){
    const zona = t.querySelector('.dv-zona');
    const mia = mias[r.id];
    if(!mia && zona.querySelector('textarea, input')) return; // no borrar lo que está contestando
    zona.innerHTML = '';
    if(mia){
      const aviso = document.createElement('div');
      aviso.style.cssText = 'white-space:pre-wrap; font-weight:600;';
      aviso.textContent = mia.premiado ? '🏆 ¡Desafío superado!' : '📨 Respuesta enviada. Ahora te toca resolverlo en la pizarra.';
      const suya = document.createElement('div');
      suya.style.cssText = 'font-size:20px; margin-top:6px;';
      pintarFormulas(suya, mia.respuesta);
      aviso.appendChild(suya);
      zona.appendChild(aviso);
      return;
    }
    let texto, leer;
    if(r.opciones){
      texto = document.createElement('div');
      r.opciones.forEach(o => {
        const fila = document.createElement('label');
        fila.style.cssText = 'display:flex; gap:12px; align-items:center; padding:14px 12px; border:2px solid var(--gold); border-radius:10px; margin-bottom:8px; cursor:pointer; font-size:20px;';
        const marca = document.createElement('input');
        marca.type = 'radio';
        marca.name = 'alt-' + r.id;
        marca.value = o;
        const nombre = document.createElement('span');
        pintarFormulas(nombre, o);
        fila.append(marca, nombre);
        texto.appendChild(fila);
      });
      leer = () => (texto.querySelector('input:checked') || {}).value || '';
    } else {
      texto = document.createElement('textarea');
      texto.rows = 3;
      texto.maxLength = 1000;
      texto.placeholder = 'Escribe tu respuesta y cómo llegaste a ella';
      texto.style.cssText = 'width:100%; box-sizing:border-box; padding:8px; font:inherit;';
      leer = () => texto.value.trim();
    }
    const enviar = document.createElement('button');
    enviar.className = 'guia-toggle-btn';
    enviar.textContent = 'Enviar respuesta (una sola vez)';
    enviar.style.cssText = 'width:100%; margin-top:8px;';
    const error = document.createElement('div');
    enviar.onclick = async () => {
      const respuesta = leer();
      if(!respuesta){ error.textContent = r.opciones ? 'Elige una alternativa primero.' : 'Escribe tu respuesta primero.'; return; }
      enviar.disabled = true;
      try{
        await db.collection('respuestas').doc(r.id + '_' + codigo).set({
          desafio: r.id, codigo, respuesta, enviada: firebase.firestore.FieldValue.serverTimestamp()
        });
      }catch(e){
        enviar.disabled = false;
        error.textContent = 'No se pudo enviar. Puede que el plazo haya terminado o que falte conexión.';
      }
    };
    zona.append(texto, enviar, error);
  }

  function limpiar(){
    oyentes.forEach(f => f());
    oyentes = [];
    mias = {};
    curso = null;
    codigo = null;
    caja.innerHTML = '';
  }

  const pintarFicha = refreshCard;
  refreshCard = function(student){
    pintarFicha(student);
    if(codigo !== activeStudentId) limpiar();
    codigo = activeStudentId;
    curso = student.curso;
    pintar();
  };
  const salir = goBack;
  goBack = function(){ limpiar(); salir(); };

  db.collection('desafios').onSnapshot(
    foto => { retos = foto.docs.map(d => d.data()); pintar(); },
    () => {}
  );
  setInterval(pintar, 30000);
})();
