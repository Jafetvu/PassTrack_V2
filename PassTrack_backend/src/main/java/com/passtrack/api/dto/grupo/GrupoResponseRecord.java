package com.passtrack.api.dto.grupo;

import com.passtrack.api.model.DiaClase;
import com.passtrack.api.model.Grupo;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record GrupoResponseRecord(
    Long id,
    String clave,
    String nombre,
    Long docenteId,
    String docenteNombre,
    Boolean activo,
    long totalAlumnos,
    List<String> diasClase,
    LocalTime horaInicio,
    LocalTime horaFin,
    boolean claseHoy
) {
    public GrupoResponseRecord(
            Long id,
            String clave,
            String nombre,
            Long docenteId,
            String docenteNombre,
            Boolean activo,
            long totalAlumnos) {
        this(id, clave, nombre, docenteId, docenteNombre, activo, totalAlumnos, List.of(), null, null, true);
    }

    public static GrupoResponseRecord fromEntity(Grupo grupo, long totalAlumnos) {
        List<String> dias = DiaClase.parseList(grupo.getDiasClase());
        boolean claseHoy = DiaClase.tieneClaseEnFecha(grupo.getDiasClase(), LocalDate.now());
        return new GrupoResponseRecord(
            grupo.getId(),
            grupo.getClave(),
            grupo.getNombre(),
            grupo.getDocente().getId(),
            grupo.getDocente().getNombre(),
            grupo.getActivo(),
            totalAlumnos,
            dias,
            grupo.getHoraInicio(),
            grupo.getHoraFin(),
            claseHoy
        );
    }
}
