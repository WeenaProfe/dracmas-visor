/* Tienda del ágora en el visor: el estudiante pide un privilegio y el profesor lo aprueba.
   Pedir no descuenta nada; los Dracmas se descuentan al aprobarse. */
(function(){
  let privilegios = [];
  let alumno = null;
  let codigo = null;
  let pedidos = {};        // privilegio -> su pedido (o nada)
  let oyentes = {};
  let abierta = false;
  let aviso = '';

  function limpiar(){
    Object.values(oyentes).forEach(f => f());
    oyentes = {};
    pedidos = {};
    codigo = null;
    alumno = null;
    abierta = false;
    aviso = '';
  }

  async function pedir(x){
    aviso = '';
    try{
      await db.collection('pedidos').doc(x.id + '_' + codigo).set({
        privilegio: x.id, codigo, precio: x.precio, pedido: firebase.firestore.FieldValue.serverTimestamp()
      });
    }catch(e){
      aviso = 'No se pudo enviar el pedido. Revisa tu conexión.';
      pintar();
    }
  }

  function pintar(){
    const antes = document.getElementById('miTienda');
    if(antes) antes.remove();
    const saldo = document.querySelector('#cardView .balance-hero');
    if(!saldo || !codigo || !privilegios.length) return;

    privilegios.forEach(x => {
      if(oyentes[x.id]) return;
      oyentes[x.id] = db.collection('pedidos').doc(x.id + '_' + codigo).onSnapshot(
        foto => { pedidos[x.id] = foto.exists ? foto.data() : null; pintar(); },
        () => {}
      );
    });

    const tengo = (alumno.movimientos || []).reduce((s, m) => s + m.monto, 0);
    const reservado = privilegios.reduce((s, x) => {
      const p = pedidos[x.id];
      return s + (p && p.estado !== 'rechazado' ? p.precio : 0);
    }, 0);

    const zona = document.createElement('div');
    zona.id = 'miTienda';
    zona.style.cssText = 'margin-top:12px; text-align:center;';
    const abrir = document.createElement('button');
    abrir.className = 'guia-toggle-btn';
    abrir.style.width = '100%';
    abrir.textContent = '🏪 Tienda del ágora ' + (abierta ? '▲' : '▼');
    abrir.onclick = () => { abierta = !abierta; pintar(); };
    zona.appendChild(abrir);

    if(abierta){
      privilegios.slice().sort((a, b) => a.precio - b.precio).forEach(x => {
        const p = pedidos[x.id];
        const esperando = p && p.estado !== 'rechazado';
        const fila = document.createElement('div');
        fila.style.cssText = 'border:2px solid var(--gold); border-radius:10px; padding:10px; margin-top:8px;';
        const texto = document.createElement('div');
        texto.style.fontWeight = '600';
        texto.textContent = x.nombre + ' · Ð' + x.precio;
        const b = document.createElement('button');
        b.className = 'guia-toggle-btn';
        b.style.marginTop = '6px';
        const falta = x.precio - (tengo - reservado);
        b.textContent = esperando ? '⏳ Pedido enviado, espera la respuesta' : falta > 0 ? 'Te faltan Ð' + falta : 'Pedir';
        b.disabled = esperando || falta > 0;
        if(b.disabled) b.style.opacity = '0.6';
        b.onclick = () => { b.disabled = true; pedir(x); };
        fila.append(texto, b);
        if(p && p.estado === 'rechazado'){
          const no = document.createElement('div');
          no.style.fontSize = '13px';
          no.textContent = 'Tu pedido anterior no fue aprobado.';
          fila.appendChild(no);
        }
        zona.appendChild(fila);
      });
      const error = document.createElement('div');
      error.textContent = aviso;
      zona.appendChild(error);
    }
    saldo.after(zona);
  }

  const pintarFicha = refreshCard;
  refreshCard = function(student){
    pintarFicha(student);
    if(codigo !== activeStudentId) limpiar();
    codigo = activeStudentId;
    alumno = student;
    pintar();
  };
  const salir = goBack;
  goBack = function(){ limpiar(); salir(); };

  db.collection('privilegios').onSnapshot(
    foto => { privilegios = foto.docs.map(d => d.data()); pintar(); },
    () => {}
  );
})();
