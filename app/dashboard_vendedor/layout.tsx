import { auth0 } from "@/lib/auth0";
import { redirect } from "next/navigation";

type Usuario = {
    id: number;
    auth0Id: string;
    nombre: string;
    email: string;
    rol: string;
};

export default async function LayoutVendedor({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const session = await auth0.getSession();

    if (!session) {
        redirect(
            "/auth/login?returnTo=/dashboard_vendedor"
        );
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
        redirect("/");
    }

    const usuario: Usuario = await respuesta.json();

    if (usuario.rol === "ADMIN") {
        redirect("/dashboard");
    }

    if (usuario.rol !== "VENDEDOR") {
        redirect("/");
    }

    return <>{children}</>;
}
