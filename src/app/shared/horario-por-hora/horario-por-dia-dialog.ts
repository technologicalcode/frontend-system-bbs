import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { TuiTime } from '@taiga-ui/cdk/date-time';
import { TuiButton } from '@taiga-ui/core/components/button';
import { tuiDialog, type TuiDialogContext, type TuiDialogOptions } from '@taiga-ui/core/portals/dialog';
import { TuiTextfield } from '@taiga-ui/core/components/textfield';
import { injectContext } from '@taiga-ui/polymorpheus';
import { TuiInputTime } from '@taiga-ui/kit/components/input-time';
import { type Observable } from 'rxjs';

export type HorarioPorDiaDialogData = void;

/** Al guardar: duración por cita, jornada (inicio/fin) y franja de ausencia (minutos desde medianoche). */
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

/** Opciones fijas de duración por cita / proceso (minutos). */
export const HORARIO_POR_DIA_INTERVAL_PRESETS = [
  { label: '15 min', min: 15 },
  { label: '30 min', min: 30 },
  { label: '45 min', min: 45 },
  { label: '1 h', min: 60 },
  { label: '1 h 30', min: 90 },
  { label: '2 h', min: 120 },
] as const;

function timeToMinutesFromMidnight(t: TuiTime): number {
  return t.hours * 60 + t.minutes + Math.floor(t.seconds / 60);
}

function hourRangeOrderValidator(group: AbstractControl): ValidationErrors | null {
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
function absenceInsideWorkValidator(root: AbstractControl): ValidationErrors | null {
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

const defaultHorarioPorDiaOptions: Partial<TuiDialogOptions<HorarioPorDiaDialogData>> = {
  label: 'Horario por día',
  size: 'm',
  dismissible: true,
  closable: false,
};

export function injectOpenHorarioPorDiaDialog(
  options: Partial<TuiDialogOptions<HorarioPorDiaDialogData>> = {},
): (data?: HorarioPorDiaDialogData) => Observable<HorarioPorDiaDialogResult | undefined> {
  return tuiDialog(HorarioPorDiaDialog, {
    ...defaultHorarioPorDiaOptions,
    ...options,
  });
}

@Component({
  selector: 'app-horario-por-dia-dialog',
  standalone: true,
  imports: [TuiButton, ReactiveFormsModule, ...TuiTextfield, ...TuiInputTime],
  templateUrl: './horario-por-dia-dialog.html',
  styleUrl: './horario-por-dia-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HorarioPorDiaDialog {
  readonly presets = HORARIO_POR_DIA_INTERVAL_PRESETS;

  /** Minutos elegidos (por defecto 45). */
  readonly intervalMin = signal(45);

  readonly scheduleForm = new FormGroup(
    {
      work: new FormGroup(
        {
          start: new FormControl<TuiTime | null>(new TuiTime(9, 0), { validators: [Validators.required] }),
          end: new FormControl<TuiTime | null>(new TuiTime(18, 0), { validators: [Validators.required] }),
        },
        { validators: [hourRangeOrderValidator] },
      ),
      absence: new FormGroup(
        {
          start: new FormControl<TuiTime | null>(new TuiTime(13, 0), { validators: [Validators.required] }),
          end: new FormControl<TuiTime | null>(new TuiTime(14, 0), { validators: [Validators.required] }),
        },
        { validators: [hourRangeOrderValidator] },
      ),
    },
    { validators: [absenceInsideWorkValidator] },
  );

  readonly context: TuiDialogContext<
    HorarioPorDiaDialogResult | undefined,
    HorarioPorDiaDialogData | undefined
  > = injectContext();

  pick(min: number): void {
    this.intervalMin.set(min);
  }

  save(): void {
    this.scheduleForm.markAllAsTouched();
    if (this.scheduleForm.invalid) {
      return;
    }
    const work = this.scheduleForm.controls.work;
    const absence = this.scheduleForm.controls.absence;
    const ws = work.controls.start.value;
    const we = work.controls.end.value;
    const as = absence.controls.start.value;
    const ae = absence.controls.end.value;
    if (!ws || !we || !as || !ae) {
      return;
    }
    this.context.completeWith({
      intervalMin: this.intervalMin(),
      hourRangeFromMin: timeToMinutesFromMidnight(ws),
      hourRangeToMin: timeToMinutesFromMidnight(we),
      absenceFromMin: timeToMinutesFromMidnight(as),
      absenceToMin: timeToMinutesFromMidnight(ae),
    });
  }

  close(): void {
    this.context.completeWith(undefined);
  }
}
