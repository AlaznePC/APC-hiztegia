import type { FiltrosHiztegia, Hitz } from './hiztegia';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** '2026-10-06' -> '06-oct' (mismo aspecto que antes) */
export function formatearFecha(iso: string): string {
  const [, mes, dia] = iso.split('-');
  const nombre = MESES[Number(mes) - 1];
  return nombre && dia ? `${dia}-${nombre}` : iso;
}

/** 2026 -> '2026-27' */
export function etiquetaIkasturtea(ikasturtea: number): string {
  return `${ikasturtea}-${String(ikasturtea + 1).slice(-2)}`;
}

/** '2026-27' -> 2026 */
export function ikasturteaDesdeEtiqueta(ikasturtea: string): number {
  return Number(ikasturtea.split('-')[0]);
}


/** Curso en el que estamos: de septiembre a diciembre empieza este año; el resto del año, el anterior. */
export function ikasturteaPorDefecto(hoy = new Date()): number {
  return hoy.getMonth() >= 8 ? hoy.getFullYear() : hoy.getFullYear() - 1;
}

/** Minúsculas, sin tildes (conserva la ñ), sin signos de puntuación y sin espacios de más. */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .trim()
    .replace(/ñ/g, '__n__')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/__n__/g, 'ñ')
    .replace(/[¿?¡!.,;:()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** "trabajador/a" -> ["trabajador", "trabajadora"];  "compañero/a de trabajo" -> las dos frases completas */
function variantesDeGenero(texto: string): string[] {
  const m = texto.match(/(\S+?)\/a(?=\s|$)/);
  if (!m) return [];
  const base = m[1];
  const femenino = base.endsWith('o') ? base.slice(0, -1) + 'a' : base + 'a';
  return [texto.replace(m[0], base), texto.replace(m[0], femenino)];
}

function variantesEnEuskera(hitz: string): string[]{
  const palabraTrim = hitz.trim();
  const tieneNor1 = palabraTrim.endsWith("(a)");
  const tieneNor2 = palabraTrim.endsWith("(ra)");
  if(tieneNor1 || tieneNor2){
    const base = palabraTrim.split("(")[0];
    const num = tieneNor1 ? 2 : 3;
    const final = palabraTrim.slice(-num,-1);
    return [base, base+final];
  }
  else{
    return [palabraTrim];
  }
}

/** Todas las respuestas que se darán por buenas para una lista de significados. */
export function formasValidas(textos: string[]): Set<string> {
  const set = new Set<string>();
  for (const t of textos) {
    set.add(normalizar(t)); // Se aceptan varias palabras separadas con /, se eliminan los parentesis
    for (const v of variantesDeGenero(t)) set.add(normalizar(v));
    for (const parte of t.split('/')) {            // "actor/actriz", "hilabete / hil"
      for (const e of variantesEnEuskera(parte)){ // katu(a) -> katu / katua
          const n = normalizar(e);
          if (n.length >= 2) set.add(n); // Palabras de menos de dos letras no se aceptan
      }
    }
  }
  return set;
}

export function esCorrecta(aceptadas: string[], respuesta: string): boolean {
  return formasValidas(aceptadas).has(normalizar(respuesta));
}

/** Une las palabras con el mismo euskera (p. ej. de niveles distintos) sumando sus significados. */
export function agruparPorEu(palabras: Hitz[]): Hitz[] {
  const mapa = new Map<string, Hitz>();
  for (const p of palabras) {
    const clave = normalizar(p.eu);
    const previa = mapa.get(clave);
    mapa.set(clave, previa
      ? {
          ...previa,
          es: [...new Set([...previa.es, ...p.es])],
          eu_alt: [...new Set([...(previa.eu_alt ?? []), ...(p.eu_alt ?? [])])],
        }
      : p);
  }
  return [...mapa.values()];
}

export function shuffle<T>(items: readonly T[]): T[] {
  const copia = [...items];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export const PALABRAS_RECIENTES = 10;

export function elegirSinRepetir<T>(pendientes: T[], recientes: T[], max = PALABRAS_RECIENTES): T {
  const lista = shuffle(pendientes);
  const ventana = Math.min(Math.max(0, max), Math.max(0, pendientes.length - 1));
  const noElegir = ventana > 0 ? recientes.slice(-ventana) : [];
  for(const palabra of lista) {
    if(!noElegir.includes(palabra)) {
      return palabra;
    }
  }
  return lista[0];
}

export function recordarReciente<T>(recientes: T[], elemento: T, max = PALABRAS_RECIENTES): T[] {
  recientes.push(elemento);
  while(recientes.length > max) {
    recientes.shift();
  }
  return recientes;
}

  export const filtrosPorDefecto : FiltrosHiztegia = {
          maila: "Todos",           
          ikasturtea: ikasturteaPorDefecto(),      
          data: "Todos"  
      }