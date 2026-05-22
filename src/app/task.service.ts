import { Injectable, signal, computed, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NotificationService } from './notification.service';

export type Priority = 'ALTA' | 'MEDIA' | 'BAJA';
export type Area = 'Proyectos' | 'Reuniones' | 'Finanzas' | 'Educacion' | 'Hogar' | 'Social' | 'Hobbies' | 'Salud/Fitness' | 'Mindfulness' | 'Compras' | 'Otros';
export type Status = 'PENDIENTE' | 'EN_PROGRESO' | 'COMPLETADA';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  area: Area;
  dueDate: Date | null;
  time?: string;
  status: Status;
  createdAt: Date;
  assignees: string[];
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private platformId = inject(PLATFORM_ID);
  notificationService = inject(NotificationService);
  
  tasks = signal<Task[]>([]);

  priorityBreakdown = computed(() => {
    const pendingTasks = this.tasks().filter(t => t.status !== 'COMPLETADA');
    const altas = pendingTasks.filter(t => t.priority === 'ALTA').length;
    const medias = pendingTasks.filter(t => t.priority === 'MEDIA').length;
    const bajas = pendingTasks.filter(t => t.priority === 'BAJA').length;
    return `${altas} Altas • ${medias} Medias • ${bajas} Bajas`;
  });

  upcomingDeadlines = computed(() => {
    const pendingTasks = this.tasks().filter(t => t.status !== 'COMPLETADA' && t.dueDate !== null);
    const now = new Date();
    
    return pendingTasks
      .map(t => {
        const [hours, minutes] = t.time ? t.time.split(':').map(Number) : [23, 59];
        const exactDate = new Date(t.dueDate!);
        exactDate.setHours(hours, minutes, 0, 0);
        return { ...t, exactDate };
      })
      .filter(t => t.exactDate >= now)
      .sort((a, b) => a.exactDate.getTime() - b.exactDate.getTime())
      .slice(0, 5);
  });

  constructor() {
    const hasData = this.loadFromLocalStorage();

    // Guardar en local storage cada vez que cambien las tareas
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('taskmaster_tasks', JSON.stringify(this.tasks()));
      }
    });

    if (isPlatformBrowser(this.platformId)) {
      setInterval(() => this.checkUrgentTasks(), 60000); // Check every minute
    }

    // Si no hay datos (hasData === false), la lista simplemente queda vacía []
  }

  private checkUrgentTasks() {
    const pendingTasks = this.tasks().filter(t => t.status !== 'COMPLETADA' && t.priority === 'ALTA' && t.dueDate !== null);
    const now = new Date();
    
    pendingTasks.forEach(task => {
      if (!task.time) return;
      const [hours, minutes] = task.time.split(':').map(Number);
      const exactDate = new Date(task.dueDate!);
      exactDate.setHours(hours, minutes, 0, 0);
      
      const diffMs = exactDate.getTime() - now.getTime();
      const diffMins = diffMs / (1000 * 60);
      
      if (diffMins > 0 && diffMins <= 30) {
        if (!this.notificationService.notifiedUrgentTasks.has(task.id)) {
           this.notificationService.notifiedUrgentTasks.add(task.id);
           this.notificationService.addNotification('Atención Crítica', `¡Atención! "${task.title}" vence pronto.`, 'error');
        }
      }
    });
  }

  private loadFromLocalStorage(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      const savedTasks = localStorage.getItem('taskmaster_tasks');
      if (savedTasks !== null) {
        try {
          const parsed = JSON.parse(savedTasks);
          // Revivir las fechas
          const revivedTasks = parsed.map((t: any) => ({
            ...t,
            dueDate: t.dueDate ? new Date(t.dueDate) : null,
            createdAt: new Date(t.createdAt)
          }));
          this.tasks.set(revivedTasks);
          return true; // Indicamos que sí había datos (incluso si la lista está vacía, ej: '[]')
        } catch (e) {
          console.error('Error parsing tasks from local storage', e);
          return false;
        }
      }
    }
    return false;
  }


  addTask(title: string, description: string = '', priority: Priority = 'MEDIA', area: Area = 'Otros', dueDate: Date | null = null, time?: string, status: Status = 'PENDIENTE') {
    if (!title.trim()) return;
    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      description,
      priority,
      area,
      dueDate,
      time,
      status,
      createdAt: new Date(),
      assignees: []
    };
    this.tasks.update(ts => [newTask, ...ts]);
    this.notificationService.addNotification('Tarea Creada', `Se creó "${title}" exitosamente.`, 'success');
  }

  toggleTask(id: string) {
    let toggledTaskTitle = '';
    let isNowCompleted = false;
    this.tasks.update(ts => ts.map(t => {
      if (t.id === id) {
        toggledTaskTitle = t.title;
        isNowCompleted = t.status !== 'COMPLETADA';
        return { 
          ...t, 
          status: t.status === 'COMPLETADA' ? 'PENDIENTE' : 'COMPLETADA' 
        };
      }
      return t;
    }));
    if (toggledTaskTitle) {
      if (isNowCompleted) {
        this.notificationService.addNotification('Tarea Completada', `Has terminado "${toggledTaskTitle}".`, 'info');
      } else {
        this.notificationService.addNotification('Tarea Pendiente', `"${toggledTaskTitle}" ha sido desmarcada.`, 'warning');
      }
    }
  }
  
  markAllAsCompleted() {
    this.tasks.update(ts => ts.map(t => ({ ...t, status: 'COMPLETADA' })));
  }

  deleteTask(id: string) {
    this.tasks.update(ts => ts.filter(t => t.id !== id));
  }

  updateTask(id: string, updates: Partial<Task>) {
    this.tasks.update(ts => ts.map(t => t.id === id ? { ...t, ...updates } : t));
    this.notificationService.addNotification('Tarea Actualizada', 'Los cambios se han guardado.', 'info');
  }
}
