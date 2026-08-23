class Proyecto {
  constructor({ id, nombre, institucionOrigen, profesorAsociado, evaluaciones }) {
    this.id = id;
    this.nombre = nombre;
    this.institucionOrigen = institucionOrigen;
    this.profesorAsociado = profesorAsociado;
    this.evaluaciones = evaluaciones;
    this.estado = "abierto";
    this.observadores = [];
    this.actualizarEstado();
  }

  agregarObservador(observador) {
    this.observadores.push(observador);
  }

  quitarObservador(observador) {
    this.observadores = this.observadores.filter((o) => o !== observador);
  }

  notificarObservadores() {
    this.observadores.forEach((observador) => observador.actualizar(this));
  }

  agregarEvaluacion(estudiante, nota) {
    const Evaluacion = require("./Evaluacion");
    this.evaluaciones.push(new Evaluacion(estudiante, nota));
    this.actualizarEstado();
  }

  actualizarEstado() {
    if (this.evaluaciones.length === 0) return;
    const estadoAnterior = this.estado;
    const bajas = this.evaluaciones.filter((ev) => ev.esBaja()).length;
    const porcentajeBajas = bajas / this.evaluaciones.length;
    this.estado = porcentajeBajas >= 0.5 ? "cerrado" : "abierto";
    if (this.estado !== estadoAnterior) {
      this.notificarObservadores();
    }
  }
}

module.exports = Proyecto;
