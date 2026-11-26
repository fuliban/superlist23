import { Observable } from "rxjs";

export interface UseCase<Params,Result> {
    execute(params:Params):Observable<Result>
}
