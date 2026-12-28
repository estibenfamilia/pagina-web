// Catálogo de demostración: precios expresados en pesos dominicanos.
const productos = [
  { id: 1, n: "Paracetamol 500 mg", c: "Analgésico", d: "Caja de 20 tabletas", p: 150 },
  { id: 2, n: "Ibuprofeno 400 mg", c: "Analgésico", d: "Caja de 10 cápsulas", p: 180 },
  { id: 3, n: "Vitamina C 1000 mg", c: "Vitaminas", d: "Frasco de 30 tabletas", p: 420 },
  { id: 4, n: "Suero oral", c: "Hidratación", d: "Sobre de 27.9 g", p: 65 },
  { id: 5, n: "Alcohol antiséptico 70%", c: "Primeros auxilios", d: "Frasco de 500 ml", p: 130 },
  { id: 6, n: "Crema hidratante", c: "Cuidado personal", d: "Tubo de 200 g", p: 350 },
  { id: 7, n: "Loratadina 10 mg", c: "Antialérgico", d: "Caja de 10 tabletas", p: 210 },
  { id: 8, n: "Termómetro digital", c: "Equipos", d: "Con alarma de fiebre", p: 480 }
];

const $ = id => document.getElementById(id);
const claveCarrito = "farmavida-carrito-v1";
const carrito = cargarCarrito();
const fmt = n => "RD$ " + n.toLocaleString("es-DO");
const normalizar = texto => texto.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function cargarCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem("farmavida-carrito-v1") || "{}");
    return Object.fromEntries(Object.entries(guardado).filter(([id, cantidad]) =>
      productos.some(producto => producto.id === Number(id)) && Number.isInteger(cantidad) && cantidad > 0
    ));
  } catch {
    return {};
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(claveCarrito, JSON.stringify(carrito));
  } catch {
    // El carrito sigue funcionando durante esta visita si el navegador bloquea el almacenamiento.
  }
}

const lista = $("lista");
const buscador = $("buscar");
const filtro = $("categoria");
const categorias = [...new Set(productos.map(producto => producto.c))];

categorias.forEach(categoria => {
  const opcion = document.createElement("option");
  opcion.value = categoria;
  opcion.textContent = categoria;
  filtro.append(opcion);
});

function mostrarProductos() {
  const consulta = normalizar(buscador.value.trim());
  const categoria = filtro.value;
  const visibles = productos.filter(producto => {
    const coincideTexto = normalizar(`${producto.n} ${producto.c} ${producto.d}`).includes(consulta);
    return coincideTexto && (categoria === "todas" || producto.c === categoria);
  });

  $("resultado-catalogo").textContent = `${visibles.length} ${visibles.length === 1 ? "producto" : "productos"}`;
  lista.innerHTML = visibles.length ? visibles.map(p => `
    <article class="prod">
      <div class="product-topline"><span class="chip">${p.c}</span><span class="product-number">FV · ${String(p.id).padStart(2, "0")}</span></div>
      <h3>${p.n}</h3>
      <p>${p.d}</p>
      <div class="product-bottom"><strong>${fmt(p.p)}</strong><span class="product-unit">por unidad</span></div>
      <button class="btn" type="button" data-action="add" data-id="${p.id}" aria-label="Agregar ${p.n} al pedido"><span aria-hidden="true">＋</span> Agregar</button>
    </article>`).join("") : `<div class="empty-catalogue"><span aria-hidden="true">⌕</span><strong>No encontramos ese producto.</strong><p>Prueba con otro nombre o categoría.</p></div>`;
}

buscador.addEventListener("input", mostrarProductos);
filtro.addEventListener("change", mostrarProductos);
mostrarProductos();

function cambiar(id, cantidad) {
  if (!productos.some(producto => producto.id === id)) return;
  carrito[id] = (carrito[id] || 0) + cantidad;
  if (carrito[id] <= 0) delete carrito[id];
  guardarCarrito();
  pintar();
  $("msg").textContent = "";
  $("msg").className = "msg";
}

function pintar() {
  const ids = Object.keys(carrito);
  let total = 0;
  let cantidadTotal = 0;

  if (ids.length) {
    $("items").innerHTML = ids.map(id => {
      const producto = productos.find(p => p.id === Number(id));
      const cantidad = carrito[id];
      const subtotal = producto.p * cantidad;
      total += subtotal;
      cantidadTotal += cantidad;
      return `<li>
        <span>${producto.n}</span>
        <span class="q">
          <button type="button" data-action="decrease" data-id="${id}" aria-label="Quitar una unidad de ${producto.n}">−</button>
          <span aria-label="Cantidad">${cantidad}</span>
          <button type="button" data-action="increase" data-id="${id}" aria-label="Agregar una unidad de ${producto.n}">+</button>
        </span>
        <b>${fmt(subtotal)}</b>
      </li>`;
    }).join("");
  } else {
    $("items").innerHTML = "<li>Tu pedido está vacío.</li>";
  }

  $("total").textContent = fmt(total);
  $("cont").textContent = cantidadTotal;
  $("cont").setAttribute("aria-label", `${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"}`);
  $("cont").classList.toggle("has-items", cantidadTotal > 0);
  $("pedido-title").setAttribute("aria-label", cantidadTotal
    ? `Tu pedido, ${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"}`
    : "Tu pedido está vacío");
}

document.addEventListener("click", event => {
  const boton = event.target instanceof Element
    ? event.target.closest("button[data-action]")
    : null;
  if (!boton) return;
  const id = Number(boton.dataset.id);
  if (boton.dataset.action === "add" || boton.dataset.action === "increase") cambiar(id, 1);
  if (boton.dataset.action === "decrease") cambiar(id, -1);
});

pintar();

$("form").addEventListener("submit", event => {
  event.preventDefault();
  const formulario = event.currentTarget;
  const mensaje = $("msg");
  const nombre = formulario.elements.nombre.value.trim();
  const telefono = formulario.elements.tel.value.trim();
  const direccion = formulario.elements.dir.value.trim();
  let error = "";

  if (!Object.keys(carrito).length) error = "Agrega al menos un producto al pedido.";
  else if (nombre.length < 3) error = "Escribe tu nombre completo (al menos 3 caracteres).";
  else if (!/^[0-9\s()+-]+$/.test(telefono) || telefono.replace(/\D/g, "").length < 7 || telefono.replace(/\D/g, "").length > 15) {
    error = "Escribe un teléfono válido con entre 7 y 15 dígitos.";
  }
  else if (direccion.length < 8) error = "Escribe una dirección de entrega más completa.";

  mensaje.className = error ? "msg mal" : "msg ok";
  if (error) {
    mensaje.textContent = error;
    return;
  }

  const numeroPedido = "FV-" + Math.floor(1000 + Math.random() * 9000);
  mensaje.textContent = `¡Pedido ${numeroPedido} recibido, ${nombre}! Total: ${$("total").textContent}. Pago: ${formulario.elements.pago.value}. Te contactaremos al ${telefono}.`;
  Object.keys(carrito).forEach(id => delete carrito[id]);
  guardarCarrito();
  formulario.reset();
  pintar();
});
