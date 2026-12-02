
import Link from "next/link";
import { Suspense } from "react";

import Navbar from "../components/Navbar";

interface Categoria {
    id: number;
    nombre: string;
    descripcion: string;
}

interface Producto {
    id: number;
    nombre: string;
    descripcion: string | null;
    categoriaid: number | null;
    imagen: string | null;
}

type Parametros = Promise<{
    id?: string | string[];
    nombre?: string | string[];
}>;

async function ListaCategorias({
    searchParams
}: {
    searchParams: Parametros
}) {

        try {

            const { id, nombre } = await searchParams;

            const respuestaCategorias = await fetch(
                "http://localhost:8084/api/categorias",
                { cache: "no-store" }
            );

            const respuestaProductos = await fetch(
                "http://localhost:8085/api/v1/productos",
                { cache: "no-store" }
            );

            if (!respuestaCategorias.ok || !respuestaProductos.ok) {
                throw new Error("Error al cargar los datos");
            }

            const categorias: Categoria[] =
                await respuestaCategorias.json();

            const productos: Producto[] =
                await respuestaProductos.json();

            if (id !== undefined || nombre !== undefined) {

                const normalizar = (valor: string) => valor.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
                const alias: Record<string, string[]> = {
                    bebidas: ["bebidas", "bebidas sin alcohol"], cerveza: ["cerveza", "cervezas"],
                    vinos: ["vino", "vinos"], licores: ["licor", "licores"],
                    ron: ["ron", "rones"], vodka: ["vodka", "vodkas"],
                    pisco: ["pisco", "piscos"], whisky: ["whisky", "whiskies", "whiskys"]
                };
                const categoria = typeof id === "string"
                    ? categorias.find(c => String(c.id) === id)
                    : typeof nombre === "string"
                        ? categorias.find(c => (alias[nombre] ?? [nombre]).includes(normalizar(c.nombre)))
                        : undefined;

                if (!categoria) {
                    return (
                        <div>
                            <Link href="/categorias">
                                Volver a categorías
                            </Link>

                            <p>Categoría no encontrada.</p>
                        </div>
                    );
                }

                const productosCategoria = productos.filter(
                    p => p.categoriaid === categoria.id
                );

                return (
                    <div>

                        <Link href="/categorias">
                            ← Volver a categorías
                        </Link>

                        <h2 className="mt-3 mb-3">
                            {categoria.nombre}
                        </h2>

                        <div className="row g-3">

                            {productosCategoria.map((producto) => (
                                <div
                                    className="col-6 col-md-3"
                                    key={producto.id}
                                >
                                    <div className="card card-producto h-100">

                                        {producto.imagen && (
                                            <img
                                                src={`http://localhost:8085/api/v1/productos/${producto.id}/imagen`}
                                                alt={producto.nombre}
                                                className="card-img-top"
                                                style={{
                                                    height: 200,
                                                    objectFit: "contain"
                                                }}
                                            />
                                        )}

                                        <div className="card-body">

                                            <h5 className="card-title">
                                                {producto.nombre}
                                            </h5>
                                            <Link href={`/detalleProducto?id=${producto.id}`} className="btn btn-outline-primary btn-sm mb-2">Ver detalle</Link>

                                            <p className="card-text">
                                                {producto.descripcion}
                                            </p>

                                        </div>

                                    </div>
                                </div>
                            ))}

                        </div>

                        {productosCategoria.length === 0 && (
                            <p>No hay productos en esta categoría.</p>
                        )}

                    </div>
                );
            }

            return (
                <div className="row g-3">

                    {categorias.map((categoria) => (

                        <div
                            className="col-6 col-md-3"
                            key={categoria.id}
                        >

                            <Link
                                href={`/categorias?id=${categoria.id}`}
                                className="link-none"
                            >

                                <div className="card card-producto text-center">

                                    <div className="card-body">

                                        <h5 className="card-title text-capitalize">
                                            {categoria.nombre}
                                        </h5>

                                        <p className="card-text">
                                            {categoria.descripcion}
                                        </p>

                                        <p className="card-text">
                                            {productos.filter(
                                                p => p.categoriaid === categoria.id
                                            ).length} productos
                                        </p>

                                    </div>

                                </div>

                            </Link>

                        </div>

                    ))}

                    {categorias.length === 0 && (
                        <p>No hay categorías registradas.</p>
                    )}

                </div>
            );

        } catch (error) {

            console.error("Error al cargar categorías:", error);

            return (
                <p className="text-danger">
                    No se pudieron cargar los datos.
                </p>
            );
        }
    }

    export default function Categorias({
        searchParams
    }: {
        searchParams: Parametros
    }) {

        return (
            <main className="text-dark pagina-boti">

                <Navbar activo="/categorias" />

                <div className="container py-4">

                    <h1>Categorías</h1>

                    <Suspense fallback={<p>Cargando categorías...</p>}>

                        <ListaCategorias searchParams={searchParams} />

                    </Suspense>

                </div>

            </main>
        );
}
