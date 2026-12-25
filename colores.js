/* El estudiante elige el color de su tarjeta. Es lo único de su ficha que puede cambiar:
   se guarda aparte, en colores/{código}, y no toca sus Dracmas. */
(function(){
  let elegido = '';
  let codigo = null;
  let dejar = null;

  function pintar(){
    const tarjeta = document.querySelector('#cardView .card');
    if(!tarjeta) return;
    colorear(tarjeta, elegido);
    const antes = document.getElementById('miColor');
    if(antes) antes.remove();
    const zona = document.createElement('div');
    zona.id = 'miColor';
    zona.style.cssText = 'text-align:center; margin-top:14px;';
    zona.innerHTML = '<div class="section-lbl">Elige el color de tu tarjeta</div>';
    const error = document.createElement('div');
    zona.append(botonesColor(elegido, async clave => {
      try{
        await db.collection('colores').doc(codigo).set({ color: clave });
      }catch(e){
        error.textContent = 'No se pudo guardar el color. Revisa tu conexión.';
      }
    }), error);
    tarjeta.querySelector('.balance-hero').after(zona);
  }

  function limpiar(){
    if(dejar) dejar();
    dejar = null;
    codigo = null;
    elegido = '';
  }

  const pintarFicha = refreshCard;
  refreshCard = function(student){
    pintarFicha(student);
    if(codigo !== activeStudentId){
      limpiar();
      codigo = activeStudentId;
      dejar = db.collection('colores').doc(codigo).onSnapshot(
        foto => { elegido = foto.exists ? foto.data().color : ''; pintar(); },
        () => {}
      );
    }
    pintar();
  };
  const salir = goBack;
  goBack = function(){ limpiar(); salir(); };
})();
