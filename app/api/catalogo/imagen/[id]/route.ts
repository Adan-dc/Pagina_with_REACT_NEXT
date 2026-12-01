import { obtenerImagenProducto } from "../../../../lib/catalogo";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!/^[1-9]\d*$/.test(id)) return new Response(null, { status: 400 });
    try {
        const respuesta = await obtenerImagenProducto(id);
        if (!respuesta.ok) return new Response(null, { status: respuesta.status === 404 ? 404 : 502 });
        const tipo = respuesta.headers.get("content-type") ?? "";
        if (!/^image\/(png|jpeg|webp|gif|avif|bmp|x-icon)(?:;|$)/i.test(tipo)) return new Response(null, { status: 415 });
        return new Response(respuesta.body, { headers: { "Content-Type": tipo, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" } });
    } catch {
        return new Response(null, { status: 503 });
    }
}
