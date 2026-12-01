import { Suspense } from "react";
import MenuVendedor from "../MenuVendedor";
import { cargarCatalogo } from "../../lib/catalogo";

async function FilasCategorias() {
    try {
        const { categorias, productos } = await cargarCatalogo();
        if (categorias.length === 0) return <tr><td colSpan={4}>No hay categorías registradas.</td></tr>;
        return categorias.map(categoria => {
            const asociados = productos.filter(p => p.categoriaid === categoria.id);
            const disponibilidad = asociados.some(p => p.stock > 0) ? "Sí" : asociados.some(p => !p.stockRegistrado) ? "Sin inventario completo" : "No";
            return <tr key={categoria.id}><td>{categoria.id}</td><td>{categoria.nombre}</td><td>{asociados.length}</td><td>{disponibilidad}</td></tr>;
        });
    } catch {
        return <tr><td colSpan={4} className="text-danger">No se pudieron consultar los microservicios.</td></tr>;
    }
}

export default function CategoriasVendedor() {
    return (
        <MenuVendedor activo="categorias">
            <div className="mt-4">
                <h4 className="card-title">Categorias</h4>
                <p className="card-text">Listado de categorias</p>
                <ul className="nav nav-tabs"><li className="nav-item"><span className="nav-link active">Listado de categorias</span></li></ul>
                <div className="card text-start mt-3"><div className="card-body"><div className="table-responsive small">
                    <table className="table table-striped table-sm table-hover">
                        <thead><tr><th>#</th><th>Categoria</th><th>Cantidad de productos</th><th>Disponible (con stock)</th></tr></thead>
                        <tbody><Suspense fallback={<tr><td colSpan={4}>Cargando categorías...</td></tr>}><FilasCategorias /></Suspense></tbody>
                    </table>
                </div></div></div>
            </div>
        </MenuVendedor>
    );
}
