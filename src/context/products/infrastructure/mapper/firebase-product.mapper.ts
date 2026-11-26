import { DocumentData, DocumentReference, QueryDocumentSnapshot, SnapshotOptions } from "firebase/firestore";
import { Mapper } from "src/base/utils/mapper";
import { ProductEntity } from "../entities/product-entity";
import { Injectable } from "@angular/core";


@Injectable({
  providedIn: 'root'
})

export class FirebaseProductMapper implements Mapper<DocumentData,ProductEntity> {
  mapFrom(param: DocumentData): ProductEntity {
    return {
        id: '',
        code:'',
        desc:'',
        urlImg:'',
        userid:'',
        section:'',
        favourite:false
    }
  }

  mapTo(param: ProductEntity): DocumentData {
    return <DocumentData> {
        'code':'product.code',
        'desc':'product.desc',
        'section':'product.section',
        'favourite':false,
        'urlImg':''
    } 

  }

  firebaseProductConverter = {
    toFirestore(product: ProductEntity): DocumentData {
        return {
            'code':product.code,
            'desc':product.desc,
            'section':product.section,
            'favourite':product.favourite || false,
            'urlImg':product.urlImg || ''
          } ;
    },
    fromFirestore(
      snapshot: QueryDocumentSnapshot,
      options: SnapshotOptions
    ): ProductEntity {
      const data = snapshot.data(options)!;
      //return new Post(data.title, data.author);
      return {id: '',
            code: data['code'],
            desc: data['desc'],
            section:data['section'],
            favourite: data['favourite'],
            urlImg: data['urlImg'],
            userid:''
            } ;    
    }
  };
/*
  firebaseProductConverter= {
    fromFirestore(
        snapshot: QueryDocumentSnapshot,
        options: SnapshotOptions
    ): ProductEntity {
        const data = snapshot.data(options)!;
    
        return {id: '',
            code: data['code'],
            desc: data['desc'],
            section:data['section'],
            favourite: data['favourite'],
            urlImg: data['urlImg'],
            userid:''
            } ;        
    },

    toFirestore: (product:ProductModel): DocumentData => {
        return {
          'code':product.code,
          'desc':product.description,
          'section':product.sectionName,
          'favourite':product.favourite || false,
          'urlImg':product.photo || ''
        } ;
    }
  }
  */
    /*
    mapFrom(param: DocumentData): ProductModel {
        return {id: param.id,
            code: param['code'],
            desc: firebaseProduct['desc'],
            section:firebaseProduct['section'],
            status: firebaseProduct['status'],
            lastBuy: firebaseProduct['lastBuy'],
            favourite: firebaseProduct['favourite'],
            urlImg: firebaseProduct['urlImg'],
            quantity:firebaseProduct['quantity']} ;
}
    }
    mapTo(param: ProductModel): DocumentData {
        return {
            'code':product.code,
            'desc':product.desc,
            'section':product.section,
            'status':product.status || '',
            'lastBuy':product.lastBuy || null,
            'favourite':product.favourite || false,
            'urlImg':product.urlImg || '',
            'quantity':product.quantity || 0} ;
    }
*/
    
}
