import { ChangeDetectionStrategy, Component, model, signal } from '@angular/core';
import { TuiDay, TuiDayRange, TuiMonth } from '@taiga-ui/cdk/date-time';
import { TuiButton } from '@taiga-ui/core/components/button';
import { TuiCalendar } from '@taiga-ui/core/components/calendar';
import { tuiDialog, type TuiDialogContext, type TuiDialogOptions } from '@taiga-ui/core/portals/dialog';
import { injectContext } from '@taiga-ui/polymorpheus';
import { type Observable } from 'rxjs';

import { injectOpenHorarioPorDiaDialog } from '../horario-por-hora/horario-por-dia-dialog';

/** Datos opcionales al abrir el modal (p. ej. `intervalMin` cuando el formulario del diálogo lo use). */
export interface GenerarHorarioDialogData {
  readonly intervalMin?: number;
}

/** Valor que devuelve el modal al cerrar con `completeWith`. */
export interface GenerarHorarioDialogResult {
  readonly applied: boolean;
  /** Días posteriores a hoy elegidos (orden = orden de clics). */
  readonly selectedDays?: readonly TuiDay[];
}

const defaultDialogOptions: Partial<TuiDialogOptions<GenerarHorarioDialogData>> = {
  label: 'Generar horarios',
  size: 'm',
  dismissible: true,
  closable: false,
};

/** Abre el modal. Llamar solo dentro de un contexto de inyección (constructor, campo, effect). */
export function openGenerarHorarioDialog(
  data?: GenerarHorarioDialogData,
  options?: Partial<TuiDialogOptions<GenerarHorarioDialogData>>,
): Observable<GenerarHorarioDialogResult | undefined> {
  return tuiDialog(GenerarHorarioDialog, {
    ...defaultDialogOptions,
    ...options,
  })(data);
}

/**
 * Atajo en componentes: `private readonly openGenerarHorario = injectOpenGenerarHorarioDialog();`
 * Las opciones del diálogo se fijan al inyectar; los datos van en cada llamada.
 */
export function injectOpenGenerarHorarioDialog(
  options: Partial<TuiDialogOptions<GenerarHorarioDialogData>> = {},
): (data?: GenerarHorarioDialogData) => Observable<GenerarHorarioDialogResult | undefined> {
  return tuiDialog(GenerarHorarioDialog, {
    ...defaultDialogOptions,
    ...options,
  });
}

@Component({
  selector: 'app-generar-horario-dialog',
  standalone: true,
  imports: [TuiButton, TuiCalendar],
  templateUrl: './generar-horario.html',
  styleUrl: './generar-horario.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenerarHorarioDialog {
  /** Primer día que se puede elegir (mañana = estrictamente después de hoy). */
  readonly minSelectableDay = TuiDay.currentLocal().append({ day: 1 });

  readonly calendarMonth = model(TuiMonth.currentLocal());

  /**
   * Varios días sueltos (no rango). El `tui-calendar` emite un solo `TuiDay` en cada clic;
   * aquí lo convertimos en alternar en la lista.
   */
  readonly selectedDays = signal<TuiDay[]>([]);

  private readonly openHorarioPorDia = injectOpenHorarioPorDiaDialog();

  readonly context: TuiDialogContext<
    GenerarHorarioDialogResult | undefined,
    GenerarHorarioDialogData | undefined
  > = injectContext();

  /**
   * Cada clic en el calendario pone `value` como un solo día; lo usamos para
   * añadir/quitar ese día de la lista (orden = orden de selección).
   */
  onCalendarValueChange(value: TuiDay | readonly TuiDay[] | TuiDayRange | null): void {
    if (value == null || value instanceof TuiDayRange) {
      return;
    }
    if (Array.isArray(value) || !(value instanceof TuiDay)) {
      return;
    }
    const day = value;
    if (!day.dayAfter(TuiDay.currentLocal())) {
      return;
    }
    const list = this.selectedDays();
    const i = list.findIndex((d) => d.daySame(day));
    this.selectedDays.set(i >= 0 ? list.filter((_, j) => j !== i) : [...list, day]);
  }

  openCreacionAutomatica(): void {
    this.openHorarioPorDia().subscribe();
  }

  cancel(): void {
    this.context.completeWith(undefined);
  }

  apply(): void {
    this.context.completeWith({
      applied: true,
      selectedDays: this.selectedDays(),
    });
  }
}
