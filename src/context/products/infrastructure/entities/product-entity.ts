export interface ProductEntity {
	id: string;
	code: string;
	desc: string;
	userid:string;
	section?: string;		
	favourite?: boolean;
	urlImg?: string;	
}
