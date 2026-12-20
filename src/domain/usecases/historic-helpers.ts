import { filter, map, merge, Observable, of, take } from "rxjs";
import { UserModel } from "../models/user-model";
import { ProductModel } from "../models/product-model";
import { ActiveUser } from "../entities/active-user";
import { ItemsInActiveList } from "../entities/items-in-active-list";
import { ItemsNotInActiveList } from "../entities/items-not-in-active-list";

// Helpers shared by the use cases that read the purchase history.

// The active user, once loaded: after reloading the page it may still be loading.
export function loadedUser(activeUser:ActiveUser): Observable<UserModel> {
    const user=activeUser.getUser();
    if (user?.id) return of(user);
    return activeUser.userSubject.pipe(filter(user=>!!user?.id), take(1));
}

export interface ProductLookup {
    byId:Map<string,ProductModel>;
    byCode:Map<string,ProductModel>;
}

// The user's products (in the list or not), by id and by code, updated when they change.
// The entities' Subjects do not replay, so start from their getters.
export function productLookup(itemsInList:ItemsInActiveList, itemsNotInList:ItemsNotInActiveList): Observable<ProductLookup> {
    return merge(of(null), itemsInList.itemsSubject, itemsNotInList.itemsSubject).pipe(
        map(()=>{
            const products=[...itemsInList.getItemsInActiveList(), ...itemsNotInList.getItemsNotInActiveList()]
                .map(item=>item.product);
            return {
                byId:new Map(products.map(product=>[product.uid, product] as [string,ProductModel])),
                byCode:new Map(products.filter(product=>product.code).map(product=>[product.code, product] as [string,ProductModel])),
            };
        })
    );
}

// The historical records only keep the product's id and code. Records written by the old app
// version have no productId, only productCode, so those are matched by code.
export function findProduct(products:ProductLookup, productid:string|undefined, productcode:string): ProductModel|undefined {
    return (productid && products.byId.get(productid))
        || (productcode && products.byCode.get(productcode))
        || undefined;
}

// What the history screens show of a product: its name (its code when the product no longer
// exists) and its photo ('' when it has none).
export function productSummary(products:ProductLookup, productid:string|undefined, productcode:string): {description:string, photo:string} {
    const product=findProduct(products, productid, productcode);
    return {description:product?.description || productcode, photo:product?.photo || ''};
}
