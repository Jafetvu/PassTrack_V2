package com.passtrack.api.model;

import com.passtrack.api.exception.BadRequestException;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

/**
 * Días de la semana soportados para configurar el horario de clases de un grupo.
 */
public enum DiaClase {
    LUN(DayOfWeek.MONDAY, "Lun"),
    MAR(DayOfWeek.TUESDAY, "Mar"),
    MIE(DayOfWeek.WEDNESDAY, "Mié"),
    JUE(DayOfWeek.THURSDAY, "Jue"),
    VIE(DayOfWeek.FRIDAY, "Vie"),
    SAB(DayOfWeek.SATURDAY, "Sáb"),
    DOM(DayOfWeek.SUNDAY, "Dom");

    private final DayOfWeek dayOfWeek;
    private final String etiqueta;

    DiaClase(DayOfWeek dayOfWeek, String etiqueta) {
        this.dayOfWeek = dayOfWeek;
        this.etiqueta = etiqueta;
    }

    public DayOfWeek getDayOfWeek() {
        return dayOfWeek;
    }

    public String getEtiqueta() {
        return etiqueta;
    }

    public static DiaClase fromCodigo(String codigo) {
        if (codigo == null || codigo.isBlank()) {
            throw new BadRequestException("El código de día de clase no puede estar vacío");
        }
        String normalizado = codigo.trim().toUpperCase(Locale.ROOT);
        try {
            return DiaClase.valueOf(normalizado);
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Día de clase inválido: '" + codigo + "'. Valores permitidos: LUN, MAR, MIE, JUE, VIE, SAB, DOM");
        }
    }

    public static DiaClase fromDayOfWeek(DayOfWeek dow) {
        for (DiaClase dia : values()) {
            if (dia.dayOfWeek == dow) {
                return dia;
            }
        }
        throw new IllegalArgumentException("Día no soportado: " + dow);
    }

    public static String serializeList(List<String> codigos) {
        if (codigos == null || codigos.isEmpty()) {
            return null;
        }
        List<DiaClase> unicosOrdenados = codigos.stream()
            .map(DiaClase::fromCodigo)
            .distinct()
            .sorted()
            .toList();
        return unicosOrdenados.stream()
            .map(Enum::name)
            .collect(Collectors.joining(","));
    }

    public static List<String> parseList(String diasClaseCsv) {
        if (diasClaseCsv == null || diasClaseCsv.isBlank()) {
            return List.of();
        }
        return Arrays.stream(diasClaseCsv.split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .toList();
    }

    public static boolean tieneClaseEnFecha(String diasClaseCsv, LocalDate fecha) {
        List<String> dias = parseList(diasClaseCsv);
        if (dias.isEmpty()) {
            return true;
        }
        String codigoFecha = fromDayOfWeek(fecha.getDayOfWeek()).name();
        return dias.contains(codigoFecha);
    }
}
