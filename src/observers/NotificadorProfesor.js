// Observador concreto: le avisa al profesor a cargo cuando su proyecto
// cambia de estado (por ejemplo, cuando se cierra por evaluaciones bajas).
class NotificadorProfesor {
  actualizar(proyecto) {
    console.log(
      `[Aviso para ${proyecto.profesorAsociado.nombre}] El proyecto "${proyecto.nombre}" pasó a estado: ${proyecto.estado}.`
    );
  }
}

module.exports = NotificadorProfesor;
