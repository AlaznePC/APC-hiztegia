import { Injectable } from '@angular/core';
import { Hitz } from './hiztegia';
import { normalizar } from './utilidades';

@Injectable({ providedIn: 'root' })
export class PalabrasUsadasService {
    private readonly palabrasUsadas: Set<string> = new Set<string>();

    registrar(palabras: Hitz[]): void {
        for (const palabra of palabras) {
            this.palabrasUsadas.add(normalizar(palabra.eu));
        }
    }

    filtrarDisponibles(todas: Hitz[]) : Hitz[]{
        return todas.filter(palabra => !this.palabrasUsadas.has(normalizar(palabra.eu)));
    }

    reiniciar(){
        this.palabrasUsadas.clear();
    }


}
