import React, { useState } from 'react';
import {
  Briefcase,
  Smile,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { WorkShiftConfig, WorkShiftType } from '../types';
import { isWorkDay, formatDateToISO, getDayStatus } from '../utils/workShift';

interface WorkShiftModuleProps {
  config: WorkShiftConfig;
  onUpdateConfig: (config: WorkShiftConfig) => void;
  onNavigateToAlarm: () => void;
  onNavigateToTasks: () => void;
}

export const WorkShiftModule: React.FC<WorkShiftModuleProps> = ({
  config,
  onUpdateConfig,
  onNavigateToAlarm,
  onNavigateToTasks,
}) => {
  const [calendarDate, setCalendarDate] = useState(new Date());

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const monthNames = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday

  const handlePrevMonth = () => {
    setCalendarDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarDate(new Date(year, month + 1, 1));
  };

  const todayStr = formatDateToISO(new Date());

  // Count shifts in this month
  let workCount = 0;
  let offCount = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const checkDate = new Date(year, month, d);
    if (isWorkDay(checkDate, config)) {
      workCount++;
    } else {
      offCount++;
    }
  }

  const shiftTypes: Array<{ id: WorkShiftType; title: string; desc: string }> = [
    {
      id: '12x36',
      title: '12 por 36 (Dia sim, Dia não)',
      desc: 'Plantão de 12 horas seguido por 36 horas de folga. Alterne dias de trabalho e descanso continuamente.',
    },
    {
      id: '6x1',
      title: 'Escala 6x1',
      desc: 'Trabalha 6 dias seguidos e folga 1 dia na semana (fixo ou rotativo). Padrão comércio/serviços.',
    },
    {
      id: '5x2',
      title: 'Escala 5x2 (Comercial)',
      desc: 'Trabalha de Segunda a Sexta-feira com folgas aos Sábados e Domingos.',
    },
    {
      id: '24x72',
      title: '24 por 72',
      desc: '1 dia de plantão contínuo (24h) com 3 dias seguidos de folga (72h). Muito comum em saúde e segurança.',
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Hero header */}
      <section
        id="card-shift-hero"
        className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Módulo 5: Gestão de Escalas de Trabalho</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Escala 12x36, 6x1 e Plantões
            </h2>
            <p className="text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              Mantenha o despertador e as tarefas em perfeita sintonia com a sua rotina de plantões e folgas.
              Chega de desativar e reativar alarmes manualmente toda semana!
            </p>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <button
              onClick={onNavigateToAlarm}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-between gap-2 transition cursor-pointer shadow-sm"
            >
              <span>Ver Alarmes da Escala</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onNavigateToTasks}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-between gap-2 transition cursor-pointer"
            >
              <span>Ver Tarefas por Escala</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Status of Today */}
        <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
              Hoje na Sua Escala
            </div>
            {isWorkDay(new Date(), config) ? (
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg">
                <Briefcase className="w-5 h-5" />
                <span>Dia de Plantão (Trabalho)</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-amber-400 font-bold text-lg">
                <Smile className="w-5 h-5" />
                <span>Dia de Folga (Descanso)</span>
              </div>
            )}
            <div className="text-xs text-slate-400 mt-1">
              {config.type === '12x36' ? 'Turno 12x36 (Dia sim, dia não)' : `Escala ${config.type}`}
            </div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
              Balanço do Mês Atual
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {workCount} Plantões • {offCount} Folgas
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Em {monthNames[month]} de {year}
            </div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 flex flex-col justify-between">
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
              Horário do Turno
            </div>
            <div className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>
                {config.shiftTurn === 'night'
                  ? 'Plantão Noturno (19h às 07h)'
                  : config.shiftTurn === 'day'
                  ? 'Plantão Diurno (07h às 19h)'
                  : 'Turno Integral / Livre'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              Despertador e sono se ajustam a este horário
            </div>
          </div>
        </div>
      </section>

      {/* Shift Type Chooser & Setup */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Configuração da Escala de Trabalho
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Escolha seu modelo de trabalho e informe um dia de referência
            </p>
          </div>
        </div>

        {/* Shift Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {shiftTypes.map((type) => {
            const isSelected = config.type === type.id;
            return (
              <div
                key={type.id}
                onClick={() => onUpdateConfig({ ...config, type: type.id })}
                className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 ring-1 ring-emerald-500'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {type.title}
                    </span>
                    <input
                      type="radio"
                      name="shiftType"
                      checked={isSelected}
                      onChange={() => onUpdateConfig({ ...config, type: type.id })}
                      className="accent-emerald-500 w-4 h-4 cursor-pointer"
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {type.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Shift Reference Parameters (When 12x36 or 24x72) */}
        {(config.type === '12x36' || config.type === '24x72') && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-2xl space-y-4">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
              Calibração do Ciclo 12x36 (Definição da Data Base)
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="input-shift-ref-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Data de Referência Conhecida
                </label>
                <input
                  id="input-shift-ref-date"
                  type="date"
                  value={config.referenceDate}
                  onChange={(e) => onUpdateConfig({ ...config, referenceDate: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label htmlFor="select-shift-ref-status" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nessa data escolhida, você:
                </label>
                <select
                  id="select-shift-ref-status"
                  value={config.referenceDayIsWork ? 'work' : 'off'}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, referenceDayIsWork: e.target.value === 'work' })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
                >
                  <option value="work">Trabalhou / Deu Plantão</option>
                  <option value="off">Esteve de Folga / Descanso</option>
                </select>
              </div>

              <div>
                <label htmlFor="select-shift-turn" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Horário do Plantão
                </label>
                <select
                  id="select-shift-turn"
                  value={config.shiftTurn}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, shiftTurn: e.target.value as WorkShiftConfig['shiftTurn'] })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
                >
                  <option value="day">Diurno (07:00 às 19:00)</option>
                  <option value="night">Noturno (19:00 às 07:00)</option>
                  <option value="full">Integral / Customizado</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* When 6x1 */}
        {config.type === '6x1' && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-2xl">
            <label htmlFor="select-sixbyone-offday" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Dia fixo da Folga semanal (Escala 6x1):
            </label>
            <select
              id="select-sixbyone-offday"
              value={config.sixByOneOffDay}
              onChange={(e) => onUpdateConfig({ ...config, sixByOneOffDay: Number(e.target.value) })}
              className="w-full sm:w-64 px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value={0}>Domingo</option>
              <option value={1}>Segunda-feira</option>
              <option value={2}>Terça-feira</option>
              <option value={3}>Quarta-feira</option>
              <option value={4}>Quinta-feira</option>
              <option value={5}>Sexta-feira</option>
              <option value={6}>Sábado</option>
            </select>
          </div>
        )}
      </section>

      {/* Interactive Monthly Calendar Display */}
      <section
        id="section-shift-calendar"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-500" />
              <span>
                Calendário da Escala: {monthNames[month]} de {year}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Visualize seus dias de plantão e folgas programadas para este mês
            </p>
          </div>

          {/* Month Stepper */}
          <div className="flex items-center gap-1">
            <button
              id="btn-calendar-prev"
              type="button"
              onClick={handlePrevMonth}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
              title="Mês anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              id="btn-calendar-next"
              type="button"
              onClick={handleNextMonth}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
              title="Próximo mês"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-slate-700 dark:text-slate-300 font-medium">Plantão / Trabalho</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-400" />
            <span className="text-slate-700 dark:text-slate-300 font-medium">Folga / Descanso</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full ring-2 ring-indigo-500 bg-transparent" />
            <span className="text-slate-700 dark:text-slate-300 font-medium">Hoje</span>
          </div>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-400 mb-2">
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {/* Empty cells before month starts */}
          {Array.from({ length: firstDayIndex }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-16 rounded-xl bg-slate-50/50 dark:bg-slate-800/20" />
          ))}

          {/* Days in month */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateObj = new Date(year, month, dayNum);
            const isWork = isWorkDay(dateObj, config);
            const isToday = formatDateToISO(dateObj) === todayStr;

            return (
              <div
                key={`day-${dayNum}`}
                className={`h-16 sm:h-20 p-1.5 rounded-xl border flex flex-col justify-between transition ${
                  isToday ? 'ring-2 ring-indigo-500 ring-offset-1' : ''
                } ${
                  isWork
                    ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20'
                    : 'border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold font-mono ${
                      isToday ? 'text-indigo-600 dark:text-indigo-400 underline' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {isToday && (
                    <span className="text-[9px] font-bold px-1 rounded bg-indigo-500 text-white">
                      Hoje
                    </span>
                  )}
                </div>

                <div className="mt-auto">
                  <span
                    className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded leading-tight w-full text-center truncate ${
                      isWork
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-300'
                    }`}
                  >
                    {isWork ? 'Plantão' : 'Folga'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
