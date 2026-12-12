import { AfterViewInit, Component, ElementRef, EventEmitter, OnInit, Output, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ServiceHiztegia } from '../hiztegiService';
import { FiltrosHiztegia, Hitz } from '../hiztegia';
import { agruparPorEu, etiquetaIkasturtea, formatearFecha, ikasturteaDesdeEtiqueta, normalizar, shuffle } from '../utilidades';
import { borrarProgreso, leerProgreso, OpcionesHiztegia, ProgresoPractica } from '../progresoPractica';
import { AvisoContinuar } from '../aviso-continuar/aviso-continuar';
import { PalabrasUsadasService } from '../palabrasUsadasService';
import { FiltrosService } from '../filtrosService';

@Component({
  imports: [FormsModule, AvisoContinuar],
  selector: 'app-hiztegia-praktikatu-filtros',
  templateUrl: './hiztegia-praktikatu-filtros.html',
})
export class HiztegiaPraktikatuFiltros implements AfterViewInit, OnInit {

  modo = 'Euskara';
  nivelSeleccionado = 'Todos';          // A1, A2... (antes "curso")
  ikasturteaSeleccionada = 'Todos';     // 2026-27...
  fechaSeleccionada = 'Todos';
  palabrasFiltradas: Hitz[] = [];
  nPalabras = 0;
  modoExamen = false;
  nPalabrasExamen = 5;
  mostrarInfoExamen = false;
  avisoListaVacia = signal<string | null>(null);
  opciones: OpcionesHiztegia = {
    modo: this.modo,
    nivel: this.nivelSeleccionado, 
    ikasturtea: this.ikasturteaSeleccionada,
    fecha: this.fechaSeleccionada
  };
  progreso = signal<ProgresoPractica<OpcionesHiztegia> | null>(null);
  sinPalabrasSuficientes :boolean = false;
  palabrasQueQuedan : number = 0;

  readonly formatearFecha = formatearFecha;
  @Output() empezar = new EventEmitter<{ palabras: Hitz[]; opciones: OpcionesHiztegia; total: number; modoExamen: boolean }>();

  @ViewChild('panelFiltros') panelFiltros!: ElementRef<HTMLElement>;

  constructor(public readonly serviceHiztegia: ServiceHiztegia, 
    public readonly palabrasUsadas: PalabrasUsadasService,
  public readonly filtrosService : FiltrosService) {

  }

  ngAfterViewInit(): void {
    this.panelFiltros.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  ngOnInit(): void {
    this.progreso.set(leerProgreso('hiztegia'));
    this.nivelSeleccionado = this.filtrosService.filtros().maila;
    this.ikasturteaSeleccionada = etiquetaIkasturtea(this.filtrosService.filtros().ikasturtea);
    this.fechaSeleccionada = this.filtrosService.filtros().data;
    this.filtrar();
  }

  private palabrasDeNivelYCurso(): Hitz[] {
    return this.serviceHiztegia.hiztegia().filter(p =>
      (this.nivelSeleccionado === 'Todos' || p.maila === this.nivelSeleccionado) &&
      (this.ikasturteaSeleccionada === 'Todos' ||
        etiquetaIkasturtea(p.ikasturtea) === this.ikasturteaSeleccionada)
    );
  }

  get fechasDisponibles(): string[] {
    const fechas = new Set(this.palabrasDeNivelYCurso().map(p => p.data));
    // Se copia antes de ordenar: así no se toca el array original del servicio
    return ['Todos', ...[...fechas].sort().reverse()];
  }

  public cambiarNivel(nivel: string): void {
    this.nivelSeleccionado = nivel;
    this.revisarFecha();
    this.filtrar();
  }

  public cambiarIkasturtea(ikasturtea: string): void {
    this.ikasturteaSeleccionada = ikasturtea;
    this.revisarFecha();
    this.filtrar();
  }

  public cambiarFecha(fecha: string): void {
    this.fechaSeleccionada = fecha;
    this.filtrar();
  }

  private revisarFecha(): void {
    if (!this.fechasDisponibles.includes(this.fechaSeleccionada)) {
      this.fechaSeleccionada = 'Todos';
    }
  }

  public filtrar(): void {
     this.sinPalabrasSuficientes = false;
    this.palabrasFiltradas = this.palabrasDeNivelYCurso().filter(p =>
      this.fechaSeleccionada === 'Todos' || p.data === this.fechaSeleccionada
    );
    // Si se mezclan niveles, la misma palabra cuenta una sola vez (con todos sus significados)
    this.nPalabras = agruparPorEu(this.palabrasFiltradas).length;
  }

  get palabrasRealesExamen(): number {
    return Math.min(this.nPalabras, Math.max(1, this.nPalabrasExamen || 5));
  }

  public iniciarPractica(): void {
    this.sinPalabrasSuficientes = false;
    let listaPalabras: Hitz[] = agruparPorEu(this.palabrasFiltradas);

    if (this.modoExamen) {
      listaPalabras = this.palabrasUsadas.filtrarDisponibles(listaPalabras);
      if(listaPalabras.length < this.palabrasRealesExamen){
        this.palabrasQueQuedan = listaPalabras.length;
        this.sinPalabrasSuficientes = true;        
        return;
      }
      listaPalabras = shuffle(listaPalabras).slice(0, this.palabrasRealesExamen);
      this.palabrasUsadas.registrar(listaPalabras);
    }
    const total = listaPalabras.length;

    this.opciones = {
      modo: this.modo,
      nivel: this.nivelSeleccionado,
      ikasturtea: this.ikasturteaSeleccionada,
      fecha: this.fechaSeleccionada
    };

    const filtros :FiltrosHiztegia = {
      maila: this.nivelSeleccionado,
      ikasturtea: ikasturteaDesdeEtiqueta(this.ikasturteaSeleccionada),
      data: this.fechaSeleccionada
    }

    this.filtrosService.guardarFiltros(filtros);

    console.log(listaPalabras);
    this.empezar.emit({ palabras: listaPalabras, opciones: this.opciones, total: total, modoExamen: this.modoExamen });
  }
  descartar() {
   borrarProgreso('hiztegia');
   this.progreso.set(null);
  }
  continuar(progreso: ProgresoPractica<OpcionesHiztegia>) {
    this.modo =  progreso.opciones.modo;
    if(this.serviceHiztegia.niveles().includes(progreso.opciones.nivel)) {
      this.nivelSeleccionado = progreso.opciones.nivel;
    }else{
      this.nivelSeleccionado = 'Todos';
    }
    if(this.serviceHiztegia.ikasturteak().includes(progreso.opciones.ikasturtea)) {
      this.ikasturteaSeleccionada = progreso.opciones.ikasturtea;
    }else{
      this.ikasturteaSeleccionada = 'Todos';
    }
    this.fechaSeleccionada = progreso.opciones.fecha;
    this.revisarFecha();

    this.filtrar();

    const pendientes = new Set(progreso.pendientes);
    const palabrasPendientes = agruparPorEu(this.palabrasFiltradas)
      .filter(palabra => pendientes.has(normalizar(palabra.eu)));



    this.opciones = {
      modo: this.modo,
      nivel: this.nivelSeleccionado,
      ikasturtea: this.ikasturteaSeleccionada,
      fecha: this.fechaSeleccionada
    };

    if(palabrasPendientes.length === 0) {
      this.progreso.set(null);
      borrarProgreso('hiztegia');
      this.avisoListaVacia.set('No quedan palabras pendientes para continuar.');
      return;
    }
    this.avisoListaVacia.set(null);
    this.empezar.emit({ palabras: palabrasPendientes, opciones: this.opciones, total: progreso.total, modoExamen: false });
  }
}


