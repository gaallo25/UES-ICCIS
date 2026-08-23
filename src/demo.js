const Profesor = require("./models/Profesor");
const Estudiante = require("./models/Estudiante");
const Curso = require("./models/Curso");
const ProyectoBuilder = require("./builders/ProyectoBuilder");
const IccisProjectAdapter = require("./adapters/IccisProjectAdapter");
const NotificadorProfesor = require("./observers/NotificadorProfesor");
const NotificadorICCIS = require("./observers/NotificadorICCIS");
const resumenProyecto = require("./reportes/resumenProyecto");

function separador(titulo) {
  console.log("\n=== " + titulo + " ===");
}

// --- 1) Docentes, estudiantes y cursos ---------------------------------
const profesorGarcia = new Profesor(1, "Ana García", "Facultad de Ciencias de la Salud");
const profesorRojas = new Profesor(2, "Luis Rojas", "Facultad de Ingeniería");

const camila = new Estudiante(1, "Camila Torres", "Colombia");
const pedro = new Estudiante(2, "Pedro Nascimento", "Brasil");
const rosa = new Estudiante(3, "Rosa Quispe", "Perú");

new Curso(1, "Bioinformática Aplicada", profesorGarcia).inscribirEstudiante(camila);
new Curso(2, "Redes de Sensores Ambientales", profesorRojas).inscribirEstudiante(pedro);

// --- 2) Proyecto armado directo con el Builder (patrón Builder) --------
separador("Proyecto armado con ProyectoBuilder");

const proyectoUES = new ProyectoBuilder()
  .setNombre("Plataforma de tutorías virtuales UES")
  .setInstitucionOrigen("UES")
  .asociarProfesor(profesorGarcia)
  .agregarParticipante(camila, 85)
  .agregarParticipante(pedro, 90)
  .build();

// Los observadores se suscriben una vez armado el proyecto: el Proyecto
// (sujeto del patrón Observer) no necesita conocerlos de antemano.
proyectoUES.agregarObservador(new NotificadorProfesor());
proyectoUES.agregarObservador(new NotificadorICCIS());

console.log(resumenProyecto(proyectoUES));

// --- 3) Proyecto que llega del ICCIS en su propio formato ---------------
// (patrón Adapter, que por dentro delega en el mismo ProyectoBuilder)
separador("Proyecto adaptado desde el ICCIS");

const proyectoIccisCrudo = {
  proyecto_id: "ICCIS-030",
  titulo_proyecto: "Monitoreo de fauna amazónica",
  institucion_responsable: "ICCIS",
  profesor_lider: "Luis Rojas",
  participantes: [{ nombre_estudiante: "Rosa Quispe", pais_origen: "Perú", nota_final: 9.0 }],
};

const proyectoAdaptado = new IccisProjectAdapter(proyectoIccisCrudo).aProyecto(profesorRojas);
proyectoAdaptado.agregarObservador(new NotificadorICCIS());

console.log(resumenProyecto(proyectoAdaptado));

// --- 4) Evolución de las evaluaciones a lo largo del tiempo -------------
separador("Evaluaciones nuevas y notificaciones");

// Esta nota baja no alcanza a cerrar el proyecto (1 de 3 evaluaciones
// bajas no llega al 50%), así que el estado no cambia y no se notifica.
proyectoUES.agregarEvaluacion(camila, 60);
console.log("Después de una nota baja:", resumenProyecto(proyectoUES));

// Esta segunda nota baja sí cruza el 50% de evaluaciones bajas: el estado
// pasa de "abierto" a "cerrado" y ahí recién se dispara la notificación a
// los dos observadores suscritos.
proyectoUES.agregarEvaluacion(pedro, 55);

// Mismo caso para el proyecto adaptado desde el ICCIS: la regla de negocio
// y la notificación funcionan igual, sin importar cómo se creó el objeto.
proyectoAdaptado.agregarEvaluacion(new Estudiante(4, "Marco Silva", "Brasil"), 40);

// --- 5) Resumen final -----------------------------------------------------
separador("Resumen final");
[proyectoUES, proyectoAdaptado].forEach((proyecto) => {
  console.log(resumenProyecto(proyecto));
  console.log("-");
});

try {
  new ProyectoBuilder()
    .setNombre("Segundo proyecto para el mismo profesor")
    .asociarProfesor(profesorGarcia)
    .agregarParticipante(camila, 80)
    .build();
} catch (error) {
  console.log("\nValidación del Builder (un profesor, un proyecto):", error.message);
}
