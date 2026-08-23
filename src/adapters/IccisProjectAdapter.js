const Profesor = require("../models/Profesor");
const Estudiante = require("../models/Estudiante");
const ProyectoBuilder = require("../builders/ProyectoBuilder");

/**
 * El ICCIS entrega la información de sus proyectos en su propio formato
 * (el "adaptee"): nombres de campo distintos y las notas de los
 * participantes en una escala de 0 a 10 en lugar de 0 a 100.
 *
 * Este adaptador traduce los datos "crudos" del ICCIS (nombres de campo,
 * escala de notas) y se los pasa al mismo ProyectoBuilder de la Unidad 1,
 * así que el resultado es un Proyecto real que hereda automáticamente
 * todas las reglas de negocio que el Builder ya validaba, incluida la
 * notificación a observadores cuando su estado cambia.
 */
class IccisProjectAdapter {
  constructor(proyectoIccisCrudo) {
    this.proyectoIccisCrudo = proyectoIccisCrudo;
  }

  aProyecto(profesorExistente) {
    const raw = this.proyectoIccisCrudo;
    const profesor = profesorExistente || new Profesor(null, raw.profesor_lider, "ICCIS");

    const builder = new ProyectoBuilder()
      .setNombre(raw.titulo_proyecto)
      .setInstitucionOrigen(raw.institucion_responsable)
      .asociarProfesor(profesor);

    raw.participantes.forEach((participante) => {
      const estudiante = new Estudiante(null, participante.nombre_estudiante, participante.pais_origen);
      const notaEscalada = participante.nota_final * 10; // el ICCIS califica sobre 10, la UES sobre 100
      builder.agregarParticipante(estudiante, notaEscalada);
    });

    return builder.build();
  }
}

module.exports = IccisProjectAdapter;
