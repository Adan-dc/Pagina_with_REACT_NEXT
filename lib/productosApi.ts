const API_PRODUCTOS = "http://localhost:8085";

const CATEGORIAS: Record<number, string> = {
  1: "ron",
  2: "bebidas",
  3: "whisky",
  4: "cerveza",
  5: "vodka",
  6: "vinos",
  7: "pisco",
  8: "licores",
};

type ProductoApi = {
  id: number;
  codigo: string | null;
  nombre: string;
  descripcion: string | null;
  precio: number;
  oferta: number | null;
  categoriaid: number | null;
  imagen: string | null;
};

export async function fetchProductos(categoria?: string): Promise<Response> {
  const respuesta = await fetch(`${API_PRODUCTOS}/api/v1/productos`, {
    cache: "no-store",
  });

  if (!respuesta.ok) {
    return respuesta;
  }

  const datos: ProductoApi[] = await respuesta.json();

  const productos = datos
      .map((p) => {
      const oferta = p.oferta ?? 0;
      const precioFinal = p.precio - Math.floor((p.precio * oferta) / 100);

      return {
        id: String(p.id),
        codigo: p.codigo ?? "",
        nombre: p.nombre,
        descripcion: p.descripcion ?? "",
        categoria: CATEGORIAS[p.categoriaid ?? 0] ?? "",
        precio: precioFinal,
        precioAnterior: oferta > 0 ? p.precio : undefined,
        imagen: p.imagen ? `${API_PRODUCTOS}${p.imagen}` : "",
        stock: 10,
        descuento: oferta,
      };
    })
    .filter((p) => !categoria || p.categoria === categoria);

  return new Response(JSON.stringify(productos), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}