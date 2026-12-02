const ORDENES_URL = "http://localhost:8087/api/v1/ordenes";
const PRODUCTOS_URL = "http://localhost:8085/api/v1/productos";

type DetalleBack = {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precio: number;
};

type OrdenBack = {
  id: number;
  clienteId: number;
  nombreCliente: string;
  apellidosCliente: string;
  correoCliente: string;
  fecha: string;
  total: number;
  codigo: string;
  calle: string;
  departamento: string;
  region: string;
  comuna: string;
  indicaciones: string;
  productos: DetalleBack[];
};

function convertirOrden(orden: OrdenBack) {
  return {
    id: String(orden.id),
    codigo: orden.codigo,
    fecha: orden.fecha,
    monto: orden.total,
    usuarioId: String(orden.clienteId),
    nombre: orden.nombreCliente,
    apellidos: orden.apellidosCliente,
    correo: orden.correoCliente,
    direccion: orden.calle,
    departamento: orden.departamento,
    region: orden.region,
    comuna: orden.comuna,
    indicaciones: orden.indicaciones,
    productos: orden.productos.map((p) => ({
      id: String(p.productoId),
      nombre: p.nombreProducto,
      precio: p.precio,
      cantidad: p.cantidad,
      imagen: PRODUCTOS_URL + "/" + p.productoId + "/imagen",
    })),
  };
}

export async function fetchOrdenes(): Promise<Response> {
  const respuesta = await fetch(ORDENES_URL, { cache: "no-store" });
  if (!respuesta.ok) return respuesta;
  const ordenes: OrdenBack[] = await respuesta.json();
  return new Response(JSON.stringify(ordenes.map(convertirOrden)));
}

export async function fetchOrden(id: string): Promise<Response> {
  const respuesta = await fetch(ORDENES_URL + "/" + id, { cache: "no-store" });
  if (!respuesta.ok) return respuesta;
  const orden: OrdenBack = await respuesta.json();
  return new Response(JSON.stringify(convertirOrden(orden)));
}