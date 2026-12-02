import ProteccionAdmin from "@/app/components/ProteccionAdmin";

export default function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <ProteccionAdmin>{children}</ProteccionAdmin>;
}
