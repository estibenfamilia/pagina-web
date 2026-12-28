const boton = document.getElementById("btnFinal");
const final = document.getElementById("final");

boton.addEventListener("click", function () {
  final.hidden = !final.hidden;
  boton.setAttribute("aria-expanded", String(!final.hidden));
  boton.innerHTML = final.hidden
    ? 'Volver a leer la respuesta <span aria-hidden="true">+</span>'
    : 'Ocultar respuesta <span aria-hidden="true">−</span>';
});
