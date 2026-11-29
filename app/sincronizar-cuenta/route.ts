import { NextResponse } from "next/server";
import { auth0 } from "@/lib/auth0";

const URL_API = "http://localhost:8080/api/v1/usuarios";

export async function GET(request: Request) {
    try {
        const session = await auth0.getSession();

        if (!session) {
            return NextResponse.redirect(
                new URL("/iniciar-sesion", request.url)
            );
        }

        const { token } = await auth0.getAccessToken();

        const respuesta = await fetch(
            `${URL_API}/me/sincronizar`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombre:
                        session.user.name ??
                        session.user.nickname ??
                        "Usuario",
                    email: session.user.email,
                }),
                cache: "no-store",
            }
        );

        if (!respuesta.ok) {
            const mensaje = await respuesta.text();

            console.error(
                "Error al sincronizar el usuario:",
                respuesta.status,
                mensaje
            );

            return new NextResponse(
                `No se pudo registrar el usuario. Error ${respuesta.status}: ${mensaje}`,
                { status: respuesta.status }
            );
        }

        const usuario = await respuesta.json();

        /*
         * La cuenta nueva se crea como CLIENTE.
         * Si después cambias su rol, esta ruta conservará ese cambio.
         */
        if (usuario.rol === "ADMIN") {
            return NextResponse.redirect(
                new URL("/dashboard", request.url)
            );
        }

        if (usuario.rol === "VENDEDOR") {
            return NextResponse.redirect(
                new URL("/dashboard_vendedor", request.url)
            );
        }

        return NextResponse.redirect(new URL("/", request.url));
    } catch (error) {
        console.error("Error de sincronización:", error);

        return new NextResponse(
            "Ocurrió un error al sincronizar la cuenta con la base de datos.",
            { status: 500 }
        );
    }
}