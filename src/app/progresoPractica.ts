import { Aditza } from "./aditzak-praktikatu/aditzak-praktikatu";

export type TipoPractica = 'hiztegia' | 'aditzak' | 'deklinabidea';

export interface ProgresoPractica<O> {
    version: 1;                  // por si cambias el formato más adelante
    tipo: TipoPractica;
    guardadoEn: number;          // Date.now(), para que caduque
    opciones: O;                 // lo que necesite cada práctica para reconstruirse
    pendientes: string[];        // una clave de texto por ejercicio que falta
    total: number;               // los que había al empezar, para enseñar 312 de 490
}

export interface OpcionesHiztegia {
    modo: string;                // 'Euskara' o 'Gaztelaina'
    nivel: string;
    ikasturtea: string;
    fecha: string;
}

export interface OpcionesAditzak {
    usarGauzak: boolean;
    practicarDeclinacion: boolean;
}


const PREFIJO = 'hiztegia.progreso.v1.';        // la clave final lleva el tipo de práctica
const CADUCIDAD_MS = 14 * 24 * 60 * 60 * 1000; // 14 días

function esRegistro(valor: unknown): valor is Record<string, unknown> {
    return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function tieneFormaProgreso(valor: unknown, tipo: TipoPractica): valor is ProgresoPractica<unknown> {
    return esRegistro(valor) &&
        valor['version'] === 1 &&
        valor['tipo'] === tipo &&
        typeof valor['guardadoEn'] === 'number' &&
        Number.isFinite(valor['guardadoEn']) &&
        'opciones' in valor &&
        Array.isArray(valor['pendientes']) &&
        valor['pendientes'].every((pendiente: unknown) => typeof pendiente === 'string') &&
        typeof valor['total'] === 'number' &&
        Number.isFinite(valor['total']);
}

export function guardarProgreso<O>(p: ProgresoPractica<O>): void {
    try {
        const progresoGuardado = JSON.stringify(p);
        localStorage.setItem(PREFIJO + p.tipo, progresoGuardado);
    } catch (e) {
        console.error('Error al guardar el progreso', e);
    }
}

export function leerProgreso<O>(tipo: TipoPractica): ProgresoPractica<O> | null {
    try {
        const progresoGuardado = localStorage.getItem(PREFIJO + tipo);
        if (!progresoGuardado) {
            return null;
        }
        const p: unknown = JSON.parse(progresoGuardado);
        if (!tieneFormaProgreso(p, tipo)) {
            return null;
        }
        if (Date.now() - p.guardadoEn > CADUCIDAD_MS) {
            borrarProgreso(tipo);
            return null;
        }
        return p as ProgresoPractica<O>;
    } catch (e) {
        console.error('Error al leer el progreso', e);
        return null;
    }
}

export function borrarProgreso(tipo: TipoPractica): void {
    try {
        localStorage.removeItem(PREFIJO + tipo);
    } catch (e) {
        console.error('Error al borrar el progreso', e);
    }
}

export function claveAditzak(aditza: Aditza): string {
    // SI ES UN TRINKO: aditza|denbora|pertsona|objektu
    
    if ('pertsona' in aditza) {
      return `${aditza.aditza}|${aditza.denbora}|${aditza.pertsona}|${aditza.objektu ?? ''}`;
      
    } 
    // SI ES UN NOR-NORK: aditza|denbora|modua|nork|nor
    else if ('modua' in aditza) {
      return `${aditza.aditza}|${aditza.denbora}|${aditza.modua}|${aditza.nork ?? ''}|${aditza.nor ?? ''}`;
    }
    return "";
  }