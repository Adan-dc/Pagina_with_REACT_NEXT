import { redirect } from "next/navigation";

export default function CategoriaAnterior() {
    redirect("/categorias?nombre=cerveza");
}
