/* Muestra texto que puede traer fórmulas escritas entre \( y \) como en un libro (KaTeX).
   El signo $ se deja libre para hablar de pesos. */
function pintarFormulas(donde, texto){
  donde.textContent = '';
  String(texto).split(/\\\(([\s\S]*?)\\\)/).forEach((parte, i) => {
    if(!parte) return;
    if(i % 2 && window.katex){
      const caja = document.createElement('span');
      caja.style.cssText = 'display:inline-block; font-size:1.25em; margin:0 2px; max-width:100%; overflow-x:auto; overflow-y:hidden; padding:6px 2px; vertical-align:middle; white-space:nowrap;';
      // coma decimal sin el espacio que se le pone a las listas
      katex.render('\\displaystyle ' + parte.replace(/(\d),(?=\d)/g, '$1{,}'), caja, { throwOnError:false });
      donde.appendChild(caja);
    } else {
      donde.appendChild(document.createTextNode(i % 2 ? '\\(' + parte + '\\)' : parte));
    }
  });
}
