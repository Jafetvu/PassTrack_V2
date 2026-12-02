package com.passtrack.api.dto.grupo;

import java.time.LocalTime;
import java.util.List;

/**
 * DTO inmutable para configurar o actualizar el horario de clases de un grupo.
 */
public record GrupoHorarioUpdateRecord(
    List<String> diasClase,
    LocalTime horaInicio,
    LocalTime horaFin
) {
}
