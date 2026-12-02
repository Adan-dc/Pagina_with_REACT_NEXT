import { auth0 } from "@/lib/auth0";
import { redirect } from "next/navigation";

type UsuarioActual = {
    id: number;
    auth0Id: string;
    nombre: string;
    email: string;
    rol: "ADMIN" | "VENDEDOR" | "CLIENTE";
};

export default async function ProteccionAdmin({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const session = await auth0.getSession();

    if (!session) {
        redirect("/auth/login?returnTo=/dashboard");
    }

    let token: string;

    try {
        const accessToken = await auth0.getAccessToken();
        token = accessToken.token;
    } catch {
        redirect("/auth/login?returnTo=/dashboard");
    }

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
        redirect("/");
    }

    const usuario: UsuarioActual = await respuesta.json();

    if (usuario.rol === "VENDEDOR") {
        redirect("/dashboard_vendedor");
    }

    if (usuario.rol !== "ADMIN") {
        redirect("/");
    }

    return <>{children}</>;
}
