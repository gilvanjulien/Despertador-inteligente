import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckSquare,
  Plus,
  Calendar,
  Clock,
  Briefcase,
  Smile,
  Trash2,
  Bell,
  CheckCircle2,
  CalendarDays,
  Sparkles,
  Search,
} from 'lucide-react';
import {
  TaskItem,
  WorkShiftConfig,
  TaskPriority,
  TaskCategory,
  TaskShiftFilter,
  TaskRecurrence,
} from '../types';
import { formatDateToISO, getNextOffDay, getNextWorkDay, isWorkDay } from '../utils/workShift';
import { playTaskNotificationChime } from '../utils/audio';

interface TasksModuleProps {
  tasks: TaskItem[];
  onUpdateTasks: (tasks: TaskItem[]) => void;
  workShift: WorkShiftConfig;
}

export const TasksModule: React.FC<TasksModuleProps> = ({
  tasks,
  onUpdateTasks,
  workShift,
}) => {
  const [filter, setFilter] = useState<'all' | 'today' | 'pending' | 'completed' | 'work' | 'off'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(formatDateToISO(new Date()));
  const [dueTime, setDueTime] = useState('14:00');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState<TaskCategory>('Trabalho');
  const [shiftCondition, setShiftCondition] = useState<TaskShiftFilter>('all');
  const [recurrence, setRecurrence] = useState<TaskRecurrence>('none');
  const [notificationStatus, setNotificationStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  const requestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await Notification.requestPermission();
      setNotificationStatus(perm);
      if (perm === 'granted') {
        playTaskNotificationChime();
        new Notification('Notificações Ativadas!', {
          body: 'Você receberá avisos no horário exato das suas tarefas.',
          icon: '/favicon.ico',
        });
      }
    }
  };

  const handleTestNotification = () => {
    playTaskNotificationChime();
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('Lembrete de Tarefa: Teste', {
        body: 'Exemplo de notificação de tarefa funcionando perfeitamente!',
      });
    }
  };

  const handleQuickDateNextOff = () => {
    const nextOff = getNextOffDay(new Date(), workShift);
    setDueDate(formatDateToISO(nextOff));
    setShiftCondition('off_only');
  };

  const handleQuickDateNextWork = () => {
    const nextWork = getNextWorkDay(new Date(), workShift);
    setDueDate(formatDateToISO(nextWork));
    setShiftCondition('work_only');
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask: TaskItem = {
      id: `task_${Date.now()}`,
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate,
      dueTime: dueTime || undefined,
      priority,
      category,
      shiftCondition,
      recurrence,
      completed: false,
      createdAt: Date.now(),
    };

    onUpdateTasks([newTask, ...tasks]);
    setTitle('');
    setDescription('');
    setIsAdding(false);
  };

  const handleToggleTask = (id: string) => {
    onUpdateTasks(
      tasks.map((t) => {
        if (t.id === id) {
          const nextCompleted = !t.completed;
          if (nextCompleted) {
            playTaskNotificationChime(0.4);
          }
          return {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? Date.now() : undefined,
          };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    onUpdateTasks(tasks.filter((t) => t.id !== id));
  };

  const todayISO = formatDateToISO(new Date());

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        task.title.toLowerCase().includes(q) ||
        (task.description && task.description.toLowerCase().includes(q)) ||
        task.category.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (filter === 'today') return task.dueDate === todayISO;
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    if (filter === 'work') return task.shiftCondition === 'work_only';
    if (filter === 'off') return task.shiftCondition === 'off_only';
    return true;
  });

  const priorityColors: Record<TaskPriority, string> = {
    low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    medium: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    high: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    urgent: 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 font-bold',
  };

  const priorityLabels: Record<TaskPriority, string> = {
    low: 'Baixa',
    medium: 'Média',
    high: 'Alta',
    urgent: 'Urgente',
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header card with quick stats & notification banner */}
      <section
        id="card-tasks-hero"
        className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Módulo 3: Tarefas & Lembretes com Escalas</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Lembretes & Planejamento de Rotina
            </h2>
            <p className="text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              Crie tarefas e receba alertas sonoros no dia e horário certos. Integre diretamente com sua escala de trabalho ({workShift.type}):
              agende tarefas com facilidade para o <strong>próximo dia de folga</strong> ou para os <strong>dias de plantão</strong>!
            </p>
          </div>

          {/* New Task Trigger Button */}
          <button
            id="btn-open-new-task"
            type="button"
            onClick={() => setIsAdding(!isAdding)}
            className="px-5 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer active:scale-95 shadow-lg shrink-0"
          >
            <Plus className="w-5 h-5" />
            <span>Nova Tarefa</span>
          </button>
        </div>

        {/* Web Notification status strip */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Bell className="w-4 h-4 text-emerald-400" />
            <span>
              Notificações do Navegador / Celular:{' '}
              <strong className="text-white capitalize font-mono">
                {notificationStatus === 'granted' ? 'Ativadas' : 'Desativadas'}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {notificationStatus !== 'granted' ? (
              <button
                id="btn-request-notification-perm"
                onClick={requestNotificationPermission}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-semibold border border-emerald-500/40 transition cursor-pointer"
              >
                Permitir Alertas Sonoros
              </button>
            ) : (
              <button
                id="btn-test-notification-alert"
                onClick={handleTestNotification}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium border border-slate-700 transition cursor-pointer"
              >
                Testar Alerta Sonoro
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Add Task Form Modal/Box */}
      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleAddTask}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-md space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-emerald-500" />
                <span>Adicionar Nova Tarefa</span>
              </h3>
              <span className="text-xs text-slate-400">Notificação programada</span>
            </div>

            {/* Quick Shift Presets Bar */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-2xl">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-emerald-500" />
                <span>Atalhos Rápidos de Escala ({workShift.type}):</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  id="btn-quick-next-off"
                  onClick={handleQuickDateNextOff}
                  className="px-3 py-1.5 text-xs font-medium rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800 hover:bg-amber-200 transition cursor-pointer flex items-center gap-1.5"
                >
                  <Smile className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Agendar para a Próxima Folga</span>
                </button>

                <button
                  type="button"
                  id="btn-quick-next-work"
                  onClick={handleQuickDateNextWork}
                  className="px-3 py-1.5 text-xs font-medium rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-200 transition cursor-pointer flex items-center gap-1.5"
                >
                  <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Agendar para o Próximo Plantão</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDueDate(formatDateToISO(new Date()))}
                  className="px-3 py-1.5 text-xs font-medium rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 transition cursor-pointer"
                >
                  Para Hoje
                </button>
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-3">
              <div>
                <label htmlFor="input-task-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Título da Tarefa *
                </label>
                <input
                  id="input-task-title"
                  type="text"
                  required
                  placeholder="Ex: Levar marmita e carregar bateria portátil"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="input-task-desc" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Detalhes / Observações (Opcional)
                </label>
                <input
                  id="input-task-desc"
                  type="text"
                  placeholder="Instruções adicionais ou lembrete"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Date, Time, Priority, Shift Condition */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label htmlFor="input-task-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Data
                </label>
                <input
                  id="input-task-date"
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label htmlFor="input-task-time" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Horário do Alerta
                </label>
                <input
                  id="input-task-time"
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label htmlFor="select-task-shift-cond" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Vínculo com Escala
                </label>
                <select
                  id="select-task-shift-cond"
                  value={shiftCondition}
                  onChange={(e) => setShiftCondition(e.target.value as TaskShiftFilter)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="all">Qualquer dia</option>
                  <option value="off_only">Apenas em dias de Folga</option>
                  <option value="work_only">Apenas em dias de Plantão</option>
                </select>
              </div>

              <div>
                <label htmlFor="select-task-priority" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Prioridade
                </label>
                <select
                  id="select-task-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                  <option value="urgent">Urgente</option>
                </select>
              </div>
            </div>

            {/* Category & Recurrence */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label htmlFor="select-task-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Categoria
                </label>
                <select
                  id="select-task-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TaskCategory)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="Trabalho">Trabalho / Plantão</option>
                  <option value="Pessoal">Pessoal</option>
                  <option value="Saúde">Saúde / Descanso</option>
                  <option value="Estudo">Estudos</option>
                  <option value="Casa">Casa / Família</option>
                  <option value="Geral">Geral</option>
                </select>
              </div>

              <div>
                <label htmlFor="select-task-recurrence" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Repetição
                </label>
                <select
                  id="select-task-recurrence"
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as TaskRecurrence)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="none">Única vez</option>
                  <option value="daily">Diariamente</option>
                  <option value="shift_off">A cada folga da escala</option>
                  <option value="shift_work">A cada plantão da escala</option>
                  <option value="weekly">Semanalmente</option>
                </select>
              </div>
            </div>

            {/* Form actions */}
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl cursor-pointer shadow-sm"
              >
                Salvar Tarefa
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {[
            { id: 'all', label: 'Todas' },
            { id: 'today', label: 'Hoje' },
            { id: 'pending', label: 'Pendentes' },
            { id: 'completed', label: 'Concluídas' },
            { id: 'off', label: 'Dias de Folga' },
            { id: 'work', label: 'Dias de Plantão' },
          ].map((tab) => (
            <button
              key={tab.id}
              id={`filter-task-${tab.id}`}
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-emerald-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="input-search-tasks"
            type="text"
            placeholder="Buscar tarefas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
            <CheckSquare className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Nenhuma tarefa encontrada para este filtro.
            </p>
            <button
              onClick={() => setIsAdding(true)}
              className="mt-3 text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
            >
              + Criar uma tarefa agora
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isToday = task.dueDate === todayISO;
            const taskDateObj = new Date(`${task.dueDate}T12:00:00`);
            const isTargetWorkDay = isWorkDay(taskDateObj, workShift);

            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition flex items-center justify-between gap-4 bg-white dark:bg-slate-900 ${
                  task.completed
                    ? 'border-slate-200 dark:border-slate-800/60 opacity-60'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task.id)}
                    className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition cursor-pointer shrink-0 ${
                      task.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500'
                    }`}
                  >
                    {task.completed && <CheckCircle2 className="w-4 h-4 fill-current" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h4
                        className={`text-sm font-semibold truncate ${
                          task.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {task.title}
                      </h4>

                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${priorityColors[task.priority]}`}>
                        {priorityLabels[task.priority]}
                      </span>

                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {task.category}
                      </span>

                      {task.shiftCondition !== 'all' && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                            task.shiftCondition === 'work_only'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          }`}
                        >
                          {task.shiftCondition === 'work_only' ? <Briefcase className="w-2.5 h-2.5" /> : <Smile className="w-2.5 h-2.5" />}
                          {task.shiftCondition === 'work_only' ? 'Dia de Plantão' : 'Dia de Folga'}
                        </span>
                      )}
                    </div>

                    {task.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5 line-clamp-1">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className={`flex items-center gap-1 font-mono ${isToday ? 'text-amber-600 dark:text-amber-400 font-bold' : ''}`}>
                        <Calendar className="w-3.5 h-3.5" />
                        {isToday ? 'Hoje' : task.dueDate}
                      </span>

                      {task.dueTime && (
                        <span className="flex items-center gap-1 font-mono">
                          <Clock className="w-3.5 h-3.5" />
                          {task.dueTime}
                        </span>
                      )}

                      <span className="text-[11px] text-slate-500">
                        ({isTargetWorkDay ? 'Plantão' : 'Folga'} na escala)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    title="Excluir tarefa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
