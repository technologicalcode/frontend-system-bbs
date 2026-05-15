import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core/components/icon';

import { injectOpenGenerarHorarioDialog } from '../../shared/generar-horario/generar-horario';

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface TimeBlock {
  id: string;
  startH: number;
  startM: number;
  endH: number;
  endM: number;
}

export interface DayModel {
  key: DayKey;
  label: string;
  enabled: boolean;
  blocks: TimeBlock[];
}

export interface ExceptionRow {
  id: string;
  line: string;
  status: string;
}

function pad2(n: number): string {
  return Math.min(59, Math.max(0, n)).toString().padStart(2, '0');
}

function blockDurationHours(b: TimeBlock): number {
  const start = b.startH * 60 + b.startM;
  const end = b.endH * 60 + b.endM;
  return Math.max(0, end - start) / 60;
}

function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `b-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

@Component({
  selector: 'app-horario-atencion',
  templateUrl: './horario-atencion.html',
  standalone: true,
  imports: [CommonModule, TuiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HorarioAtencionComponent {
  private readonly openGenerarHorario = injectOpenGenerarHorarioDialog();

  readonly hourOptions = HOURS;
  readonly minuteOptions = MINUTES;

  readonly exceptions = signal<ExceptionRow[]>([
    { id: '1', line: '25 Dic — Feriado', status: 'CERRADO' },
    { id: '2', line: '01 Ene — Año nuevo', status: 'CERRADO' },
  ]);

  readonly days = signal<DayModel[]>([
    {
      key: 'mon',
      label: 'LUNES',
      enabled: true,
      blocks: [
        { id: newId(), startH: 9, startM: 0, endH: 13, endM: 0 },
        { id: newId(), startH: 15, startM: 0, endH: 20, endM: 0 },
      ],
    },
    {
      key: 'tue',
      label: 'MARTES',
      enabled: true,
      blocks: [
        { id: newId(), startH: 9, startM: 0, endH: 13, endM: 0 },
        { id: newId(), startH: 15, startM: 0, endH: 20, endM: 0 },
      ],
    },
    {
      key: 'wed',
      label: 'MIÉRCOLES',
      enabled: true,
      blocks: [
        { id: newId(), startH: 9, startM: 0, endH: 13, endM: 0 },
        { id: newId(), startH: 15, startM: 0, endH: 20, endM: 0 },
      ],
    },
    {
      key: 'thu',
      label: 'JUEVES',
      enabled: true,
      blocks: [
        { id: newId(), startH: 9, startM: 0, endH: 13, endM: 0 },
        { id: newId(), startH: 15, startM: 0, endH: 20, endM: 0 },
      ],
    },
    {
      key: 'fri',
      label: 'VIERNES',
      enabled: true,
      blocks: [
        { id: newId(), startH: 9, startM: 0, endH: 13, endM: 0 },
        { id: newId(), startH: 15, startM: 0, endH: 20, endM: 0 },
      ],
    },
    {
      key: 'sat',
      label: 'SÁBADO',
      enabled: true,
      blocks: [{ id: newId(), startH: 9, startM: 0, endH: 14, endM: 0 }],
    },
    {
      key: 'sun',
      label: 'DOMINGO',
      enabled: false,
      blocks: [],
    },
  ]);

  readonly shiftIntervalMin = signal(100);

  readonly weeklyHoursTotal = computed(() => {
    let total = 0;
    for (const d of this.days()) {
      if (!d.enabled) continue;
      for (const b of d.blocks) {
        total += blockDurationHours(b);
      }
    }
    return Math.round(total * 10) / 10;
  });

  readonly openWorkdaysCount = computed(
    () => this.days().filter((d) => d.enabled && d.blocks.length > 0).length,
  );

  formatNum(n: number): string {
    return pad2(n);
  }

  toggleDay(key: DayKey): void {
    this.days.update((list) =>
      list.map((d) => (d.key === key ? { ...d, enabled: !d.enabled } : d)),
    );
  }

  enableDay(key: DayKey): void {
    this.days.update((list) =>
      list.map((d) => {
        if (d.key !== key) return d;
        const blocks =
          d.blocks.length > 0
            ? d.blocks
            : [{ id: newId(), startH: 9, startM: 0, endH: 18, endM: 0 }];
        return { ...d, enabled: true, blocks: [...blocks] };
      }),
    );
  }

  addBlock(key: DayKey): void {
    this.days.update((list) =>
      list.map((d) => {
        if (d.key !== key) return d;
        return {
          ...d,
          blocks: [
            ...d.blocks,
            { id: newId(), startH: 9, startM: 0, endH: 13, endM: 0 },
          ],
        };
      }),
    );
  }

  removeBlock(key: DayKey, blockId: string): void {
    this.days.update((list) =>
      list.map((d) => {
        if (d.key !== key) return d;
        return { ...d, blocks: d.blocks.filter((b) => b.id !== blockId) };
      }),
    );
  }

  updateBlock(
    key: DayKey,
    blockId: string,
    patch: Partial<Pick<TimeBlock, 'startH' | 'startM' | 'endH' | 'endM'>>,
  ): void {
    this.days.update((list) =>
      list.map((d) => {
        if (d.key !== key) return d;
        return {
          ...d,
          blocks: d.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
        };
      }),
    );
  }

  setSelect(
    key: DayKey,
    blockId: string,
    field: 'startH' | 'startM' | 'endH' | 'endM',
    ev: Event,
  ): void {
    const v = Number((ev.target as HTMLSelectElement).value);
    this.updateBlock(key, blockId, { [field]: v });
  }

  blockLabel(i: number): string {
    return (i + 1).toString().padStart(2, '0');
  }

  generarHorarios(): void {
    this.openGenerarHorario().subscribe((result) => {
      if (!result?.applied) return;
      this.applyGeneratedWeekTemplate();
    });
  }

  private applyGeneratedWeekTemplate(): void {
    const template: TimeBlock[] = [
      { id: newId(), startH: 9, startM: 0, endH: 13, endM: 0 },
      { id: newId(), startH: 15, startM: 0, endH: 20, endM: 0 },
    ];
    this.days.update((list) =>
      list.map((d) => {
        if (d.key === 'sun') return { ...d, enabled: false, blocks: [] };
        return { ...d, enabled: true, blocks: template.map((b) => ({ ...b, id: newId() })) };
      }),
    );
  }

  configurarExcepcion(): void {
    // Reservado: navegación o diálogo cuando exista flujo backend
  }
}
