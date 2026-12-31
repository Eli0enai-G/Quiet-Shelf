export interface ManifestItem {
    id:string;
    href:string;
}

export function ordenarCapitulos(manifest: ManifestItem[], spine: string[]): string[] {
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
