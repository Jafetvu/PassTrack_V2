export const DIAS_SEMANA = [
  { codigo: 'LUN', etiqueta: 'Lun' },
  { codigo: 'MAR', etiqueta: 'Mar' },
  { codigo: 'MIE', etiqueta: 'Mié' },
  { codigo: 'JUE', etiqueta: 'Jue' },
  { codigo: 'VIE', etiqueta: 'Vie' },
  { codigo: 'SAB', etiqueta: 'Sáb' },
  { codigo: 'DOM', etiqueta: 'Dom' },
];

const ETIQUETA_POR_CODIGO = Object.fromEntries(DIAS_SEMANA.map((d) => [d.codigo, d.etiqueta]));

export function formatearDiasClase(diasClase) {
  if (!Array.isArray(diasClase) || diasClase.length === 0) {
    return 'Sin días fijos';
  }
  return diasClase.map((c) => ETIQUETA_POR_CODIGO[c] || c).join(', ');
}

export function formatearHoraCorta(hora) {
  if (!hora) return '';
  return String(hora).slice(0, 5);
}

export function formatearHorarioResumen(grupo) {
  const diasTexto = formatearDiasClase(grupo?.diasClase);
  if (grupo?.horaInicio && grupo?.horaFin) {
    return `${diasTexto} · ${formatearHoraCorta(grupo.horaInicio)} - ${formatearHoraCorta(grupo.horaFin)}`;
  }
  return diasTexto;
}
