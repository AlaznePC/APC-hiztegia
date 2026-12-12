import { Injectable, signal } from '@angular/core';
import { FiltrosHiztegia } from './hiztegia';
import { filtrosPorDefecto} from './utilidades';

@Injectable({ providedIn: 'root' })
export class FiltrosService {
    
    filtros = signal<FiltrosHiztegia>(this.cargarFiltros());

    


    guardarFiltros(f: FiltrosHiztegia): void {
        this.filtros.set(f)
        try {

            const filtrosAGuardar = JSON.stringify(f);
            localStorage.setItem('filtrosHiztegia', filtrosAGuardar);
        } catch (e) {
            console.error('Error al guardar los filtros', e);
        }
    }

    private cargarFiltros(): FiltrosHiztegia{
        try {
            const f = localStorage.getItem('filtrosHiztegia');
            if(f == null){
                return filtrosPorDefecto;
            }
            const filtrosH : FiltrosHiztegia = {...filtrosPorDefecto, ...JSON.parse(f)};
            return filtrosH;
        } catch (e) {
            console.error('Error al cargar los Filtros', e);
            return filtrosPorDefecto
        }
    }


}
