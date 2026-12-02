import ProteccionAdmin from "@/app/components/ProteccionAdmin";

export default function UsuariosLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <ProteccionAdmin>{children}</ProteccionAdmin>;
}
