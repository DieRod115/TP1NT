import React, { useState, useEffect } from 'react';
import { CheckCircle, Circle, Trash2, Plus, Edit2, Save, X, Calendar, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';

export default function TaskManagerApp() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [newCategory, setNewCategory] = useState('personal');
  const [newDueDate, setNewDueDate] = useState('');
  const [viewMode, setViewMode] = useState('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [expandedDays, setExpandedDays] = useState({});

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = () => {
    setIsLoading(true);
    try {
      const stored = localStorage.getItem('tasks');
      if (stored) {
        setTasks(JSON.parse(stored));
      }
    } catch (error) {
      console.log('No hay tareas guardadas');
    } finally {
      setIsLoading(false);
    }
  };

  const saveTasks = (updatedTasks) => {
    try {
      localStorage.setItem('tasks', JSON.stringify(updatedTasks));
      setTasks(updatedTasks);
    } catch (error) {
      console.error('Error al guardar:', error);
    }
  };

  const addTask = () => {
    if (newTask.trim() && newDueDate) {
      const task = {
        id: Date.now(),
        text: newTask,
        completed: false,
        category: newCategory,
        dueDate: newDueDate,
        createdAt: new Date().toISOString()
      };
      saveTasks([...tasks, task]);
      setNewTask('');
      setNewDueDate('');
    }
  };

  const toggleTask = (id) => {
    const updated = tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks(updated);
  };

  const deleteTask = (id) => {
    saveTasks(tasks.filter(task => task.id !== id));
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = (id) => {
    if (editText.trim()) {
      const updated = tasks.map(task =>
        task.id === id ? { ...task, text: editText } : task
      );
      saveTasks(updated);
    }
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const toggleDayExpanded = (dateKey) => {
    setExpandedDays(prev => ({
      ...prev,
      [dateKey]: !prev[dateKey]
    }));
  };

  const getDateKey = (date) => {
    return new Date(date).toISOString().split('T')[0];
  };

  const isSameDay = (date1, date2) => {
    return getDateKey(date1) === getDateKey(date2);
  };

  const getWeekDates = (startDate) => {
    const dates = [];
    const start = new Date(startDate);
    start.setDate(start.getDate() - start.getDay());
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const groupTasksByDate = () => {
    const grouped = {};
    
    tasks.forEach(task => {
      if (task.dueDate) {
        const dateKey = getDateKey(task.dueDate);
        if (!grouped[dateKey]) {
          grouped[dateKey] = [];
        }
        grouped[dateKey].push(task);
      }
    });

    Object.keys(grouped).forEach(key => {
      grouped[key].sort((a, b) => a.completed - b.completed);
    });

    return grouped;
  };

  const getTasksForDate = (date) => {
    const dateKey = getDateKey(date);
    const grouped = groupTasksByDate();
    return grouped[dateKey] || [];
  };

  const getTasksWithoutDate = () => {
    return tasks.filter(task => !task.dueDate);
  };

  const navigateDate = (direction) => {
    const newDate = new Date(currentDate);
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + direction);
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + (direction * 7));
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const isToday = (date) => {
    return isSameDay(date, new Date());
  };

  const isPast = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate < today;
  };

  const categoryColors = {
    personal: 'bg-blue-100 text-blue-700',
    trabajo: 'bg-purple-100 text-purple-700',
    estudios: 'bg-green-100 text-green-700'
  };

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length
  };

  const renderTaskCard = (task) => (
    <div
      key={task.id}
      className={`p-3 rounded-lg border-2 transition ${
        task.completed
          ? 'bg-gray-50 border-gray-200'
          : 'bg-white border-gray-300 hover:border-indigo-300'
      }`}
    >
      <div className="flex items-start gap-2">
        <button
          onClick={() => toggleTask(task.id)}
          className="mt-0.5 flex-shrink-0"
        >
          {task.completed ? (
            <CheckCircle className="text-green-500" size={20} />
          ) : (
            <Circle className="text-gray-400 hover:text-indigo-500" size={20} />
          )}
        </button>

        <div className="flex-1 min-w-0">
          {editingId === task.id ? (
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-indigo-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              autoFocus
            />
          ) : (
            <>
              <p className={`text-sm ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                {task.text}
              </p>
              <span className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${categoryColors[task.category]}`}>
                {task.category}
              </span>
            </>
          )}
        </div>

        <div className="flex gap-1 flex-shrink-0">
          {editingId === task.id ? (
            <>
              <button
                onClick={() => saveEdit(task.id)}
                className="p-1 text-green-600 hover:bg-green-50 rounded transition"
              >
                <Save size={16} />
              </button>
              <button
                onClick={cancelEdit}
                className="p-1 text-gray-600 hover:bg-gray-100 rounded transition"
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => startEdit(task)}
                className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => deleteTask(task.id)}
                className="p-1 text-red-600 hover:bg-red-50 rounded transition"
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderDayView = () => {
    const tasksForDay = getTasksForDate(currentDate);
    const dateStr = currentDate.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });

    return (
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 capitalize">{dateStr}</h2>
        {tasksForDay.length === 0 ? (
          <div className="text-center py-8">
            <Calendar size={48} className="mx-auto text-gray-300 mb-2" />
            <p className="text-gray-500">No hay tareas para este día</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasksForDay.map(task => renderTaskCard(task))}
          </div>
        )}
      </div>
    );
  };

  const renderWeekView = () => {
    const weekDates = getWeekDates(currentDate);
    const startDate = weekDates[0].toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    const endDate = weekDates[6].toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

    return (
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Semana: {startDate} - {endDate}
        </h2>
        <div className="space-y-3">
          {weekDates.map(date => {
            const tasksForDay = getTasksForDate(date);
            const dateKey = getDateKey(date);
            const isExpanded = expandedDays[dateKey] !== false;
            const dayStr = date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
            
            return (
              <div key={dateKey} className={`border-2 rounded-lg overflow-hidden transition ${
                isToday(date) ? 'border-indigo-500 bg-indigo-50' : 
                isPast(date) ? 'border-gray-200 bg-gray-50' : 'border-gray-300'
              }`}>
                <button
                  onClick={() => toggleDayExpanded(dateKey)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className={`font-semibold capitalize ${isToday(date) ? 'text-indigo-600' : 'text-gray-800'}`}>
                      {dayStr}
                    </span>
                    {isToday(date) && (
                      <span className="text-xs px-2 py-1 bg-indigo-600 text-white rounded-full">Hoy</span>
                    )}
                    <span className="text-sm text-gray-500">
                      {tasksForDay.length} {tasksForDay.length === 1 ? 'tarea' : 'tareas'}
                    </span>
                  </div>
                  {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                
                {isExpanded && (
                  <div className="px-4 pb-4 space-y-2 bg-white">
                    {tasksForDay.length === 0 ? (
                      <p className="text-sm text-gray-500 py-2">Sin tareas programadas</p>
                    ) : (
                      tasksForDay.map(task => renderTaskCard(task))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderAllView = () => {
    const groupedTasks = groupTasksByDate();
    const sortedDates = Object.keys(groupedTasks).sort();
    const tasksWithoutDate = getTasksWithoutDate();

    return (
      <div className="space-y-4">
        {tasksWithoutDate.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Sin fecha asignada</h2>
            <div className="space-y-2">
              {tasksWithoutDate.map(task => renderTaskCard(task))}
            </div>
          </div>
        )}

        {sortedDates.map(dateKey => {
          const date = new Date(dateKey + 'T00:00:00');
          const tasksForDay = groupedTasks[dateKey];
          const dayStr = date.toLocaleDateString('es-ES', { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
          });

          return (
            <div key={dateKey} className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <h2 className="text-xl font-bold text-gray-800 capitalize">{dayStr}</h2>
                {isToday(date) && (
                  <span className="text-xs px-2 py-1 bg-indigo-600 text-white rounded-full">Hoy</span>
                )}
                {isPast(date) && !isToday(date) && (
                  <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full">Vencido</span>
                )}
              </div>
              <div className="space-y-2">
                {tasksForDay.map(task => renderTaskCard(task))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando tareas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">Task Calendar</h1>
              <p className="text-gray-600">Organiza tus tareas por fecha</p>
            </div>
            <button
              onClick={goToToday}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
            >
              Hoy
            </button>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
              <p className="text-sm text-gray-600">Total</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              <p className="text-sm text-gray-600">Completadas</p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-orange-600">{stats.pending}</p>
              <p className="text-sm text-gray-600">Pendientes</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Nueva Tarea</h2>
          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTask()}
                placeholder="¿Qué necesitas hacer?"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="personal">Personal</option>
                <option value="trabajo">Trabajo</option>
                <option value="estudios">Estudios</option>
              </select>
            </div>
            <div className="flex gap-3">
              <div className="flex-1 flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg">
                <Calendar size={20} className="text-gray-400" />
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="flex-1 focus:outline-none"
                  required
                />
              </div>
              <button
                onClick={addTask}
                disabled={!newTask.trim() || !newDueDate}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition flex items-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus size={20} />
                Agregar
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('day')}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  viewMode === 'day'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Día
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  viewMode === 'week'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Semana
              </button>
              <button
                onClick={() => setViewMode('all')}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  viewMode === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Todas
              </button>
            </div>

            {viewMode !== 'all' && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigateDate(-1)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  onClick={() => navigateDate(1)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <ChevronRight size={24} />
                </button>
              </div>
            )}
          </div>
        </div>

        {viewMode === 'day' && renderDayView()}
        {viewMode === 'week' && renderWeekView()}
        {viewMode === 'all' && renderAllView()}

        <div className="text-center mt-8 text-gray-600">
          <p className="text-sm">Task Calendar - Aplicación SaaS desplegada en Netlify</p>
        </div>
      </div>
    </div>
  );
}