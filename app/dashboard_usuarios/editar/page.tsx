"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { actualizarUsuario, listarUsuarios } from "./acciones";

type Rol = "CLIENTE" | "VENDEDOR" | "ADMIN";

interface Usuario {
    id: number;
    auth0Id?: string | null;
    nombre: string;
    email: string;
    rol: Rol;
}

interface FormularioUsuario {
    nombre: string;
    email: string;
    rol: Rol;
}

const formularioInicial: FormularioUsuario = {
    nombre: "",
    email: "",
    rol: "CLIENTE",
};

export default function DashboardUsuarioEditar() {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [usuarioId, setUsuarioId] = useState("");
    const [formulario, setFormulario] =
        useState<FormularioUsuario>(formularioInicial);

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    useEffect(() => {
        let componenteActivo = true;

        async function cargarUsuarios() {
            try {
                const datos = await listarUsuarios();

                if (componenteActivo) {
                    // La edición sincroniza MySQL y Auth0,
                    // por eso solo muestra usuarios vinculados a Auth0.
                    setUsuarios(datos.filter((usuario) => usuario.auth0Id));
                }
            } catch (error) {
                if (componenteActivo) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "No fue posible cargar los usuarios."
                    );
                }
            } finally {
                if (componenteActivo) {
                    setCargando(false);
                }
            }
        }

        cargarUsuarios();

        return () => {
            componenteActivo = false;
        };
    }, []);

    function seleccionarUsuario(evento: ChangeEvent<HTMLSelectElement>) {
        const idSeleccionado = evento.target.value;
        setUsuarioId(idSeleccionado);
        setError("");
        setMensaje("");

        const usuario = usuarios.find(
            (item) => String(item.id) === idSeleccionado
        );

        if (!usuario) {
            setFormulario(formularioInicial);
            return;
        }

        setFormulario({
            nombre: usuario.nombre ?? "",
            email: usuario.email ?? "",
            rol: usuario.rol,
        });
    }

    function cambiarCampo(
        evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        const { name, value } = evento.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value,
        }));
    }

    async function handleGuardar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (!usuarioId) {
            setError("Selecciona el usuario que deseas editar.");
            return;
        }

        setGuardando(true);
        setError("");
        setMensaje("");

        try {
            const usuarioActualizado = await actualizarUsuario(
                Number(usuarioId),
                formulario
            );

            setUsuarios((anteriores) =>
                anteriores.map((usuario) =>
                    usuario.id === usuarioActualizado.id
                        ? usuarioActualizado
                        : usuario
                )
            );

            setMensaje("El usuario se actualizó correctamente.");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible editar el usuario."
            );
        } finally {
            setGuardando(false);
        }
    }

    return (
        <div className="Dashboard">
            <header
                className="navbar sticky-top bg-dark flex-md-nowrap p-0 shadow"
                data-bs-theme="dark"
            >
                <a
                    className="navbar-brand col-md-3 col-lg-2 me-0 px-3 fs-6 text-white"
                    href="/dashboard"
                >
                    Botillería J&C
                </a>
            </header>

            <div className="container-fluid">
                <div className="row">
                    <aside className="sidebar border border-right col-md-3 col-lg-2 p-0 bg-body-tertiary">
                        <div
                            className="offcanvas-md offcanvas-start bg-body-tertiary"
                            tabIndex={-1}
                            id="sidebarMenu"
                            aria-labelledby="sidebarMenuLabel"
                        >
                            <div className="offcanvas-header">
                                <h5
                                    className="offcanvas-title"
                                    id="sidebarMenuLabel"
                                >
                                    Botillería J&C
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    data-bs-dismiss="offcanvas"
                                    data-bs-target="#sidebarMenu"
                                    aria-label="Cerrar"
                                />
                            </div>

                            <div className="offcanvas-body d-md-flex flex-column p-0 pt-lg-3 overflow-y-auto">
                                <ul className="nav flex-column">
                                    <li className="nav-item mx-2">
                                        <a
                                            href="/dashboard"
                                            className="nav-link nav-menu d-flex gap-2"
                                        >
                                            <i className="bi bi-house-fill" />
                                            Dashboard
                                        </a>
                                    </li>

                                    <li className="nav-item mx-2">
                                        <a
                                            href="/admin/ordenes"
                                            className="nav-link nav-menu d-flex gap-2"
                                        >
                                            <i className="bi bi-file-earmark" />
                                            Órdenes
                                        </a>
                                    </li>

                                    <li className="nav-item mx-2">
                                        <a
                                            href="/dashboard_productos"
                                            className="nav-link nav-menu d-flex gap-2"
                                        >
                                            <i className="bi bi-cart" />
                                            Productos
                                        </a>
                                    </li>

                                    <li className="nav-item mx-2">
                                        <a
                                            href="/dashboard_categoria"
                                            className="nav-link nav-menu d-flex gap-2"
                                        >
                                            <i className="bi bi-list-ul" />
                                            Categorías
                                        </a>
                                    </li>

                                    <li className="nav-item mx-2">
                                        <a
                                            href="/dashboard_usuarios"
                                            className="nav-link nav-menu d-flex gap-2 nav-active"
                                        >
                                            <i className="bi bi-people" />
                                            Usuarios
                                        </a>
                                    </li>

                                    <li className="nav-item mx-2">
                                        <a
                                            href="/admin/reportes"
                                            className="nav-link nav-menu d-flex gap-2"
                                        >
                                            <i className="bi bi-graph-up" />
                                            Reportes
                                        </a>
                                    </li>
                                </ul>

                                <hr className="my-3" />

                                <ul className="nav flex-column mb-auto">
                                    <li className="nav-item mx-2">
                                        <a
                                            href="/admin/perfil"
                                            className="nav-link nav-menu d-flex gap-2"
                                        >
                                            <i className="bi bi-person-circle" />
                                            Perfil
                                        </a>
                                    </li>
                                </ul>

                                <hr className="my-3" />

                                <ul className="nav flex-column mb-auto">
                                    <li className="nav-item mt-2 mx-2">
                                        <a
                                            className="mx-4 text-center d-flex gap-2 btn btn-dark"
                                            href="/"
                                        >
                                            <i className="bi bi-shop" />
                                            <strong>Tienda</strong>
                                        </a>
                                    </li>

                                    <li className="nav-item mt-2 mx-2">
                                        <a
                                            className="mx-4 text-center d-flex gap-2 btn btn-danger"
                                            href="/auth/logout"
                                        >
                                            <i className="bi bi-door-closed" />
                                            Cerrar sesión
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </aside>

                    <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4 mb-3">
                        <div className="mt-4">
                            <h4>
                                <a
                                    href="/dashboard_usuarios"
                                    className="text-secondary me-2"
                                >
                                    <i className="bi bi-arrow-left-circle-fill" />
                                </a>
                                Editar usuarios
                            </h4>

                            <div className="card text-start">
                                <div className="card-body">
                                    <h4 className="card-title">
                                        Edición de usuario
                                    </h4>

                                    <p className="card-text">
                                        Selecciona un usuario y modifica sus datos.
                                    </p>

                                    {error && (
                                        <div className="alert alert-danger" role="alert">
                                            {error}
                                        </div>
                                    )}

                                    {mensaje && (
                                        <div className="alert alert-success" role="status">
                                            {mensaje}
                                        </div>
                                    )}

                                    <form onSubmit={handleGuardar}>
                                        <div className="mb-3">
                                            <label
                                                htmlFor="usuarioSeleccionado"
                                                className="form-label"
                                            >
                                                Usuario que deseas editar
                                                <small className="text-danger">*</small>
                                            </label>

                                            <select
                                                id="usuarioSeleccionado"
                                                className="form-select"
                                                value={usuarioId}
                                                onChange={seleccionarUsuario}
                                                disabled={cargando}
                                                required
                                            >
                                                <option value="" disabled>
                                                    {cargando
                                                        ? "Cargando usuarios..."
                                                        : "Selecciona un usuario"}
                                                </option>

                                                {usuarios.map((usuario) => (
                                                    <option
                                                        key={usuario.id}
                                                        value={String(usuario.id)}
                                                    >
                                                        {usuario.nombre} — {usuario.email}
                                                    </option>
                                                ))}
                                            </select>

                                            {!cargando && usuarios.length === 0 && (
                                                <small className="form-text">
                                                    No hay usuarios vinculados a Auth0 para editar.
                                                </small>
                                            )}
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label
                                                    htmlFor="nombre"
                                                    className="form-label"
                                                >
                                                    Nombre completo
                                                    <small className="text-danger">*</small>
                                                </label>

                                                <input
                                                    type="text"
                                                    id="nombre"
                                                    name="nombre"
                                                    className="form-control"
                                                    value={formulario.nombre}
                                                    onChange={cambiarCampo}
                                                    disabled={!usuarioId || guardando}
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-6 mb-3">
                                                <label
                                                    htmlFor="email"
                                                    className="form-label"
                                                >
                                                    Correo electrónico
                                                    <small className="text-danger">*</small>
                                                </label>

                                                <input
                                                    type="email"
                                                    id="email"
                                                    name="email"
                                                    className="form-control"
                                                    value={formulario.email}
                                                    onChange={cambiarCampo}
                                                    disabled={!usuarioId || guardando}
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-6 mb-3">
                                                <label
                                                    htmlFor="rol"
                                                    className="form-label"
                                                >
                                                    Rol
                                                    <small className="text-danger">*</small>
                                                </label>

                                                <select
                                                    id="rol"
                                                    name="rol"
                                                    className="form-select"
                                                    value={formulario.rol}
                                                    onChange={cambiarCampo}
                                                    disabled={!usuarioId || guardando}
                                                    required
                                                >
                                                    <option value="CLIENTE">Cliente</option>
                                                    <option value="VENDEDOR">Vendedor</option>
                                                    <option value="ADMIN">Administrador</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="text-end">
                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                                disabled={!usuarioId || guardando}
                                            >
                                                {guardando
                                                    ? "Guardando..."
                                                    : "Guardar cambios"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}