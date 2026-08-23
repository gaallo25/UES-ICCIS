class Estudiante {
  constructor(id, nombre, pais) {
    this.id = id;
    this.nombre = nombre;
    this.pais = pais;
    this.cursos = [];
  }

  inscribirEnCurso(curso) {
    this.cursos.push(curso);
  }
}

module.exports = Estudiante;
