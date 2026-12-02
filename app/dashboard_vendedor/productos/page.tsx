import { Suspense } from "react";
import MenuVendedor from "../MenuVendedor";
import { cargarCatalogo } from "../../lib/catalogo";

type Parametros = Promise<{ categoria?: string | string[] }>;

async function Listado({ searchParams }: { searchParams: Parametros }) {
    try {
        const { categoria } = await searchParams;
        const seleccion = typeof categoria === "string" ? categoria : "TODAS";
        const { categorias, productos } = await cargarCatalogo();
        const filtrados = seleccion === "TODAS" ? productos : productos.filter(p => String(p.categoriaid) === seleccion);
        return <>
            <form method="get" action="/dashboard_vendedor/productos" className="row mt-3 mb-3 align-items-end">
                <div className="col-md-4">
                    <label htmlFor="categoria" className="form-label">Filtrar productos por categoría</label>
                    <select id="categoria" name="categoria" className="form-select" defaultValue={seleccion}>
                        <option value="TODAS">Todas las categorías</option>
                        {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                    </select>
                </div>
                <div className="col-auto"><button type="submit" className="btn btn-primary">Filtrar</button></div>
            </form>
            <div className="card text-start"><div className="card-body"><div className="table-responsive small">
                <table className="table table-striped table-sm table-hover">
                    <thead><tr><th>#</th><th>Imagen</th><th>Producto</th><th>Categoría</th><th>Descripción</th><th>Precio</th><th>Disponibilidad</th></tr></thead>
                    <tbody>
                        {filtrados.length === 0 && <tr><td colSpan={7}>No hay productos.</td></tr>}
                        {filtrados.map(p => <tr key={p.id}>
                            <td>{p.id}</td><td>{p.tieneImagen ? <img src={p.imagen} alt={p.nombre} width={50} height={50} style={{objectFit:"contain"}} /> : "Sin imagen"}</td>
                            <td>{p.nombre}</td><td>{p.categoria}</td><td>{p.descripcion ?? "Sin descripción"}</td>
                            <td>{p.precio.toLocaleString("es-CL", {style:"currency",currency:"CLP"})}</td>
                            <td>{!p.stockRegistrado ? "Sin inventario" : p.stock === 0 ? <span className="badge bg-danger">Agotado</span> : p.stockCritico !== null && p.stock <= p.stockCritico ? <span className="badge bg-warning text-dark">{p.stock} disponibles · Crítico</span> : <span className="badge bg-success">{p.stock} disponibles</span>}</td>
                        </tr>)}
                    </tbody>
                </table>
            </div></div></div>
        </>;
    } catch {
        return <p className="text-danger">No se pudieron consultar los microservicios.</p>;
    }
}

export default function ProductosVendedor({ searchParams }: { searchParams: Parametros }) {
    return <MenuVendedor activo="productos"><div className="mt-4">
        <h4 className="card-title">Productos</h4><p className="card-text">Listado de productos y existencias</p>
        <ul className="nav nav-tabs"><li className="nav-item"><span className="nav-link active">Listado de productos</span></li></ul>
        <Suspense fallback={<p>Cargando productos...</p>}><Listado searchParams={searchParams} /></Suspense>
    </div></MenuVendedor>;
}
