import { firstValueFrom, from, Observable } from "rxjs";
import { UseCase } from "src/domain/base/use-case";
import { ActiveUser } from "src/domain/entities/active-user";
import { ProductRepository } from "../../domain/repositories/product.repository";

// Builds a product code from its description and returns the first one not in use:
// "Leche entera" -> LECENT01, LECENT02... ; "Pan" -> PAN01, PAN02...
export class GenerateProductCodeUsecase implements UseCase<{description:string}, string> {
    constructor(
        private productRepo:ProductRepository,
        private activeUser:ActiveUser
    ) {
    }

    execute(params: { description: string; }): Observable<string> {
        return from(this.firstFreeCode(GenerateProductCodeUsecase.baseCode(params.description)));
    }

    static baseCode(description:string): string {
        const words=description.trim().split(/\s+/);
        const base=words[1] ? words[0].slice(0,3)+words[1].slice(0,3) : words[0].slice(0,6);
        return base.toUpperCase();
    }

    private async firstFreeCode(base:string): Promise<string> {
        if (!base) return '';

        const userid=this.activeUser.getUser().id;
        for (let index=1; index<=99; index++) {
            const code=base+String(index).padStart(2,'0');
            const existing=await firstValueFrom(this.productRepo.getProductByCode({productCode:code, userid}));
            if (!existing) return code;
        }
        return '';
    }
}
