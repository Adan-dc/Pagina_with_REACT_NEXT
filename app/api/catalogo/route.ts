import { cargarCatalogo } from "../../lib/catalogo";

// Datos públicos del catálogo; no crea órdenes ni modifica stock.
export async function GET() {
    try {
        return Response.json(await cargarCatalogo(), { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("No se pudo cargar el catálogo", error);
        return Response.json({ error: "No se pudo consultar el catálogo" }, { status: 503 });
    }
}
