import { Injectable } from "@angular/core";
import { UserModel } from "../models/user-model";
import { Subject } from "rxjs";
import { User } from "firebase/auth";

@Injectable({
    providedIn: 'root'
  })

export class ActiveUser {
    private user:UserModel=<UserModel>{};
    
    public userSubject:Subject<UserModel> = new Subject();

    constructor() {
      this.user=<UserModel>{}
    }

    public setUser(user:UserModel) {
      this.user=user;

      this.userSubject.next(user);
    }

    public getUser():UserModel {
      return this.user;
    } 
}
