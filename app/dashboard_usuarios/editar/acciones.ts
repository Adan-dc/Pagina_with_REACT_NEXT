"use server";

import { auth0 } from "@/lib/auth0";

interface UsuarioApi {
    id: number;
    auth0Id?: string | null;
    nombre: string;
    email: string;
    rol: "CLIENTE" | "VENDEDOR" | "ADMIN";
}

interface DatosEdicion {
    nombre: string;
    email: string;
    rol: "CLIENTE" | "VENDEDOR" | "ADMIN";
}

const API_URL =
    process.env.BACKEND_API_URL ??
    "http://localhost:8080/api/v1";

async function obtenerToken(): Promise<string> {
    const acceso = await auth0.getAccessToken();

    if (!acceso.token) {
        throw new Error("No se encontró el token de acceso de Auth0.");
    }

    return acceso.token;
}

async function lanzarErrorApi(respuesta: Response): Promise<never> {
    const detalle = await respuesta.text();

    throw new Error(
        detalle || `El backend respondió con el código ${respuesta.status}.`
    );
}

export async function listarUsuarios(): Promise<UsuarioApi[]> {
    const token = await obtenerToken();

    const respuesta = await fetch(`${API_URL}/usuarios`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
    });

    if (!respuesta.ok) {
        await lanzarErrorApi(respuesta);
    }

    return respuesta.json();
}

export async function actualizarUsuario(
    id: number,
    datos: DatosEdicion
): Promise<UsuarioApi> {
    const token = await obtenerToken();

    const respuesta = await fetch(`${API_URL}/usuarios/${id}`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
        cache: "no-store",
    });

    if (!respuesta.ok) {
        await lanzarErrorApi(respuesta);
    }

    return respuesta.json();
}