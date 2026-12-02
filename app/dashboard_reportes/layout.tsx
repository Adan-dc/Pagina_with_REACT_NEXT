import ProteccionAdmin from "@/app/components/ProteccionAdmin";

export default function ReportesLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <ProteccionAdmin>{children}</ProteccionAdmin>;
}
