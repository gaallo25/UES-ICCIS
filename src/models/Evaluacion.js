class Evaluacion {
  constructor(estudiante, nota) {
    if (nota < 0 || nota > 100) {
      throw new Error("La nota debe estar entre 0 y 100");
    }
    this.estudiante = estudiante;
    this.nota = nota;
  }

  esBaja() {
    return this.nota < 70;
  }
}

module.exports = Evaluacion;
