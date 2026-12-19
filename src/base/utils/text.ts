// Lowercase without accents, so "limon" finds "Limón".
export function foldText(text:string): string {
	return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
