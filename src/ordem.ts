interface ManifestItem {
    id:string;
    href:string;
}

function ordenarCapitulos(manifest: ManifestItem[], spine: string[]): string[] {
    const resultado: string[] = [];
    for (const id of spine) {
        const href = buscarHref(manifest, id);
        if  ( href === undefined) {
            console.warn(`Aviso: O capítulo com id "${id}" não foi encontrado no manifest.`);
        }
        else {
            resultado.push(href);
        }
    }
    return resultado;
}
function buscarHref(manifest: ManifestItem[], id: string): string | undefined {
    for(const item of manifest){
        if(item.id === id){
            return item.href;
        }
    }
    return undefined;
}

const manifest: ManifestItem[] = [
  { id: "helena-1", href: "Text/helena-1.html" },
  { id: "helena-10", href: "Text/helena-10.html" },
  { id: "helena-2", href: "Text/helena-2.html" },
];

console.log(ordenarCapitulos(manifest, ["helena-1", "helena-2", "helena-10"]));
console.log(ordenarCapitulos(manifest, ["helena-1", "fantasma", "helena-2"]));