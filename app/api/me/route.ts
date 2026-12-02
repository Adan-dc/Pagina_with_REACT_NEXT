import { NextResponse } from "next/server";
import { auth0 } from "@/lib/auth0";

export async function GET() {
    try {
        const session = await auth0.getSession();

        if (!session) {
            return NextResponse.json({ error: "sin sesion" }, { status: 401 });
        }

        const { token } = await auth0.getAccessToken();

        const respuesta = await fetch(
            "http://localhost:8080/api/v1/usuarios/me/sincronizar",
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
            return NextResponse.json(
                { error: "no se pudo sincronizar" },
                { status: respuesta.status }
            );
        }

        const usuario = await respuesta.json();

        return NextResponse.json({
            id: usuario.id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol,
        });
    } catch {
        return NextResponse.json({ error: "error" }, { status: 500 });
    }
}