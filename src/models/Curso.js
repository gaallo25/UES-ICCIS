class Curso {
  constructor(id, nombre, profesor) {
    this.id = id;
    this.nombre = nombre;
    this.profesor = profesor;
    this.estudiantes = [];
    profesor.asignarCurso(this);
  }

  inscribirEstudiante(estudiante) {
    this.estudiantes.push(estudiante);
    estudiante.inscribirEnCurso(this);
  }
}

module.exports = Curso;
