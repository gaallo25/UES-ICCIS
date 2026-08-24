# UES / ICCIS — Gestor de Proyectos Académicos

Proyecto final de la asignatura Patrones de Desarrollo de Software. Es un modelo en Node.js
del sistema de gestión académica de la Universidad Élite Suramericana (UES) en alianza con el
Instituto Colombiano de Ciencias e Investigación para la Salud (ICCIS): cursos, profesores,
estudiantes y proyectos de investigación, con las reglas de negocio del caso (un profesor solo
puede liderar un proyecto, un proyecto se cierra automáticamente si el 50% o más de sus
evaluaciones son menores a 70 puntos).

La aplicación combina tres patrones de diseño de software:

- **Builder** — construye un `Proyecto` paso a paso, validando las reglas de negocio en el
  camino (nombre, profesor asociado, al menos un participante).
- **Adapter** — traduce los proyectos que llegan del ICCIS en su propio formato (otros nombres
  de campo, notas sobre 10) para que encajen con el modelo interno de la UES, delegando en el
  mismo Builder.
- **Observer** — notifica automáticamente al profesor a cargo y a un registro del ICCIS cada
  vez que el estado de un proyecto cambia de verdad (de "abierto" a "cerrado").

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior (no usa ninguna dependencia externa).

## Cómo ejecutar la aplicación

1. Cloná el repositorio o descargá el código:
   ```bash
   git clone <URL-del-repositorio>
   cd ues-iccis-gestor-proyectos
   ```
2. Hay dos formas de correrla:
   - **Modo interactivo** (recomendado para probarla a mano), con un menú por consola:
     ```bash
     node src/cli.js
     ```
     (o `npm run cli`)
   - **Demo automática**, que arma un escenario completo sin pedir nada:
     ```bash
     node src/demo.js
     ```
     (o `npm start`)

No hace falta instalar nada más: el proyecto usa solo JavaScript nativo de Node.js.

## Modo interactivo (`src/cli.js`)

Un menú por consola donde podés crear profesores y estudiantes, armar un proyecto de la UES con
el Builder, adaptar un proyecto del ICCIS con el Adapter, y agregarle evaluaciones a un proyecto
existente para ver en vivo cuándo se disparan las notificaciones del Observer (`[Aviso para...]`
y `[Registro ICCIS...]`), solo cuando el estado del proyecto realmente cambia de "abierto" a
"cerrado".

## Qué hace la demo (`src/demo.js`)

1. Arma un proyecto de la UES directamente con `ProyectoBuilder`.
2. Adapta un proyecto que llega del ICCIS con `IccisProjectAdapter`, usando el mismo Builder por
   dentro.
3. Suscribe observadores (`NotificadorProfesor`, `NotificadorICCIS`) a ambos proyectos.
4. Agrega evaluaciones nuevas y muestra en consola cómo las notificaciones se disparan solo
   cuando el estado del proyecto cambia de verdad, no en cada evaluación.
5. Imprime un resumen final de todos los proyectos y valida que un profesor no pueda liderar más
   de un proyecto del ICCIS a la vez.

## Estructura del proyecto

```
codigo/
├── package.json
└── src/
    ├── models/           # Estudiante, Profesor, Curso, Evaluacion, Proyecto
    ├── builders/         # ProyectoBuilder (patrón Builder)
    ├── adapters/         # IccisProjectAdapter (patrón Adapter)
    ├── observers/        # NotificadorProfesor, NotificadorICCIS (patrón Observer)
    ├── reportes/         # Función auxiliar para imprimir un resumen de un Proyecto
    ├── demo.js           # Punto de entrada: arma el escenario completo automáticamente
    └── cli.js            # Punto de entrada interactivo: menú por consola
```
