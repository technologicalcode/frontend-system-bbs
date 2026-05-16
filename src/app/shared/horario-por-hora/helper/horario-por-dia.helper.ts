import { AbstractControl, ValidationErrors } from "@angular/forms";
import { TuiTime } from "@taiga-ui/cdk/date-time";
import { TuiDialogOptions } from "@taiga-ui/core/portals/dialog";
import { HorarioPorDiaDialogData } from "../horario-por-dia-dialog";

export interface HorarioPorDiaDialogResult {
 readonly intervalMin: number;
 /** Jornada: inicio (0–1439). */
 readonly hourRangeFromMin: number;
 /** Jornada: fin (0–1439), > `hourRangeFromMin`. */
 readonly hourRangeToMin: number;
 /** Ausencia: inicio (0–1439), dentro de la jornada. */
 readonly absenceFromMin: number;
 /** Ausencia: fin (0–1439), > `absenceFromMin` y dentro de la jornada. */
 readonly absenceToMin: number;
}


export const HORARIO_POR_DIA_INTERVAL_PRESETS = [
 { label: '15 min', min: 15 },
 { label: '30 min', min: 30 },
 { label: '45 min', min: 45 },
 { label: '1 h', min: 60 },
 { label: '1 h 30', min: 90 },
 { label: '2 h', min: 120 },
] as const;


export function timeToMinutesFromMidnight(t: TuiTime): number {
 return t.hours * 60 + t.minutes + Math.floor(t.seconds / 60);
}

export function hourRangeOrderValidator(group: AbstractControl): ValidationErrors | null {
 const start = group.get('start')?.value as TuiTime | null | undefined;
 const end = group.get('end')?.value as TuiTime | null | undefined;
 if (!start || !end) {
  return null;
 }
 if (timeToMinutesFromMidnight(start) >= timeToMinutesFromMidnight(end)) {
  return { hourRangeOrder: true };
 }
 return null;
}

/** La ausencia debe quedar completamente dentro del rango jornada inicio–fin. */
export function absenceInsideWorkValidator(root: AbstractControl): ValidationErrors | null {
 const work = root.get('work');
 const absence = root.get('absence');
 if (!work || !absence) {
  return null;
 }
 if (work.errors?.['hourRangeOrder'] || absence.errors?.['hourRangeOrder']) {
  return null;
 }

 const ws = work.get('start')?.value as TuiTime | null | undefined;
 const we = work.get('end')?.value as TuiTime | null | undefined;
 const as = absence.get('start')?.value as TuiTime | null | undefined;
 const ae = absence.get('end')?.value as TuiTime | null | undefined;
 if (!ws || !we || !as || !ae) {
  return null;
 }

 const w0 = timeToMinutesFromMidnight(ws);
 const w1 = timeToMinutesFromMidnight(we);
 const a0 = timeToMinutesFromMidnight(as);
 const a1 = timeToMinutesFromMidnight(ae);

 if (a0 < w0 || a1 > w1) {
  return { absenceOutsideWork: true };
 }
 return null;
}

export const defaultHorarioPorDiaOptions: Partial<TuiDialogOptions<HorarioPorDiaDialogData>> = {
 label: 'Horario por día',
 size: 'm',
 dismissible: true,
 closable: false,
};