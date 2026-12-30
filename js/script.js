

// Catálogo de productos (datos de ejemplo)
const productos = [
{id:1, n:"Paracetamol 500 mg", c:"Analgésico", d:"Caja de 20 tabletas", p:150},
{id:2, n:"Ibuprofeno 400 mg", c:"Analgésico", d:"Caja de 10 cápsulas", p:180},
{id:3, n:"Vitamina C 1000 mg", c:"Vitaminas", d:"Frasco de 30 tabletas", p:420},
{id:4, n:"Suero oral", c:"Hidratación", d:"Sobre de 27.9 g", p:65},
{id:5, n:"Alcohol antiséptico 70%", c:"Primeros auxilios", d:"Frasco de 500 ml",
p:130},
{id:6, n:"Crema hidratante", c:"Cuidado personal", d:"Tubo de 200 g", p:350},
{id:7, n:"Loratadina 10 mg", c:"Antialérgico", d:"Caja de 10 tabletas", p:210},
{id:8, n:"Termómetro digital", c:"Equipos", d:"Con alarma de fiebre", p:480}
];
const $ = id => document.getElementById(id);
const carrito = {};
const fmt = n => "RD$ " + n.toLocaleString("es-DO");
// Mostrar los productos
$("lista").innerHTML = productos.map(p =>
`<article class="prod"><span
class="chip">${p.c}</span><h3>${p.n}</h3><p>${p.d}</p><strong>${fmt(p.p)}</str
ong><button class="btn" onclick="agregar(${p.id})">Agregar al
pedido</button></article>`
).join("");
function agregar(id) { carrito[id] = (carrito[id] || 0) + 1; pintar(); }
function cambiar(id, d) { carrito[id] += d; if (carrito[id] <= 0) delete carrito[id]; pintar();
}
14
// Dibuja el pedido, el total y el contador del menú
function pintar() {
const ids = Object.keys(carrito);
let total = 0, cant = 0;
$("items").innerHTML = ids.length ? ids.map(id => {
const p = productos.find(x => x.id == id), q = carrito[id];
total += p.p * q; cant += q;
return `<li><span>${p.n}</span><span class="q"><button onclick="cambiar(${id},-
1)">-</button> ${q} <button
onclick="cambiar(${id},1)">+</button></span><b>${fmt(p.p * q)}</b></li>`;
}).join("") : "<li>Tu pedido está vacío.</li>";
$("total").textContent = fmt(total);
$("cont").textContent = cant;
}
pintar();
// Confirmar el pedido con validaciones
$("form").addEventListener("submit", e => {
e.preventDefault();
const f = e.target, msg = $("msg");
const nombre = f.nombre.value.trim(), tel = f.tel.value.trim(), dir = f.dir.value.trim();
let err = "";
if (!Object.keys(carrito).length) err = "Agrega al menos un producto al pedido.";
else if (nombre.length < 3) err = "Escribe tu nombre completo.";
else if (!/^[0-9\s\-+()]{7,15}$/.test(tel)) err = "Escribe un teléfono válido.";
else if (dir.length < 8) err = "Escribe tu dirección de entrega.";
msg.className = err ? "msg mal" : "msg ok";
if (err) { msg.textContent = err; return; }
const num = "FV-" + Math.floor(1000 + Math.random() * 9000);
15
msg.textContent = "¡Pedido " + num + " recibido, " + nombre + "! Total: " +
$("total").textContent +
". Pago: " + f.pago.value + ". Te contactaremos al " + tel + ".";
for (const k in carrito) delete carrito[k];
f.reset();
pintar();
});


