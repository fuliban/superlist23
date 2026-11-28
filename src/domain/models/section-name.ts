// Section names are stored upper-case, without accents, letters and spaces only, max 20 chars:
// "Lácteos y huevos" -> "LACTEOS Y HUEVOS", "Panadería" -> "PANADERIA".
export function normalizeSectionName(name:string): string {
    return name
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .toUpperCase()
        .replace(/[^A-Z ]/g, '')
        .slice(0, 20);
}
