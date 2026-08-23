const Proyecto = require("../models/Proyecto");
const Evaluacion = require("../models/Evaluacion");

let contadorId = 1;

class ProyectoBuilder {
  constructor() {
    this._nombre = null;
    this._institucionOrigen = "ICCIS";
    this._profesorAsociado = null;
    this._evaluacionesIniciales = [];
  }

  setNombre(nombre) {
    this._nombre = nombre;
    return this;
  }

  setInstitucionOrigen(institucion) {
    this._institucionOrigen = institucion;
    return this;
  }

  asociarProfesor(profesor) {
    if (profesor.tieneProyectoAsociado()) {
      throw new Error(
        `El profesor ${profesor.nombre} ya tiene un proyecto asociado (regla: un profesor solo puede liderar un proyecto del ICCIS).`
      );
    }
    this._profesorAsociado = profesor;
    return this;
  }

  agregarParticipante(estudiante, nota) {
    this._evaluacionesIniciales.push(new Evaluacion(estudiante, nota));
    return this;
  }

  build() {
    if (!this._nombre) {
      throw new Error("El proyecto necesita un nombre.");
    }
    if (!this._profesorAsociado) {
      throw new Error("El proyecto necesita un profesor asociado.");
    }
    if (this._evaluacionesIniciales.length === 0) {
      throw new Error("Cada estudiante debe participar en al menos un proyecto: agregá al menos un participante.");
    }

    const proyecto = new Proyecto({
      id: contadorId++,
      nombre: this._nombre,
      institucionOrigen: this._institucionOrigen,
      profesorAsociado: this._profesorAsociado,
      evaluaciones: this._evaluacionesIniciales,
    });

    this._profesorAsociado.proyectoAsociado = proyecto;
    return proyecto;
  }
}

module.exports = ProyectoBuilder;
