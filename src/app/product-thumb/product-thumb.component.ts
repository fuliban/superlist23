import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

// Small square with the product's photo or, when it has none, the first two letters of its
// code (PI, RE, CA...), like the cards of the buy mode. Used by the history screens.
@Component({
    selector: 'app-product-thumb',
    templateUrl: './product-thumb.component.html',
    styleUrls: ['./product-thumb.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ProductThumbComponent {
  @Input() photo:string='';
  @Input() code:string='';
}
