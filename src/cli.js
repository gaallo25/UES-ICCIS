const readline = require("readline/promises");
const { stdin, stdout } = require("process");

const Profesor = require("./models/Profesor");
const Estudiante = require("./models/Estudiante");
const ProyectoBuilder = require("./builders/ProyectoBuilder");
const IccisProjectAdapter = require("./adapters/IccisProjectAdapter");
const NotificadorProfesor = require("./observers/NotificadorProfesor");
const NotificadorICCIS = require("./observers/NotificadorICCIS");
const resumenProyecto = require("./reportes/resumenProyecto");

const rl = readline.createInterface({ input: stdin, output: stdout });

// Estado en memoria de esta sesión.
const profesores = [];
const estudiantes = [];
const proyectos = [];

async function preguntar(texto) {
  const respuesta = await rl.question(texto + " ");
  return respuesta.trim();
}

async function preguntarNumero(texto) {
  while (true) {
    const valor = Number(await preguntar(texto));
    if (!Number.isNaN(valor)) return valor;
    console.log("Ingresá un número válido.");
  }
}

function listar(titulo, items, formatear) {
  console.log(`\n${titulo}`);
  if (items.length === 0) {
    console.log("  (no hay nada cargado todavía)");
    return;
  }
  items.forEach((item, i) => console.log(`  ${i + 1}. ${formatear(item)}`));
}

async function elegirDeLista(titulo, items, formatear) {
  listar(titulo, items, formatear);
  if (items.length === 0) return null;
  const indice = await preguntarNumero("Elegí un número (0 para cancelar):");
  if (indice === 0) return null;
  return items[indice - 1] || null;
}

async function crearProfesor() {
  const nombre = await preguntar("Nombre del profesor:");
  const facultad = await preguntar("Facultad:");
  const profesor = new Profesor(profesores.length + 1, nombre, facultad);
  profesores.push(profesor);
  console.log(`Profesor "${nombre}" creado.`);
}

async function crearEstudiante() {
  const nombre = await preguntar("Nombre del estudiante:");
  const pais = await preguntar("País de origen:");
  const estudiante = new Estudiante(estudiantes.length + 1, nombre, pais);
  estudiantes.push(estudiante);
  console.log(`Estudiante "${nombre}" creado.`);
}

async function elegirOCrearProfesor() {
  const existente = await elegirDeLista(
    "Profesores disponibles:",
    profesores,
    (p) => `${p.nombre} (${p.facultad}) — ${p.tieneProyectoAsociado() ? "ya tiene un proyecto" : "sin proyecto"}`
  );
  if (existente) return existente;
  console.log("Vamos a crear uno nuevo.");
  await crearProfesor();
  return profesores[profesores.length - 1];
}

async function elegirOCrearEstudiante() {
  const existente = await elegirDeLista("Estudiantes disponibles:", estudiantes, (e) => `${e.nombre} (${e.pais})`);
  if (existente) return existente;
  console.log("Vamos a crear uno nuevo.");
  await crearEstudiante();
  return estudiantes[estudiantes.length - 1];
}

async function crearProyectoUES() {
  const nombre = await preguntar("Nombre del proyecto:");
  const profesor = await elegirOCrearProfesor();

  try {
    const builder = new ProyectoBuilder().setNombre(nombre).setInstitucionOrigen("UES").asociarProfesor(profesor);

    let seguirAgregando = true;
    while (seguirAgregando) {
      const estudiante = await elegirOCrearEstudiante();
      const nota = await preguntarNumero(`Nota de ${estudiante.nombre} (0 a 100):`);
      builder.agregarParticipante(estudiante, nota);
      seguirAgregando = (await preguntar("¿Agregar otro participante? (s/n)")).toLowerCase() === "s";
    }

    const proyecto = builder.build();
    proyecto.agregarObservador(new NotificadorProfesor());
    proyecto.agregarObservador(new NotificadorICCIS());
    proyectos.push(proyecto);

    console.log("\nProyecto creado:");
    console.log(resumenProyecto(proyecto));
  } catch (error) {
    console.log("\nNo se pudo crear el proyecto:", error.message);
  }
}

async function adaptarProyectoIccis() {
  const titulo = await preguntar("Título del proyecto (tal como lo entrega el ICCIS):");
  const profesorLider = await preguntar("Nombre del profesor líder:");
  const participantes = [];

  let seguirAgregando = true;
  while (seguirAgregando) {
    const nombreEstudiante = await preguntar("Nombre del estudiante:");
    const pais = await preguntar("País del estudiante:");
    const nota = await preguntarNumero("Nota final (escala 0 a 10, como la maneja el ICCIS):");
    participantes.push({ nombre_estudiante: nombreEstudiante, pais_origen: pais, nota_final: nota });
    seguirAgregando = (await preguntar("¿Agregar otro participante? (s/n)")).toLowerCase() === "s";
  }

  const crudo = {
    proyecto_id: `ICCIS-${Date.now()}`,
    titulo_proyecto: titulo,
    institucion_responsable: "ICCIS",
    profesor_lider: profesorLider,
    participantes,
  };

  try {
    // Si ya existe un profesor con ese nombre en esta sesión, lo reutilizamos
    // para que la regla "un profesor, un proyecto" del Builder se respete.
    const profesorExistente = profesores.find((p) => p.nombre.toLowerCase() === profesorLider.toLowerCase());
    const proyecto = new IccisProjectAdapter(crudo).aProyecto(profesorExistente);
    if (!profesorExistente) profesores.push(proyecto.profesorAsociado);

    proyecto.agregarObservador(new NotificadorICCIS());
    proyectos.push(proyecto);

    console.log("\nProyecto adaptado desde el ICCIS:");
    console.log(resumenProyecto(proyecto));
  } catch (error) {
    console.log("\nNo se pudo adaptar el proyecto:", error.message);
  }
}

async function agregarEvaluacion() {
  const proyecto = await elegirDeLista("Proyectos disponibles:", proyectos, (p) => `${p.nombre} (${p.estado})`);
  if (!proyecto) return;

  const estudiante = await elegirOCrearEstudiante();
  const nota = await preguntarNumero(`Nota de ${estudiante.nombre} (0 a 100):`);

  console.log(`\nEstado antes: ${proyecto.estado}`);
  proyecto.agregarEvaluacion(estudiante, nota);
  console.log(`Estado después: ${proyecto.estado}`);
  console.log("(si no viste ningún aviso de [Aviso...] o [Registro ICCIS...] arriba, es porque el estado no cambió)");
}

async function verProyectos() {
  if (proyectos.length === 0) {
    console.log("\nTodavía no hay proyectos cargados.");
    return;
  }
  console.log("");
  proyectos.forEach((proyecto) => {
    console.log(resumenProyecto(proyecto));
    console.log("-");
  });
}

async function menu() {
  console.log("\n=== Gestor de Proyectos Académicos UES / ICCIS ===");
  console.log("1. Crear profesor");
  console.log("2. Crear estudiante");
  console.log("3. Crear proyecto de la UES (patrón Builder)");
  console.log("4. Adaptar un proyecto del ICCIS (patrón Adapter)");
  console.log("5. Agregar una evaluación a un proyecto existente (patrón Observer)");
  console.log("6. Ver todos los proyectos");
  console.log("0. Salir");

  const opcion = await preguntar("\nElegí una opción:");

  switch (opcion) {
    case "1":
      await crearProfesor();
      break;
    case "2":
      await crearEstudiante();
      break;
    case "3":
      await crearProyectoUES();
      break;
    case "4":
      await adaptarProyectoIccis();
      break;
    case "5":
      await agregarEvaluacion();
      break;
    case "6":
      await verProyectos();
      break;
    case "0":
      rl.close();
      return;
    default:
      console.log("Opción inválida.");
  }

  await menu();
}

console.log("Bienvenido. Esta es la versión interactiva de la aplicación.");
menu().then(() => {
  console.log("\n¡Hasta luego!");
});
