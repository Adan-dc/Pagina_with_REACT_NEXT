import ProteccionAdmin from "@/app/components/ProteccionAdmin";

export default function ProductosLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <ProteccionAdmin>{children}</ProteccionAdmin>;
}
