# APC Hiztegia

Aplicación web personal para consultar y practicar vocabulario, verbos y declinaciones en euskera, con ejercicios, tablas de consulta y un panel de administración para gestionar el vocabulario.

**Demo:** [apc-hiztegia.netlify.app](https://apc-hiztegia.netlify.app)

## Por qué existe

Empecé este proyecto por mi cuenta para practicar euskera. Las herramientas que permitían crear tu propio vocabulario y practicarlo acababan siendo de pago o llenas de anuncios, y quería algo personalizado: mis palabras, organizadas por curso y nivel, y ejercicios adaptados a lo que estoy estudiando.

## Capturas

<!-- Sustituye estas rutas por tus capturas reales (guárdalas en la carpeta docs/) -->

![Práctica de vocabulario](docs/hiztegia-praktikatu.png)
![Tablas de declinación](docs/deklinabide-taulak.png)

## Funcionalidades

<<<<<<< HEAD
- **Hiztegia Praktikatu:** ejercicios en euskera o castellano, filtrados por nivel, curso y fecha. Acepta los distintos significados y variantes de una palabra. Incluye un **modo examen**: eliges cuántas palabras (se seleccionan al azar entre las filtradas), tienes tres intentos por palabra sin repetir las falladas, y al final ves tu nota y la lista de aciertos y fallos.
- **Hiztegia:** consulta del vocabulario con filtros y búsqueda por euskera, variantes, castellano, nivel o fecha.
- **Aditzak Praktikatu:** práctica de verbos trinkoak y auxiliares, con selección de verbos y tiempos (presente y pasado) y opción de excluir las formas de hi/hik.
- **Aditza Taulak:** tablas de conjugación, con opción de cambiar el orden ni/zu y ocultar las formas de hi/hik.
- **Deklinabide Praktikatu:** práctica de declinación de nombres en casos gramaticales, relacionales y de lugar.
- **Deklinabide Taulak:** tablas de declinación por caso y número para nombres comunes y propios, pronombres personales y demostrativos.
- **Administración:** acceso mediante ruta privada para cuentas autorizadas, con gestión completa del vocabulario (añadir, editar, borrar y filtrar). El acceso de escritura está protegido por las políticas RLS de Supabase.
- **Info:** guía de uso y formulario para reportar errores en el pie de la aplicación.
=======
- **Hiztegia Praktikatu:** ejercicios en euskera o castellano, filtrados por nivel, curso y fecha. Acepta los distintos significados y variantes de una palabra; al mezclar cursos agrupa las entradas con la misma palabra en euskera.
- **Hiztegia:** consulta del vocabulario con filtros por nivel, curso y fecha, y búsqueda por euskera, variantes, castellano, nivel o fecha. Muestra significados, notas y variantes cuando están disponibles.
- **Aditzak Praktikatu:** práctica de verbos trinkoak y auxiliares. Permite seleccionar verbos y tiempos (presente y pasado), seleccionar todos los trinkoak y excluir las formas de **hi/hik**.
- **Aditza Taulak:** consulta de tablas de conjugación. Permite cambiar el orden de **ni/zu** y ocultar las formas **hi/hik**.
- **Deklinabide Praktikatu:** práctica de declinación de nombres en los casos gramaticales, relacionales y de lugar.
- **Deklinabide Taulak:** consulta de tablas de declinación por caso y número, con formas para nombres comunes y propios, pronombres personales y demostrativos.
- **Administración:** en `/menuAdmin`, las cuentas autorizadas pueden iniciar sesión y gestionar el vocabulario (añadir, editar, borrar y filtrar palabras). Al añadir una palabra se selecciona el día y mes de la clase; al editarla se conserva su fecha. El acceso de escritura está protegido también por las políticas RLS de Supabase.
- **Info:** guía de uso y formulario para reportar errores disponible en el pie de la aplicación.
>>>>>>> main

## Tecnologías

- Angular y TypeScript
- Supabase (base de datos y autenticación)
- Bootstrap
- Vitest
- Netlify (despliegue)

## Requisitos

- Node.js 24 (desarrollado con la v24.21.0) y npm
- Conexión a Internet, porque los datos se cargan desde Supabase

## Instalación y desarrollo

Clona el repositorio e instala las dependencias:

```bash
git clone https://github.com/AlaznePC/APC-hiztegia.git
cd APC-hiztegia
npm install
```

Inicia el servidor de desarrollo:

```bash
npm start
```

Abre `http://localhost:4200/` en el navegador. El servidor recarga la aplicación cuando detecta cambios en el código.

## Configuración de Supabase

La conexión con Supabase está en `src/app/supabase.ts`, que exporta la URL del proyecto y la clave pública (*publishable key*). Esa clave está pensada para usarse en el navegador: lo que protege los datos son las políticas RLS de la base de datos, no el secreto de la clave.

Con la configuración incluida, la aplicación se conecta a mi proyecto de Supabase, así que puedes ejecutarla en local sin configurar nada.

Si quieres montar tu propia copia con tus datos:

1. Crea un proyecto en [Supabase](https://supabase.com).
2. Crea en él las tablas descritas en [Estructura de la base de datos](#estructura-de-la-base-de-datos), con sus políticas RLS (lectura pública y escritura solo para cuentas autorizadas).
3. Sustituye las constantes `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` en `src/app/supabase.ts` por los valores de tu proyecto.

> **Importante:** en el código del cliente usa únicamente la clave pública. La clave `service_role` nunca debe aparecer en el repositorio ni en la aplicación.

## Estructura de la base de datos

Todas las tablas tienen una columna `id` de tipo `uuid` como clave primaria. Los campos marcados con `?` son opcionales.

| Tabla | Contenido | Columnas |
| --- | --- | --- |
| `palabras` | Vocabulario | `eu` (text), `eu_alt` (text[]), `es` (text[]), `notaes?` (text), `maila` (text), `ikasturtea` (int), `data` (date), `notaeu?` (text) |
| `aditzak` | Conjugaciones de verbos | `mota`, `aditza`, `denbora`, `nor?`, `nork?`, `objektu?`, `konjugaioa`, `modua?` (todas text) |
| `aditz_gehigarriak` | Grupos de verbos adicionales | `grupo` (text), `aditzak` (text[]), `objektu?` (text), `texto` (text) |
| `deklinabide_hitzak` | Palabras para la práctica de declinación | `eu` (text, único), `mota` (text), `bizigabe` (bool), `leku` (bool) |

## Compilación

```bash
npm run build
```

Los archivos generados se guardan en `dist/`.

## Pruebas

```bash
npm test
```

## Próximos pasos

- Guardar el progreso de la práctica en localstorage para poder recuperarla.

## Licencia

Este proyecto se publica bajo la licencia [Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es) (CC BY-NC-SA 4.0).

## Autoría

Proyecto personal creado por Alazne Pardo.