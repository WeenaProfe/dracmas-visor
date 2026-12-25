/* Colores que puede tener la tarjeta de un estudiante. Sin elección, se ve como siempre.
   Las claves deben ser las mismas que permiten las reglas de Firebase (colores/{código}). */
const PALETA = {
  amarillo:  ['Amarillo',  '#fdf0a6', '#c9a500'],
  naranja:   ['Naranja',   '#ffdcb3', '#d9822b'],
  coral:     ['Coral',     '#ffc9c0', '#d9604f'],
  rosado:    ['Rosado',    '#fbd0e6', '#cf5f9c'],
  lila:      ['Lila',      '#e3d4f7', '#8c67c4'],
  celeste:   ['Celeste',   '#cdeafd', '#3f97cf'],
  turquesa:  ['Turquesa',  '#c2efe9', '#2a9d91'],
  verde:     ['Verde',     '#d6f0c4', '#5f9e3f']
};

function colorear(el, clave){
  const c = PALETA[clave];
  el.style.background = c ? c[1] : '';
  el.style.borderColor = c ? c[2] : '';
}

/* Círculos para elegir. Tocar el color ya elegido lo quita. */
function botonesColor(actual, alElegir){
  const grupo = document.createElement('div');
  grupo.style.cssText = 'display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin:8px 0;';
  Object.entries(PALETA).forEach(([clave, [nombre, fondo, borde]]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = nombre;
    b.setAttribute('aria-label', nombre);
    b.setAttribute('aria-pressed', actual === clave);
    b.textContent = actual === clave ? '✔' : '';
    b.style.cssText = 'width:36px; height:36px; border-radius:50%; cursor:pointer; color:#222; font-size:18px; padding:0; background:' + fondo + '; border:' + (actual === clave ? '4px' : '2px') + ' solid ' + borde + ';';
    b.onclick = () => alElegir(actual === clave ? '' : clave);
    grupo.appendChild(b);
  });
  return grupo;
}
