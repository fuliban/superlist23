// One purchase as shown in the purchase history screen.
export interface PurchaseHistoryEntry {
    productid:string,
    productcode:string,
    // The product's description, or its code when the product no longer exists.
    description:string,
    // The product's photo, '' when it has none.
    photo:string,
    date:Date
}
