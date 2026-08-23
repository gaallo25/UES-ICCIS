// Otro observador concreto, independiente del anterior: deja un registro
// para el ICCIS cada vez que un proyecto suyo cambia de estado. El sujeto
// (Proyecto) no sabe nada de este observador en particular, solo llama a
// actualizar() sobre cada uno de los que estén suscritos.
class NotificadorICCIS {
  actualizar(proyecto) {
    console.log(
      `[Registro ICCIS] Proyecto "${proyecto.nombre}" (${proyecto.institucionOrigen}) actualizado a estado: ${proyecto.estado}.`
    );
  }
}

module.exports = NotificadorICCIS;
