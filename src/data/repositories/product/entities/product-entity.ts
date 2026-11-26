export interface ProductEntity {
	id: string;
	code: string;
	desc: string;
	userid:string;
	section?: string;
	status?: string;
	lastBuy?: Date;
	favourite?: boolean;
	urlImg?: string;	
}
