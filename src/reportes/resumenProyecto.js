// Representa al resto del sistema: solo conoce la interfaz del Proyecto
// (nombre, institucionOrigen, profesorAsociado, evaluaciones, estado). No
// le importa si el proyecto se armó directo con el Builder o si llegó
// adaptado desde el ICCIS, ni cuántos observadores tiene suscritos.
function resumenProyecto(proyecto) {
  const promedio =
    proyecto.evaluaciones.reduce((suma, ev) => suma + ev.nota, 0) /
    (proyecto.evaluaciones.length || 1);

  return (
    `Proyecto: ${proyecto.nombre} (${proyecto.institucionOrigen})\n` +
    `Profesor a cargo: ${proyecto.profesorAsociado.nombre}\n` +
    `Participantes: ${proyecto.evaluaciones.length} | Promedio: ${promedio.toFixed(1)} | Estado: ${proyecto.estado}`
  );
}

module.exports = resumenProyecto;
