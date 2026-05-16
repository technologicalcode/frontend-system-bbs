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
import { absenceInsideWorkValidator, defaultHorarioPorDiaOptions, HORARIO_POR_DIA_INTERVAL_PRESETS, HorarioPorDiaDialogResult, hourRangeOrderValidator, timeToMinutesFromMidnight } from './helper/horario-por-dia.helper';

export type HorarioPorDiaDialogData = void;

/** Al guardar: duración por cita, jornada (inicio/fin) y franja de ausencia (minutos desde medianoche). */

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
