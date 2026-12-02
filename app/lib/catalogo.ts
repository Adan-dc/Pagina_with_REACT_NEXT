// Consultas de solo lectura desde el servidor de Next.js.
const API_CATEGORIAS = process.env.API_CATEGORIAS_URL ?? "http://localhost:8084/api/categorias";
const API_PRODUCTOS = process.env.API_PRODUCTOS_URL ?? "http://localhost:8085/api/v1/productos";
const API_INVENTARIO = process.env.API_INVENTARIO_URL ?? "http://localhost:8086/api/inventario";

export interface Categoria { id: number; nombre: string; descripcion: string }
interface ProductoAPI { id: number; nombre: string; descripcion: string | null; categoriaid: number | null; precio: number; oferta: number; imagen: string | null }
interface Inventario { productoId: number; stockDisponible: number; stockCritico: number }

async function consultar<T>(url: string): Promise<T[]> {
    const respuesta = await fetch(url, { cache: "no-store" });
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status} al consultar catálogo`);
    const datos = await respuesta.json();
    if (!Array.isArray(datos)) throw new Error("Respuesta de catálogo no válida");
    return datos as T[];
}

export async function cargarCategoriasProductos() {
    const [categorias, productos] = await Promise.all([
        consultar<Categoria>(API_CATEGORIAS), consultar<ProductoAPI>(API_PRODUCTOS)
    ]);
    return { categorias, productos };
}

export async function cargarCatalogo() {
    const [{ categorias, productos }, inventarios] = await Promise.all([
        cargarCategoriasProductos(), consultar<Inventario>(API_INVENTARIO)
    ]);
    const nombres = new Map(categorias.map(c => [c.id, c.nombre]));
    const existencias = new Map(inventarios.map(i => [i.productoId, i]));
    return {
        categorias,
        productos: productos.map(p => {
            const inventario = existencias.get(p.id);
            const descuento = Number.isInteger(p.oferta) && p.oferta >= 0 && p.oferta <= 100 ? p.oferta : 0;
            return {
                id: String(p.id), nombre: p.nombre, descripcion: p.descripcion,
                categoriaid: p.categoriaid,
                categoria: p.categoriaid === null ? "Sin categoría" : (nombres.get(p.categoriaid) ?? "Sin categoría"),
                precio: p.precio - Math.trunc(p.precio * descuento / 100),
                precioBase: p.precio, descuento,
                precioAnterior: descuento > 0 ? p.precio : undefined,
                imagen: p.imagen ? `/api/catalogo/imagen/${p.id}` : "/sin-imagen-catalogo.svg",
                tieneImagen: Boolean(p.imagen),
                stock: inventario?.stockDisponible ?? 0,
                stockCritico: inventario?.stockCritico ?? null,
                stockRegistrado: inventario != null
            };
        })
    };
}

export async function obtenerImagenProducto(id: string) {
    return fetch(`${API_PRODUCTOS}/${id}/imagen`, { cache: "no-store" });
}
