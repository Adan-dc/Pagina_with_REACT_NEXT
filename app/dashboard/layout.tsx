import ProteccionAdmin from "@/app/components/ProteccionAdmin";

export default function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <ProteccionAdmin>{children}</ProteccionAdmin>;
}
