import React, { useState, useEffect } from 'react';
import {
  AlarmClock,
  Volume2,
  CheckSquare,
  ShoppingCart,
  CalendarDays,
  Moon,
  Sparkles,
  Briefcase,
  Smile,
} from 'lucide-react';
import { WorkShiftConfig } from '../types';
import { getDayStatus } from '../utils/workShift';

export type NavTab = 'despertador' | 'hora-falante' | 'tarefas' | 'compras' | 'escala';

interface NavigationProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  workShift: WorkShiftConfig;
  onOpenNightstand: () => void;
  smartAlarmActive: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onSelectTab,
  workShift,
  onOpenNightstand,
  smartAlarmActive,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dayStatus = getDayStatus(currentDate, workShift);
  const formattedTime = currentDate.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const formattedDate = currentDate.toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });

  const navItems = [
    {
      id: 'despertador' as NavTab,
      label: 'Despertador',
      sublabel: 'Sono Inteligente',
      icon: AlarmClock,
      badge: smartAlarmActive ? 'Ativo' : undefined,
    },
    {
      id: 'hora-falante' as NavTab,
      label: 'Hora Falante',
      sublabel: 'Voz & TTS',
      icon: Volume2,
    },
    {
      id: 'tarefas' as NavTab,
      label: 'Tarefas',
      sublabel: 'Lembretes',
      icon: CheckSquare,
    },
    {
      id: 'compras' as NavTab,
      label: 'Lista de Compras',
      sublabel: 'Com Calculadora',
      icon: ShoppingCart,
    },
    {
      id: 'escala' as NavTab,
      label: 'Escala de Trabalho',
      sublabel: workShift.type === '12x36' ? '12x36' : workShift.type === '6x1' ? '6x1' : 'Turnos',
      icon: CalendarDays,
    },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-30 shadow-md">
      {/* Top utility bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Live Clock */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <AlarmClock className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base tracking-tight text-white">Despertador & Rotina</h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono hidden sm:inline-block">
                Auto-Sleep
              </span>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
              <span className="font-semibold text-slate-200">{formattedTime}</span>
              <span>•</span>
              <span className="capitalize">{formattedDate}</span>
            </div>
          </div>
        </div>

        {/* Shift status & Bedside clock action */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Shift status badge */}
          <button
            id="btn-nav-shift-status"
            onClick={() => onSelectTab('escala')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
              dayStatus.isWork
                ? 'bg-emerald-950/70 border-emerald-700/60 text-emerald-300 hover:bg-emerald-900/80'
                : 'bg-amber-950/70 border-amber-700/60 text-amber-300 hover:bg-amber-900/80'
            }`}
            title="Clique para ver o calendário de escalas"
          >
            {dayStatus.isWork ? (
              <Briefcase className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <Smile className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            )}
            <span className="hidden xs:inline">{workShift.type}:</span>
            <span>{dayStatus.label}</span>
          </button>

          {/* OLED Nightstand button */}
          <button
            id="btn-open-nightstand"
            onClick={onOpenNightstand}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer active:scale-95"
            title="Abrir Tela Noturna / Mesa de Cabeceira OLED"
          >
            <Moon className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Modo Noturno</span>
            <Sparkles className="w-3 h-3 text-amber-400/80 hidden sm:inline" />
          </button>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1" aria-label="Abas de navegação">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`tab-${item.id}`}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-t-xl text-sm font-medium transition-all whitespace-nowrap border-b-2 cursor-pointer ${
                  isActive
                    ? 'border-amber-400 text-amber-400 bg-slate-800/80 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] uppercase font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
