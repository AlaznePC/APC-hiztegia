import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Hitz, ResultadoExamen } from '../hiztegia';
import { elegirSinRepetir, esCorrecta, normalizar, recordarReciente, formatearFecha } from '../utilidades';
import { borrarProgreso, guardarProgreso, OpcionesHiztegia } from '../progresoPractica';

const palabraVacia = (): Hitz => ({id:'', eu: '', es: [], maila: '', ikasturtea: 0, data: '' });

@Component({
  imports: [FormsModule],
  selector: 'app-hiztegia-praktikatu-practica',
  templateUrl: './hiztegia-praktikatu-practica.html',
})
export class HiztegiaPraktikatuPractica implements OnInit {
  readonly formatearFecha = formatearFecha;

  @ViewChild('primerInput') primerInput?: ElementRef<HTMLInputElement>;
  @Input() palabrasAEstudiar: Hitz[] = [];
  @Input() modoExamen: boolean = false;
  @Input() total: number = 0;
  @Input() opciones: OpcionesHiztegia = {
    modo: 'Euskara',
    nivel: 'Todos',
    ikasturtea: 'Todos',
    fecha: 'Todos'
  };
  modo: string = 'Euskara';
  palabraSeleccionada: Hitz = palabraVacia();
  nPalabras = 0;
  palabraIntroducida = '';
  intentos = 3;
  acertado = false;
  textoAcierto = '';
  classTextoAcierto = 'text-center';
  textoFin = '';
  classTextoFin = 'text-center text-success fw-bold fs-2';
  solucion = '';
  falladas = 0;
  listaAciertosYFallos: ResultadoExamen[] = [];
  recientes: Hitz[] = [];
  pendientes: string[] = [];
  @Output() reset = new EventEmitter<void>();

  ngOnInit(): void {
    this.modo = this.opciones.modo;
    this.palabrasAEstudiar = [...this.palabrasAEstudiar];
    this.nPalabras = this.total;
    this.pendientes = this.palabrasAEstudiar.map(p => normalizar(p.eu));
    if(!this.modoExamen){
      guardarProgreso({
      version: 1,
      tipo: 'hiztegia',
      guardadoEn: Date.now(),
      opciones: this.opciones,
      pendientes: this.pendientes,
      total: this.total,
    });
    }
    
    this.sacarPalabra();
  }

  get respuestaVisible(): string {
    const p = this.palabraSeleccionada;
    let respuesta = '';
    if (this.modo === 'Euskara') {
      respuesta = p.es.join(' / ');
      if (p.notaes) {
        respuesta += ' (' + p.notaes + ')';
      }
    } else {
      respuesta = [p.eu, ...(p.eu_alt ?? [])].join(' / ');
      if (p.notaeu) {
        respuesta += ' (' + p.notaeu + ')';
      }
    }
    return respuesta.toLowerCase();
  }

  get respuestaTotal(): string {
    const p = this.palabraSeleccionada;
    let respuesta = '';
    respuesta += [p.eu, ...(p.eu_alt ?? [])].join(' / ');
    if (p.notaeu) {
      respuesta += ' (' + p.notaeu + ')';
    }
    respuesta += ' = ';
    respuesta += p.es.join(' / ');
    if (p.notaes) {
      respuesta += ' (' + p.notaes + ')';
    }
    return respuesta.toLowerCase();
  }

  public sacarPalabra(): void {
    if (this.palabrasAEstudiar.length === 0) {
      return;
    }
    this.palabraSeleccionada = elegirSinRepetir(this.palabrasAEstudiar, this.recientes);
    this.recientes= recordarReciente(this.recientes, this.palabraSeleccionada);
    this.intentos = 3;
    this.textoAcierto = '';
    this.classTextoAcierto = 'text-center';
    this.acertado = false;
    this.palabraIntroducida = '';
    this.solucion = '';
    this.enfocarInput();
  }

  public probar(): void {
    if (this.intentos <= 0 || this.acertado) {
      return;
    }

    const aceptadas = this.modo === 'Euskara'
      ? this.palabraSeleccionada.es
      : [this.palabraSeleccionada.eu, ...(this.palabraSeleccionada.eu_alt ?? [])];

      

    this.acertado = esCorrecta(aceptadas, this.palabraIntroducida);

    if (this.acertado) {
      this.textoAcierto = '<strong>Oso ondo!</strong><br>';
      this.solucion = this.respuestaTotal;
      this.classTextoAcierto = 'text-center text-success fw-bold fs-2';
      this.palabrasAEstudiar.splice(this.palabrasAEstudiar.indexOf(this.palabraSeleccionada), 1);
      this.pendientes.splice(this.pendientes.indexOf(normalizar(this.palabraSeleccionada.eu) ), 1);
      this.palabraIntroducida = '';

      if (this.modoExamen) {
        this.listaAciertosYFallos.push({ palabra: this.palabraSeleccionada, acertado: true });
      }
      else{
        guardarProgreso({
          version: 1,
          tipo: 'hiztegia',
          guardadoEn: Date.now(),
          opciones: this.opciones,
          pendientes: this.pendientes,
          total: this.total,
        });
      }

      if (this.palabrasAEstudiar.length === 0) {
        this.textoFin = this.modoExamen
          ? `Azterketa bukatuta!<br>Asmatutakoak: ${this.nPalabras - this.falladas} / ${this.nPalabras}`
          : 'Zorionak!<br> Has adivinado todas las palabras.';
        if(!this.modoExamen){
          borrarProgreso('hiztegia');}
      
        }
      return;
    }

    this.intentos--;

    if (this.intentos > 0) {
      this.textoAcierto = `Intentalo de nuevo<br>Intentos restantes: ${this.intentos}`;
      this.classTextoAcierto = 'text-center text-info';
    } else {
      this.textoAcierto = '';
      if (this.modoExamen) {
        this.falladas++;
        this.listaAciertosYFallos.push({ palabra: this.palabraSeleccionada, acertado: false });
        this.palabrasAEstudiar.splice(this.palabrasAEstudiar.indexOf(this.palabraSeleccionada), 1);

        if (this.palabrasAEstudiar.length === 0) {
          this.textoFin = `Azterketa bukatuta!<br>Asmatutakoak: ${this.nPalabras - this.falladas} / ${this.nPalabras}`;
        }
      }
    }

     if (this.palabrasAEstudiar.length === 0 && this.modoExamen) {
      if(this.falladas === this.nPalabras/2){
         this.classTextoFin = 'text-center text-warning fw-bold fs-2';
      }
      else if(this.falladas > this.nPalabras/2){
        this.classTextoFin = 'text-center text-danger fw-bold fs-2';
      }

     }



  }

  public enfocarInput(): void {
    setTimeout(() => {
      this.primerInput?.nativeElement.focus();
    }, 0);
  }

  @HostListener('document:keydown.enter', ['$event'])
  onEnterKey(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'BUTTON')) {
      return;
    }

    if ((this.acertado || this.intentos === 0) && this.palabrasAEstudiar.length > 0) {
      event.preventDefault();
      this.sacarPalabra();
    }
  }

}
