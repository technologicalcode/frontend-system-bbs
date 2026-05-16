import { TuiDay } from "@taiga-ui/cdk/date-time";

export interface GenerarHorarioDialogData {
 readonly intervalMin?: number;
}

export interface GenerarHorarioDialogResult {
 readonly applied: boolean;
 /** Días posteriores a hoy elegidos (orden = orden de clics). */
 readonly selectedDays?: readonly TuiDay[];
}



