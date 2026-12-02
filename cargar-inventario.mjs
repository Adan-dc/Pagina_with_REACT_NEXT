const API_PRODUCTOS = "http://localhost:8085/api/v1/productos";
const API_INVENTARIO = "http://localhost:8086/api/inventario";

const productos = await (await fetch(API_PRODUCTOS)).json();
const existentes = await (await fetch(API_INVENTARIO)).json();
const con = new Set(existentes.map((i) => i.productoId));

let creados = 0;
for (const p of productos) {
  if (con.has(p.id)) continue;
  const r = await fetch(API_INVENTARIO, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productoId: p.id, stockDisponible: 20, stockCritico: 5 }),
  });
  if (r.ok) creados++;
  else console.log("FALLO", p.id, r.status);
}
console.log("Inventarios creados:", creados);
