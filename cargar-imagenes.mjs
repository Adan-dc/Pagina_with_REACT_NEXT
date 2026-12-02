import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:8085/api/v1/productos";

const TIPOS = {
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".avif": "image/avif",
};

const IMAGENES = [
    "/imagenesbotilleria/cervezas/six-pack-cerveza-escudo-silver-lata-473-cc.webp",
    "/imagenesbotilleria/cervezas/six-pack-cerveza-escudo-lata-473-cc.webp",
    "/imagenesbotilleria/cervezas/six-pack-cerveza-cristal-lata-473-cc.webp",
    "/imagenesbotilleria/cervezas/six-pack-cerveza-becker-lata-473-cc.webp",
    "/imagenesbotilleria/cervezas/six-pack-cerveza-royal-lata-473cc.webp",
    "/imagenesbotilleria/cervezas/six-pack-cerveza-heineken-lata-473-cc.webp",
    "/imagenesbotilleria/cervezas/six-pack-cerveza-miller-355-cc.webp",
    "/imagenesbotilleria/cervezas/six-pack-cerveza-corona-355-cc.jpg",
    "/imagenesbotilleria/cervezas/cerveza-corona-710-cc.jpg",
    "/imagenesbotilleria/cervezas/cerveza-miller-650-cc.jpg",
    "/imagenesbotilleria/cervezas/cerveza-kunstmann-torobayo-500-cc.webp",
    "/imagenesbotilleria/cervezas/lemon-stones-lata-350-cc.webp",
    "/imagenesbotilleria/cervezas/lemon-stones-maracuya-lata-350-cc.webp",
    "/imagenesbotilleria/cervezas/cerveza-stella-artois-660-cc.jpg",
    "/imagenesbotilleria/cervezas/cerveza-volcanes-del-sur-1-lt-chocolate-y-naranja.png",
    "/imagenesbotilleria/cervezas/cerveza-volcanes-del-sur-1-lt-lucuma.jpg",
    "/imagenesbotilleria/cervezas/cerveza-volcanes-del-sur-1-lt-doppelbock.png",
    "/imagenesbotilleria/cervezas/cerveza-budweiser-laton-740-cc.png",
    "/imagenesbotilleria/ron/ron-barcelo-anejo.jpeg",
    "/imagenesbotilleria/ron/ron-cabo-viejo.jpg",
    "/imagenesbotilleria/ron/RON-HAVANA-CLUB-ANEJO-ESPECIAL-750-CC-300x300-1.jpg",
    "/imagenesbotilleria/ron/petacon-ron.webp",
    "/imagenesbotilleria/ron/ron-bacardi-cata-oro.jpg",
    "/imagenesbotilleria/ron/ron-bacardi-carta-blanca.webp",
    "/imagenesbotilleria/vodka/RTD_SPIRIT_BLUEBERRY.webp",
    "/imagenesbotilleria/vodka/spriti-pina.webp",
    "/imagenesbotilleria/vodka/spirit-limon.png",
    "/imagenesbotilleria/vodka/eristoff-black.webp",
    "/imagenesbotilleria/vodka/eristoff.webp",
    "/imagenesbotilleria/bebidas/cocacola3lt.webp",
    "/imagenesbotilleria/bebidas/fanta-3lt.jpg",
    "/imagenesbotilleria/bebidas/sprite.png",
    "/imagenesbotilleria/bebidas/monster.png",
    "/imagenesbotilleria/bebidas/watts-pina.png",
    "/imagenesbotilleria/bebidas/watts-durazno.webp",
    "/imagenesbotilleria/bebidas/watss-naranja.webp",
    "/imagenesbotilleria/bebidas/watts-tuttifrutilla.jpg",
    "/imagenesbotilleria/bebidas/limon-soda-3lt.png",
    "/imagenesbotilleria/bebidas/orange-crush.png",
    "/imagenesbotilleria/bebidas/kem-3lt.webp",
    "/imagenesbotilleria/bebidas/pap-3lt.png",
    "/imagenesbotilleria/bebidas/bilz-3lt.jpg",
    "/imagenesbotilleria/bebidas/canada-dry-3lt.png",
    "/imagenesbotilleria/bebidas/redbull.webp",
    "/imagenesbotilleria/vinos/vino-santa-helena-blanco.jpg",
    "/imagenesbotilleria/vinos/santa-helena-tinto.webp",
    "/imagenesbotilleria/vinos/vino-120-tinto.webp",
    "/imagenesbotilleria/vinos/Vino-Gato-Cabernet-Sauvignon-Caja-2-L.webp",
    "/imagenesbotilleria/vinos/bodega-uno-vino-tinto.webp",
    "/imagenesbotilleria/vinos/bodega-uno-vino-blanco-2lt.png",
    "/imagenesbotilleria/vinos/120-cabernet-sauvignon-1.5lt.jpg",
    "/imagenesbotilleria/vinos/undurraga-merlot.webp",
    "/imagenesbotilleria/vinos/exportacion-selecto-cabernet-sauvignon-1.5lt.webp",
    "/imagenesbotilleria/vinos/exportacion-selecto-cabernet-sauvignon-1.5lt.webp",
    "/imagenesbotilleria/vinos/clos-de-pirque-vino-tinto-cabernet-sauvignon.webp",
    "/imagenesbotilleria/vinos/clos-de-pirque-vino-tinto-merlot.webp",
    "/imagenesbotilleria/vinos/vino-tinto-bodega-uno-1lt.webp",
    "/imagenesbotilleria/vinos/vino-bodega-uno-blanco-1lt.webp",
    "/imagenesbotilleria/vinos/santa-helena-tinto.webp",
    "/imagenesbotilleria/vinos/vino-120-tinto.webp",
    "/imagenesbotilleria/vinos/vino-120 blanco-1-lt.webp",
    "/imagenesbotilleria/vinos/clos-de-pirque-vino-tinto-1lt.jpg",
    "/imagenesbotilleria/vinos/vino-gato-tinto-1-lt.webp",
    "/imagenesbotilleria/vinos/vino-gato-merlot-1lt.jpg",
    "/imagenesbotilleria/vinos/Vino-Gato-Blanco-Caja-1-L.webp",
    "/imagenesbotilleria/vinos/vino-bodega-uno-500cc.webp",
    "/imagenesbotilleria/vinos/bodega-uno-vino-blanco-500cc.webp",
    "/imagenesbotilleria/vinos/santa-helena-tinto-500cc.jpg",
    "/imagenesbotilleria/vinos/vino-santa-helena-blanco-500cc.webp",
    "/imagenesbotilleria/vinos/120-tinto-500cc.jpg",
    "/imagenesbotilleria/vinos/blanco-120-500cc.webp",
    "/imagenesbotilleria/vinos/undurraga-pinot-sauvignon-750cc.webp",
    "/imagenesbotilleria/licores/martini-rosso.webp",
    "/imagenesbotilleria/licores/martini-blanco.webp",
    "/imagenesbotilleria/licores/cognac-tres-palos-1lt.webp",
    "/imagenesbotilleria/licores/capel-mix-toffee-cream-700-ml.jpg",
    "/imagenesbotilleria/licores/aguardiente-donihue-900cc.jpg",
    "/imagenesbotilleria/licores/santo-mojito-cocktail-750-cc.avif",
    "/imagenesbotilleria/licores/santa-margarita-fresa-coktail-750-cc.webp",
    "/imagenesbotilleria/licores/campanario-pina-colada-700-cc.webp",
    "/imagenesbotilleria/licores/campanario-chirimoya-colada-700-cc.jpg",
    "/imagenesbotilleria/licores/campanario-lucuma-colada-700-cc.webp",
    "/imagenesbotilleria/licores/campanario-mango-colado-700-cc.webp",
    "/imagenesbotilleria/licores/tequila-blanco-sombrero-negro-750-ml.webp",
    "/imagenesbotilleria/piscos/pisco-mal-paso-40-750-cc.webp",
    "/imagenesbotilleria/piscos/pisco-mistral-35-1-litro.webp",
    "/imagenesbotilleria/piscos/pisco-bauza-35-750-cc.jpg",
    "/imagenesbotilleria/piscos/pisco-campanario-mango-750-cc.jpeg",
    "/imagenesbotilleria/piscos/pisco-campanario-sour-750-cc.webp",
    "/imagenesbotilleria/piscos/pisco-secreto-peruano-sour-1-litro.jpg",
    "/imagenesbotilleria/piscos/pisco-secreto-peruano-mango-1-litro.webp",
    "/imagenesbotilleria/piscos/pisco-capel-especial-35-1-litro.jpeg",
    "/imagenesbotilleria/piscos/pisco-capel-sour-750-cc.webp",
    "/imagenesbotilleria/piscos/pisco-capel-mango-750-cc.webp",
    "/imagenesbotilleria/whisky/whisky-red-label-750-cc.webp",
    "/imagenesbotilleria/whisky/whisky-ballantines-finest-1-litro.jpeg",
    "/imagenesbotilleria/whisky/whisky-vat-69-750-cc.jpg",
    "/imagenesbotilleria/whisky/whisky-jack-daniels-honey-750-cc.webp",
    "/imagenesbotilleria/whisky/baileys-original.webp"
];

for (let i = 0; i < IMAGENES.length; i++) {
    const id = i + 1;
    const ruta = path.join("public", IMAGENES[i]);
    const extension = path.extname(ruta).toLowerCase();

    const formulario = new FormData();
    formulario.append(
        "archivo",
        new Blob([fs.readFileSync(ruta)], { type: TIPOS[extension] }),
        path.basename(ruta)
    );

    const respuesta = await fetch(BASE + "/" + id + "/imagen", {
        method: "POST",
        body: formulario,
    });

    console.log(respuesta.ok ? "OK" : "FALLO", id, IMAGENES[i]);
}