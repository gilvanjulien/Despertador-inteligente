import { WorkShiftConfig } from '../types';

export function isWorkDay(date: Date, config: WorkShiftConfig): boolean {
  if (config.type === 'none') {
    // Default standard working days: Mon-Fri
    const dayOfWeek = date.getDay();
    return dayOfWeek >= 1 && dayOfWeek <= 5;
  }

  if (config.type === '5x2') {
    const dayOfWeek = date.getDay();
    return dayOfWeek >= 1 && dayOfWeek <= 5;
  }

  if (config.type === '6x1') {
    const dayOfWeek = date.getDay();
    // Default is sixByOneOffDay (usually Sunday = 0)
    return dayOfWeek !== config.sixByOneOffDay;
  }

  // Cycle based calculations: 12x36, 24x72, custom
  const targetMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const [refY, refM, refD] = config.referenceDate.split('-').map(Number);
  const refMidnight = new Date(refY, refM - 1, refD).getTime();

  const msPerDay = 24 * 60 * 60 * 1000;
  const diffDays = Math.round((targetMidnight - refMidnight) / msPerDay);

  if (config.type === '12x36') {
    // 2-day cycle: 1 day work, 1 day off
    // If diff is even, status matches referenceDayIsWork
    // If diff is odd, status is inverse
    const isSameAsReference = Math.abs(diffDays % 2) === 0;
    return isSameAsReference ? config.referenceDayIsWork : !config.referenceDayIsWork;
  }

  if (config.type === '24x72') {
    // 4-day cycle: 1 day work (24h), 3 days off
    const cycleLength = 4;
    let normalized = diffDays % cycleLength;
    if (normalized < 0) normalized += cycleLength;
    // If reference day was work day, day 0 of cycle is work
    if (config.referenceDayIsWork) {
      return normalized === 0;
    } else {
      // reference day is off (day 1, 2, or 3)
      return normalized === 3;
    }
  }

  if (config.type === 'custom') {
    const cycleLength = (config.customWorkDays || 1) + (config.customOffDays || 1);
    let normalized = diffDays % cycleLength;
    if (normalized < 0) normalized += cycleLength;
    return normalized < (config.customWorkDays || 1);
  }

  return true;
}

export function getDayStatus(date: Date, config: WorkShiftConfig): {
  isWork: boolean;
  label: string;
  badgeClass: string;
  accentClass: string;
  turnLabel: string;
} {
  const work = isWorkDay(date, config);

  if (config.type === 'none') {
    return {
      isWork: work,
      label: work ? 'Dia Útil' : 'Fim de Semana',
      badgeClass: work ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800',
      accentClass: work ? 'border-sky-300' : 'border-amber-300',
      turnLabel: 'Comercial',
    };
  }

  if (work) {
    const turnText = config.shiftTurn === 'night' ? 'Plantão Noturno' : config.shiftTurn === 'day' ? 'Plantão Diurno' : 'Trabalho / Plantão';
    return {
      isWork: true,
      label: 'Plantão (Trabalho)',
      badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
      accentClass: 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20',
      turnLabel: turnText,
    };
  } else {
    return {
      isWork: false,
      label: 'Folga',
      badgeClass: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
      accentClass: 'border-amber-400 bg-amber-50/40 dark:bg-amber-950/20',
      turnLabel: 'Descanso Completo',
    };
  }
}

export function getNextOffDay(startDate: Date, config: WorkShiftConfig): Date {
  const d = new Date(startDate);
  d.setDate(d.getDate() + 1);
  for (let i = 0; i < 30; i++) {
    if (!isWorkDay(d, config)) {
      return new Date(d);
    }
    d.setDate(d.getDate() + 1);
  }
  return d;
}

export function getNextWorkDay(startDate: Date, config: WorkShiftConfig): Date {
  const d = new Date(startDate);
  d.setDate(d.getDate() + 1);
  for (let i = 0; i < 30; i++) {
    if (isWorkDay(d, config)) {
      return new Date(d);
    }
    d.setDate(d.getDate() + 1);
  }
  return d;
}

export function formatDateToISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
