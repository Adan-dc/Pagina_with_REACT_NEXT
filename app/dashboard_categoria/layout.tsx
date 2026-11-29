import ProteccionAdmin from "@/app/components/ProteccionAdmin";

export default function CategoriasLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <ProteccionAdmin>{children}</ProteccionAdmin>;
}
