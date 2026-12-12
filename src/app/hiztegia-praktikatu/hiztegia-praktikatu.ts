import { Component, effect, signal } from '@angular/core';
import { ServiceHiztegia } from '../hiztegiService';
import { Hitz } from '../hiztegia';
import { HiztegiaPraktikatuFiltros } from './hiztegia-praktikatu-filtros';
import { HiztegiaPraktikatuPractica } from './hiztegia-praktikatu-practica';
import { OpcionesHiztegia } from '../progresoPractica';
import { PalabrasUsadasService } from '../palabrasUsadasService';

@Component({
  imports: [HiztegiaPraktikatuFiltros, HiztegiaPraktikatuPractica],
  selector: 'app-hiztegia-praktikatu',
  styleUrl: './hiztegia-praktikatu.css',
  templateUrl: './hiztegia-praktikatu.html',
})
export class HiztegiaPraktikatu {
  pantalla = signal<'cargando' | 'filtros' | 'practicando'>('cargando');
  sesionPractica: { palabras: Hitz[]; opciones : OpcionesHiztegia ; total: number; modoExamen: boolean } = {
  palabras: [],
  opciones: {
    modo: 'Euskara',
    nivel: 'Todos',
    ikasturtea: 'Todos',
    fecha: 'Todos'
  },
  total: 0,
  modoExamen: false,
};

  public constructor(public readonly serviceHiztegia: ServiceHiztegia, public readonly palabrasUsadas: PalabrasUsadasService) {
    effect(() => {
      const palabras = this.serviceHiztegia.hiztegia();
      if (palabras.length > 0) {
        this.pantalla.set('filtros');
      }
    });
  }

  public empezarPractica(sesion: { palabras: Hitz[]; opciones: OpcionesHiztegia; total: number;  modoExamen: boolean }): void {
    this.sesionPractica = sesion;
    this.pantalla.set('practicando');
  }

  public reset(): void {
    this.pantalla.set('filtros');
  }
}
