"use server";

import { auth0 } from "@/lib/auth0";

export type UsuarioListado = {
    id: number;
    auth0Id: string | null;
    nombre: string;
    email: string;
    rol: "ADMIN" | "VENDEDOR" | "CLIENTE";
};

export async function obtenerUsuarios(): Promise<UsuarioListado[]> {
    const session = await auth0.getSession();

    if (!session) {
        throw new Error("La sesión no está activa");
    }

    const { token } = await auth0.getAccessToken();

    const respuesta = await fetch(
        "http://localhost:8080/api/v1/usuarios",
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    if (!respuesta.ok) {
        const detalle = await respuesta.text();

        throw new Error(
            `No se pudieron obtener los usuarios. Error ${respuesta.status}: ${detalle}`
        );
    }

    return respuesta.json();
}
