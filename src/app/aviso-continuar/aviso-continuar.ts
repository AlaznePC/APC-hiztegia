import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-aviso-continuar',
  standalone: true,
  templateUrl: './aviso-continuar.html',
})
export class AvisoContinuar {
  @Input() pendientes = 0;
  @Input() total = 0;

  @Output() continuar = new EventEmitter<void>();
  @Output() descartar = new EventEmitter<void>();
}
