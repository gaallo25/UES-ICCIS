class Profesor {
  constructor(id, nombre, facultad) {
    this.id = id;
    this.nombre = nombre;
    this.facultad = facultad;
    this.cursos = [];
    this.proyectoAsociado = null;
  }

  asignarCurso(curso) {
    this.cursos.push(curso);
  }

  tieneProyectoAsociado() {
    return this.proyectoAsociado !== null;
  }
}

module.exports = Profesor;
