/* Muestra al estudiante qué obtuvo en su giro de bienvenida (durante 60 días). */
(function(){
  const pintarFicha = refreshCard;
  refreshCard = function(student){
    pintarFicha(student);
    const m = (student.movimientos || []).find(x => /bienvenida/.test(x.motivo || '') && !/^Giro gratis/.test(x.motivo));
    const saldo = document.querySelector('#cardView .balance-hero');
    if(!m || !saldo || Date.now() - new Date(m.created_at) > 60 * 86400000) return;
    const carta = extractCardName(m.motivo);
    const texto = carta ? '¡Ganaste la carta ' + carta + '!'
      : m.monto > 0 ? '¡Ganaste Ð' + m.monto + '!'
      : 'Esta vez no hubo premio. ¡Sigue participando!';
    const aviso = document.createElement('div');
    aviso.id = 'miGiro';
    aviso.style.cssText = 'margin-top:12px; padding:12px; border:2px dashed var(--gold); border-radius:12px; text-align:center; font-weight:600;';
    aviso.textContent = '🎡 Tu giro de bienvenida: ' + texto;
    saldo.after(aviso);
  };
})();
