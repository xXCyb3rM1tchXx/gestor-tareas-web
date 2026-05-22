import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TaskService, Priority, Area, Task, Status } from './task.service';
import { MenuService } from './menu.service';
import { ThemeService } from './theme.service';
import { NotificationService } from './notification.service';

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule, CommonModule],
  template: `
    <div class="flex h-screen w-full max-w-full overflow-hidden bg-background-light dark:bg-background-dark transition-colors duration-300">
      <!-- Main Content Column -->
      <div class="flex-1 flex flex-col h-full overflow-hidden">
        
        <!-- Fixed Top Section (Header, Filters, Form) -->
        <div class="p-4 sm:p-6 lg:px-8 lg:pt-8 flex-shrink-0">
          
          <!-- Header -->
          <header class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div class="flex items-center gap-4">
              <button (click)="menuService.toggle()" class="md:hidden w-10 h-10 flex flex-col justify-center items-center gap-1.5 focus:outline-none bg-slate-100 dark:bg-slate-800/50 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                <span class="block w-5 h-0.5 bg-current rounded-full"></span>
                <span class="block w-5 h-0.5 bg-current rounded-full"></span>
                <span class="block w-5 h-0.5 bg-current rounded-full"></span>
              </button>
              <div>
                <h2 class="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Mi Día</h2>
                <p class="text-slate-500 dark:text-slate-400 mt-1 text-sm font-medium">Martes, 24 de Octubre</p>
              </div>
            </div>
            
            <div class="flex items-center gap-4">
              <div class="relative hidden sm:block">
                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
                <input type="text" [(ngModel)]="searchQuery" placeholder="Buscar tareas..." class="w-[16rem] h-10 pl-10 pr-4 rounded-full bg-slate-100 dark:bg-slate-800/50 border-none text-sm focus:ring-2 focus:ring-primary/50 dark:text-white placeholder:text-slate-400 transition-all outline-none">
              </div>
            
            <!-- Theme Toggle Button -->
            <button 
              (click)="themeService.toggleTheme()"
              class="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800/50 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              aria-label="Toggle Dark Mode">
              @if (themeService.isDarkMode()) {
                <span class="material-symbols-outlined text-xl">light_mode</span>
              } @else {
                <span class="material-symbols-outlined text-xl">dark_mode</span>
              }
            </button>

          </div>
        </header>

        <!-- Filters -->
        <div class="flex flex-wrap items-center gap-3 mb-6">
          <span class="text-sm font-bold text-slate-700 dark:text-slate-300 mr-2 flex items-center gap-1">
            <span class="material-symbols-outlined text-sm">filter_list</span> Filtros:
          </span>
          
          <select [(ngModel)]="filterStatus" class="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-primary/50 outline-none cursor-pointer">
            <option value="">Todos los Estados</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="EN_PROGRESO">En Progreso</option>
            <option value="COMPLETADA">Completada</option>
          </select>

          <select [(ngModel)]="filterPriority" class="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-primary/50 outline-none cursor-pointer">
            <option value="">Todas las Prioridades</option>
            <option value="ALTA">Alta</option>
            <option value="MEDIA">Media</option>
            <option value="BAJA">Baja</option>
          </select>

          <select [(ngModel)]="filterArea" class="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-primary/50 outline-none cursor-pointer">
            <option value="">Todas las Áreas</option>
            <option value="Proyectos">Proyectos</option>
            <option value="Reuniones">Reuniones</option>
            <option value="Finanzas">Finanzas</option>
            <option value="Educacion">Educación</option>
            <option value="Hogar">Hogar</option>
            <option value="Social">Social</option>
            <option value="Hobbies">Hobbies</option>
            <option value="Salud/Fitness">Salud/Fitness</option>
            <option value="Mindfulness">Mindfulness</option>
            <option value="Compras">Compras</option>
            <option value="Otros">Otros</option>
          </select>

          <input type="date" [(ngModel)]="filterDate" class="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-primary/50 outline-none cursor-pointer">
          
          @if (filterPriority() || filterArea() || filterStatus() || filterDate() || searchQuery()) {
            <button (click)="clearFilters()" class="text-xs font-bold text-primary hover:text-primary/80 transition-colors ml-2">Limpiar filtros</button>
          }
        </div>

        <!-- Add Task Input -->
        <div 
          [class.ring-2]="taskService.tasks().length === 0"
          [class.ring-primary]="taskService.tasks().length === 0"
          [class.shadow-primary]="taskService.tasks().length === 0"
          [class.animate-pulse-subtle]="taskService.tasks().length === 0"
          class="bg-white dark:bg-slate-900 rounded-2xl p-4 flex flex-col gap-3 shadow-sm border border-slate-100 dark:border-slate-800 transition-all duration-300 relative z-10 w-full">
          <div class="flex items-center gap-3">
            <button class="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center hover:bg-primary/30 transition-colors flex-shrink-0">
              <span class="material-symbols-outlined text-sm font-bold">add</span>
            </button>
            <input 
              #taskInput
              [autofocus]="taskService.tasks().length === 0"
              type="text" 
              [(ngModel)]="newTaskTitle" 
              (keyup.enter)="addTask()" 
              placeholder="¿Qué tienes en mente? Crea una tarea..." 
              class="flex-1 min-w-[12.5rem] bg-transparent border-none focus:ring-0 text-slate-700 dark:text-slate-200 placeholder:text-slate-400 text-base outline-none font-medium">
          </div>
          <div class="pl-0 sm:pl-9 flex gap-3">
            <input type="text" [(ngModel)]="newTaskDescription" (keyup.enter)="addTask()" placeholder="Añadir descripción (opcional)..." class="flex-1 bg-transparent border-none focus:ring-0 text-slate-500 dark:text-slate-400 placeholder:text-slate-400/70 text-sm outline-none">
          </div>
          <div class="pl-0 sm:pl-9 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1 text-slate-400">
            <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
              <input type="date" [(ngModel)]="newTaskDueDate" class="text-xs px-2 py-1.5 rounded-md bg-slate-50 dark:bg-slate-800 border-none text-slate-500 dark:text-slate-400 cursor-pointer outline-none focus:ring-0 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors w-full sm:w-auto" aria-label="Fecha de vencimiento">
              <input type="time" [(ngModel)]="newTaskTime" class="text-xs px-2 py-1.5 rounded-md bg-slate-50 dark:bg-slate-800 border-none text-slate-500 dark:text-slate-400 cursor-pointer outline-none focus:ring-0 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors w-full sm:w-auto" aria-label="Hora (opcional)">
              
              <select [(ngModel)]="newTaskPriority" class="text-xs px-2 py-1.5 rounded-md bg-slate-50 dark:bg-slate-800 border-none text-slate-500 dark:text-slate-400 cursor-pointer outline-none focus:ring-0 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors w-full sm:w-auto">
                <option value="ALTA">Alta Prioridad</option>
                <option value="MEDIA">Media Prioridad</option>
                <option value="BAJA">Baja Prioridad</option>
              </select>
              <select [(ngModel)]="newTaskArea" class="text-xs px-2 py-1.5 rounded-md bg-slate-50 dark:bg-slate-800 border-none text-slate-500 dark:text-slate-400 cursor-pointer outline-none focus:ring-0 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors col-span-2 sm:col-span-1 w-full sm:w-auto">
                <option value="Proyectos">Proyectos</option>
                <option value="Reuniones">Reuniones</option>
                <option value="Finanzas">Finanzas</option>
                <option value="Educacion">Educación</option>
                <option value="Hogar">Hogar</option>
                <option value="Social">Social</option>
                <option value="Hobbies">Hobbies</option>
                <option value="Salud/Fitness">Salud/Fitness</option>
                <option value="Mindfulness">Mindfulness</option>
                <option value="Compras">Compras</option>
                <option value="Otros">Otros</option>
              </select>
            </div>
            <button (click)="addTask()" class="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:brightness-110 transition-all shadow-md shadow-primary/20 whitespace-nowrap w-full sm:w-auto sm:ml-auto">
              Añadir Tarea
            </button>
          </div>
        </div>
        </div> <!-- End of Fixed Top Section -->

        <!-- Scrollable Task Lists -->
        <div class="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:px-8 pb-32 sm:pb-8 flex flex-col gap-8 sm:gap-10">
          
          <!-- Section: Urgente e Importante -->
          @if (urgentTasks().length > 0) {
            <section>
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                  <div class="w-1.5 h-5 bg-orange-500 rounded-full"></div>
                  <h3 class="text-lg font-bold text-slate-900 dark:text-white">Urgente e Importante</h3>
                </div>
                <button (click)="taskService.markAllAsCompleted()" class="text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">Marcar todo como hecho</button>
              </div>
              
              <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
                @for (task of urgentTasks(); track task.id) {
                  <!-- Task Card -->
                  <div [class.opacity-60]="task.status === 'COMPLETADA'" class="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group flex flex-col gap-4">
                    @if (editingTaskId() === task.id) {
                      <div class="flex flex-col gap-3 w-full">
                        <input type="text" [(ngModel)]="editTaskTitle" placeholder="Título de la tarea" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none font-bold">
                        <textarea [(ngModel)]="editTaskDescription" placeholder="Descripción (opcional)" rows="2" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-500 dark:text-slate-400 focus:ring-2 focus:ring-primary/50 outline-none resize-none"></textarea>
                        <div class="flex flex-wrap gap-2">
                          <select [(ngModel)]="editTaskStatus" class="text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                            <option value="PENDIENTE">Pendiente</option>
                            <option value="EN_PROGRESO">En Progreso</option>
                            <option value="COMPLETADA">Completada</option>
                          </select>
                          <select [(ngModel)]="editTaskPriority" class="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                            <option value="ALTA">Alta</option>
                            <option value="MEDIA">Media</option>
                            <option value="BAJA">Baja</option>
                          </select>
                          <select [(ngModel)]="editTaskArea" class="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                            <option value="Proyectos">Proyectos</option>
                            <option value="Reuniones">Reuniones</option>
                            <option value="Finanzas">Finanzas</option>
                            <option value="Educacion">Educación</option>
                            <option value="Hogar">Hogar</option>
                            <option value="Social">Social</option>
                            <option value="Hobbies">Hobbies</option>
                            <option value="Salud/Fitness">Salud/Fitness</option>
                            <option value="Mindfulness">Mindfulness</option>
                            <option value="Compras">Compras</option>
                            <option value="Otros">Otros</option>
                          </select>
                          <input type="date" [(ngModel)]="editTaskDueDate" class="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                          <input type="time" [(ngModel)]="editTaskTime" class="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                        </div>
                        <div class="flex justify-end gap-2 mt-2">
                          <button (click)="cancelEdit()" class="px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancelar</button>
                          <button (click)="saveEdit()" class="px-3 py-1.5 text-xs font-bold text-white bg-primary hover:brightness-110 rounded-lg shadow-sm transition-all">Guardar</button>
                        </div>
                      </div>
                    } @else {
                      <div class="flex items-start justify-between gap-4">
                        <div class="flex items-center gap-3">
                          <button (click)="taskService.toggleTask(task.id)" 
                                  [class.bg-primary]="task.status === 'COMPLETADA'"
                                  [class.border-primary]="task.status === 'COMPLETADA'"
                                  [class.text-white]="task.status === 'COMPLETADA'"
                                  [class.bg-blue-50]="task.status === 'EN_PROGRESO'"
                                  [class.border-blue-400]="task.status === 'EN_PROGRESO'"
                                  [class.text-blue-500]="task.status === 'EN_PROGRESO'"
                                  class="w-6 h-6 rounded-full border-2 border-slate-300 dark:border-slate-600 transition-colors flex-shrink-0 mt-0.5 flex items-center justify-center hover:border-primary hover:bg-primary/10" aria-label="Cambiar estado">
                            <span class="material-symbols-outlined text-base font-bold">{{ getStatusIcon(task.status) }}</span>
                          </button>
                          <div class="flex gap-2 flex-wrap">
                            <span [ngClass]="getAreaClass(task.area)" class="px-2.5 py-1 rounded-md text-xs font-bold tracking-wide">{{ task.area }}</span>
                            <span [ngClass]="getPriorityClass(task.priority)" class="px-2.5 py-1 rounded-md text-xs font-bold tracking-wide">{{ task.priority }}</span>
                            @if (task.status === 'EN_PROGRESO') {
                              <span class="px-2.5 py-1 rounded-md text-xs font-bold tracking-wide bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">En Progreso</span>
                            }
                          </div>
                        </div>
                        @if (task.status !== 'COMPLETADA') {
                            <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button (click)="startEdit(task)" class="p-1.5 text-slate-400 hover:text-blue-500 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors" aria-label="Editar tarea"><span class="material-symbols-outlined text-lg">edit</span></button>
                              <button (click)="deleteTask(task.id)" class="p-1.5 text-slate-400 hover:text-red-500 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" aria-label="Eliminar tarea"><span class="material-symbols-outlined text-lg">delete</span></button>
                            </div>
                        }
                      </div>
                      
                      <div class="pl-9">
                        <h4 [class.line-through]="task.status === 'COMPLETADA'" [class.text-slate-400]="task.status === 'COMPLETADA'" [class.dark:text-slate-500]="task.status === 'COMPLETADA'" class="text-lg font-bold text-slate-900 dark:text-white mb-2 leading-tight transition-all">{{ task.title }}</h4>
                        @if (task.description) {
                          <p class="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{{ task.description }}</p>
                        }
                      </div>
                      
                      <div class="pl-9 flex items-center justify-between mt-auto pt-2">
                        <div class="flex flex-col gap-1">
                          @if (task.status === 'COMPLETADA') {
                            <div class="flex items-center gap-1.5 text-slate-400 text-xs font-medium">
                              <span class="material-symbols-outlined text-sm">done_all</span>
                              Completado
                            </div>
                          } @else if (task.dueDate) {
                            <div class="flex items-center gap-1.5 text-red-500 text-xs font-medium">
                              <span class="material-symbols-outlined text-sm">schedule</span>
                              Vence: {{ task.dueDate | date:'d MMM yyyy' }} {{ task.time ? task.time : '' }}
                            </div>
                          }
                          <span class="text-xs text-slate-400">Creado: {{ task.createdAt | date:'d MMM' }}</span>
                        </div>
                        @if (task.assignees.length > 0) {
                          <div class="flex -space-x-2">
                            @for (assignee of task.assignees; track assignee) {
                              <img [src]="assignee" class="w-7 h-7 rounded-full border-2 border-white dark:border-slate-900" alt="Assignee">
                            }
                          </div>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            </section>
          }

          <!-- Section: Más tarde hoy -->
          @if (otherTasks().length > 0) {
            <section>
              <div class="flex items-center gap-2 mb-4">
                <div class="w-1.5 h-5 bg-primary rounded-full"></div>
                <h3 class="text-lg font-bold text-slate-900 dark:text-white">Más tarde hoy</h3>
              </div>
              
              <div class="flex flex-col gap-3">
                @for (task of otherTasks(); track task.id) {
                  <!-- Compact Task -->
                  <div [class.opacity-60]="task.status === 'COMPLETADA'" class="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-center gap-4 group cursor-default">
                    @if (editingTaskId() === task.id) {
                      <div class="flex flex-col gap-3 w-full">
                        <input type="text" [(ngModel)]="editTaskTitle" placeholder="Título de la tarea" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none font-bold">
                        <textarea [(ngModel)]="editTaskDescription" placeholder="Descripción (opcional)" rows="2" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-500 dark:text-slate-400 focus:ring-2 focus:ring-primary/50 outline-none resize-none"></textarea>
                        <div class="flex flex-wrap gap-2">
                          <select [(ngModel)]="editTaskStatus" class="text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                            <option value="PENDIENTE">Pendiente</option>
                            <option value="EN_PROGRESO">En Progreso</option>
                            <option value="COMPLETADA">Completada</option>
                          </select>
                          <select [(ngModel)]="editTaskPriority" class="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                            <option value="ALTA">Alta</option>
                            <option value="MEDIA">Media</option>
                            <option value="BAJA">Baja</option>
                          </select>
                          <select [(ngModel)]="editTaskArea" class="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                            <option value="Proyectos">Proyectos</option>
                            <option value="Reuniones">Reuniones</option>
                            <option value="Finanzas">Finanzas</option>
                            <option value="Educacion">Educación</option>
                            <option value="Hogar">Hogar</option>
                            <option value="Social">Social</option>
                            <option value="Hobbies">Hobbies</option>
                            <option value="Salud/Fitness">Salud/Fitness</option>
                            <option value="Mindfulness">Mindfulness</option>
                            <option value="Compras">Compras</option>
                            <option value="Otros">Otros</option>
                          </select>
                          <input type="date" [(ngModel)]="editTaskDueDate" class="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                          <input type="time" [(ngModel)]="editTaskTime" class="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-300 outline-none">
                        </div>
                        <div class="flex justify-end gap-2 mt-2">
                          <button (click)="cancelEdit()" class="px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancelar</button>
                          <button (click)="saveEdit()" class="px-3 py-1.5 text-xs font-bold text-white bg-primary hover:brightness-110 rounded-lg shadow-sm transition-all">Guardar</button>
                        </div>
                      </div>
                    } @else {
                      <div class="flex items-center justify-between gap-4 w-full">
                        <div class="flex items-center gap-4 flex-1">
                          <button (click)="taskService.toggleTask(task.id)" 
                                  [class.bg-primary]="task.status === 'COMPLETADA'"
                                  [class.border-primary]="task.status === 'COMPLETADA'"
                                  [class.text-white]="task.status === 'COMPLETADA'"
                                  [class.bg-blue-50]="task.status === 'EN_PROGRESO'"
                                  [class.border-blue-400]="task.status === 'EN_PROGRESO'"
                                  [class.text-blue-500]="task.status === 'EN_PROGRESO'"
                                  class="w-6 h-6 rounded-full border-2 border-slate-300 dark:border-slate-600 transition-colors flex-shrink-0 flex items-center justify-center hover:border-primary hover:bg-primary/10" aria-label="Cambiar estado">
                            <span class="material-symbols-outlined text-base font-bold">{{ getStatusIcon(task.status) }}</span>
                          </button>
                          <div class="flex flex-col flex-1">
                            <h4 [class.line-through]="task.status === 'COMPLETADA'" [class.text-slate-400]="task.status === 'COMPLETADA'" [class.dark:text-slate-500]="task.status === 'COMPLETADA'" class="text-base font-bold text-slate-900 dark:text-white transition-all">{{ task.title }}</h4>
                            <div class="flex flex-wrap items-center gap-2 text-xs mt-1">
                              @if (task.dueDate) {
                                <span class="text-red-500 font-medium flex items-center gap-1"><span class="material-symbols-outlined text-xs">schedule</span> {{ task.dueDate | date:'d MMM' }} {{ task.time ? task.time : '' }}</span>
                              }
                              <span class="text-slate-400">Creado: {{ task.createdAt | date:'d MMM' }}</span>
                              <span [ngClass]="getPriorityTextClass(task.priority)" class="font-bold">PRIORIDAD {{ task.priority }}</span>
                              @if (task.status === 'EN_PROGRESO') {
                                <span class="font-bold text-blue-500">EN PROGRESO</span>
                              }
                            </div>
                          </div>
                        </div>
                        <div class="flex items-center gap-3">
                          <span [ngClass]="getAreaClass(task.area)" class="px-3 py-1 rounded-md text-xs font-bold tracking-wide hidden sm:block">{{ task.area }}</span>
                          @if (task.status !== 'COMPLETADA') {
                            <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button (click)="startEdit(task)" class="p-1.5 text-slate-400 hover:text-blue-500 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors" aria-label="Editar tarea"><span class="material-symbols-outlined text-lg">edit</span></button>
                              <button (click)="deleteTask(task.id)" class="p-1.5 text-slate-400 hover:text-red-500 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" aria-label="Eliminar tarea"><span class="material-symbols-outlined text-lg">delete</span></button>
                            </div>
                          }
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            </section>
          }

          @if (taskService.tasks().length === 0) {
            <!-- Welcome Empty State (Global) -->
            <div class="text-center py-16 px-4 flex flex-col items-center justify-center animate-fade-in">
              <div class="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                <span class="material-symbols-outlined text-5xl text-primary">psychiatry</span>
              </div>
              <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-2">¡Bienvenido a Momentum!</h3>
              <p class="text-sm text-slate-500 dark:text-slate-400 font-medium max-w-sm">No se encontraron tareas. ¡Empieza creando una arriba!</p>
            </div>
          } @else if (urgentTasks().length === 0 && otherTasks().length === 0) {
            <!-- Filters Empty State -->
            <div class="text-center py-12">
              <span class="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-700 mb-4">task</span>
              <p class="text-slate-500 dark:text-slate-400 font-medium">No se encontraron tareas con los filtros actuales.</p>
            </div>
          }

        </div> <!-- End of Task Lists container -->
      </div> <!-- End of overflow-y-auto scrolling container -->

      <!-- Right Sidebar (Activity & Deadlines) -->
      <div 
        [class.w-80]="!menuService.isRightSidebarCollapsed()"
        [class.w-0]="menuService.isRightSidebarCollapsed()"
        [class.border-l]="!menuService.isRightSidebarCollapsed()"
        class="hidden lg:flex flex-col border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-background-dark/50 transition-all duration-300 relative shrink-0">
        
        <!-- Collapse Toggle Button (Glassmorphism) -->
        <button 
          (click)="menuService.toggleRightSidebar()" 
          class="absolute -left-3 top-8 w-6 h-6 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-full border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center text-slate-500 hover:text-primary transition-colors cursor-pointer z-50"
          [title]="menuService.isRightSidebarCollapsed() ? 'Ver resumen' : 'Ocultar resumen'">
          <span class="material-symbols-outlined text-sm">{{ menuService.isRightSidebarCollapsed() ? 'chevron_left' : 'chevron_right' }}</span>
        </button>

        <div class="flex-1 overflow-y-auto overflow-x-hidden transition-all duration-300 flex flex-col"
             [class.p-8]="!menuService.isRightSidebarCollapsed()"
             [class.p-0]="menuService.isRightSidebarCollapsed()"
             [class.opacity-100]="!menuService.isRightSidebarCollapsed()"
             [class.opacity-0]="menuService.isRightSidebarCollapsed()">
          
          <div class="w-64 flex flex-col h-full">
          <!-- Activity Summary -->
          <div class="mb-10">
            <h3 class="text-xs font-bold text-slate-400 tracking-wider uppercase mb-4">Resumen de Actividad</h3>
            <div class="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-6">
              <div class="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
                <svg class="w-full h-full transform -rotate-90">
                  <circle cx="40" cy="40" r="32" stroke="currentColor" stroke-width="6" fill="transparent" class="text-slate-100 dark:text-slate-800" />
                  <circle cx="40" cy="40" r="32" stroke="currentColor" stroke-width="6" fill="transparent" stroke-dasharray="201" [style.stroke-dashoffset]="201 - (201 * progressPercentage() / 100)" class="text-primary transition-all duration-1000 ease-out" stroke-linecap="round" />
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center">
                  <span class="text-xl font-bold text-slate-900 dark:text-white">{{ progressPercentage() }}%</span>
                </div>
              </div>
              <div class="flex flex-col">
                <span class="text-sm font-bold text-slate-900 dark:text-white">Progreso Semanal</span>
                <span class="text-[11px] text-slate-500 font-medium mt-1 leading-tight">{{ taskService.priorityBreakdown() }}</span>
              </div>
            </div>
          </div>

          <!-- Upcoming Deadlines -->
          <div class="mb-10 h-full flex flex-col">
            <h3 class="text-xs font-bold text-slate-400 tracking-wider uppercase mb-4">Próximos Plazos</h3>
            <div class="flex flex-col gap-6">
              @for (task of taskService.upcomingDeadlines(); track task.id) {
                <div class="flex gap-4 group/deadline cursor-pointer" (click)="!menuService.isOpen()">
                  <div class="flex flex-col items-center text-primary pt-0.5">
                    <span class="text-xs font-bold uppercase">{{ task.dueDate | date:'MMM' }}</span>
                    <span class="text-xl font-bold leading-none">{{ task.dueDate | date:'dd' }}</span>
                  </div>
                  <div class="flex flex-col break-words min-w-0 pr-2 pb-2 border-b border-slate-100 dark:border-slate-800/50 w-full group-hover/deadline:border-primary/50 transition-colors">
                    <div class="flex items-start justify-between gap-2">
                       <span class="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 leading-tight">{{ task.title }}</span>
                       @if (isUrgent(task)) {
                          <span class="w-2 h-2 rounded-full bg-red-500 shadow-sm shadow-red-500/50 animate-pulse mt-1 flex-shrink-0"></span>
                       }
                    </div>
                    <span class="text-xs font-medium text-slate-500 mt-1">
                      {{ task.time ? task.time : 'Todo el día' }} • {{ task.area }}
                    </span>
                  </div>
                </div>
              } @empty {
                <div class="flex flex-col items-center justify-center text-center p-6 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                  <span class="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 mb-2">hotel_class</span>
                  <span class="text-sm font-bold text-slate-600 dark:text-slate-400">¡Todo despejado por ahora!</span>
                  <span class="text-xs text-slate-500 mt-1">Sigue así.</span>
                </div>
              }
            </div>
          </div>

          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent {
  taskService = inject(TaskService);
  menuService = inject(MenuService);
  themeService = inject(ThemeService);
  // Force HMR Refresh

  // New Task Form
  newTaskTitle = signal('');
  newTaskDescription = signal('');
  newTaskPriority = signal<Priority>('MEDIA');
  newTaskArea = signal<Area>('Otros');
  newTaskDueDate = signal<string>('');
  newTaskTime = signal<string>('');

  // Edit Task Form
  editingTaskId = signal<string | null>(null);
  editTaskTitle = signal('');
  editTaskDescription = signal('');
  editTaskPriority = signal<Priority>('MEDIA');
  editTaskArea = signal<Area>('Otros');
  editTaskDueDate = signal<string>('');
  editTaskTime = signal<string>('');
  editTaskStatus = signal<Status>('PENDIENTE');

  // Filters
  searchQuery = signal('');
  filterPriority = signal<string>('');
  filterArea = signal<string>('');
  filterStatus = signal<string>('');
  filterDate = signal<string>('');

  filteredTasks = computed(() => {
    let tasks = this.taskService.tasks();

    const search = this.searchQuery().toLowerCase();
    if (search) {
      tasks = tasks.filter(t => t.title.toLowerCase().includes(search) || t.description?.toLowerCase().includes(search));
    }

    const priority = this.filterPriority();
    if (priority) {
      tasks = tasks.filter(t => t.priority === priority);
    }

    const area = this.filterArea();
    if (area) {
      tasks = tasks.filter(t => t.area === area);
    }

    const status = this.filterStatus();
    if (status) {
      tasks = tasks.filter(t => t.status === status);
    }

    const date = this.filterDate();
    if (date) {
      // Compare YYYY-MM-DD
      tasks = tasks.filter(t => {
        if (!t.dueDate) return false;
        const taskDateStr = t.dueDate.toISOString().split('T')[0];
        return taskDateStr === date;
      });
    }

    return tasks;
  });

  urgentTasks = computed(() => {
    return this.filteredTasks().filter(t => t.priority === 'ALTA' && t.status !== 'COMPLETADA');
  });

  otherTasks = computed(() => {
    return this.filteredTasks().filter(t => !(t.priority === 'ALTA' && t.status !== 'COMPLETADA'));
  });

  progressPercentage = computed(() => {
    const tasks = this.filteredTasks();
    if (tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.status === 'COMPLETADA').length;
    return Math.round((completed / tasks.length) * 100);
  });

  addTask() {
    if (!this.newTaskTitle().trim()) return;
    let dueDate: Date | null = null;
    let time: string | undefined = undefined;
    if (this.newTaskDueDate()) {
      dueDate = new Date(this.newTaskDueDate() + 'T12:00:00');
    }
    if (this.newTaskTime()) {
      time = this.newTaskTime();
    }
    this.taskService.addTask(
      this.newTaskTitle(), 
      this.newTaskDescription(), 
      this.newTaskPriority(), 
      this.newTaskArea(), 
      dueDate, 
      time
    );

    this.newTaskTitle.set('');
    this.newTaskDescription.set('');
    // Reset defaults
    this.newTaskPriority.set('MEDIA');
    this.newTaskArea.set('Otros');
    this.newTaskDueDate.set('');
    this.newTaskTime.set('');
  }

  deleteTask(id: string) {
    this.taskService.deleteTask(id);
  }

  startEdit(task: Task) {
    this.editingTaskId.set(task.id);
    this.editTaskTitle.set(task.title);
    this.editTaskDescription.set(task.description || '');
    this.editTaskPriority.set(task.priority);
    this.editTaskArea.set(task.area);
    this.editTaskStatus.set(task.status);
    this.editTaskDueDate.set(task.dueDate ? task.dueDate.toISOString().split('T')[0] : '');
    this.editTaskTime.set(task.time || '');
  }

  cancelEdit() {
    this.editingTaskId.set(null);
  }

  saveEdit() {
    const id = this.editingTaskId();
    if (!id || !this.editTaskTitle().trim()) return;

    let dueDate: Date | null = null;
    let time: string | undefined = undefined;
    if (this.editTaskDueDate()) {
      dueDate = new Date(this.editTaskDueDate() + 'T12:00:00');
    }
    if (this.editTaskTime()) {
      time = this.editTaskTime();
    }

    this.taskService.updateTask(id, {
      title: this.editTaskTitle(),
      description: this.editTaskDescription(),
      priority: this.editTaskPriority(),
      area: this.editTaskArea(),
      status: this.editTaskStatus(),
      dueDate: dueDate,
      time: time
    });

    this.editingTaskId.set(null);
  }

  clearFilters() {
    this.searchQuery.set('');
    this.filterPriority.set('');
    this.filterArea.set('');
    this.filterStatus.set('');
    this.filterDate.set('');
  }

  getAreaClass(area: Area): string {
    switch (area) {
      case 'Proyectos': return 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400';
      case 'Reuniones': return 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400';
      case 'Finanzas': return 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400';
      case 'Educacion': return 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400';
      case 'Hogar': return 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400';
      case 'Social': return 'bg-pink-50 dark:bg-pink-900/20 text-pink-600 dark:text-pink-400';
      case 'Hobbies': return 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400';
      case 'Salud/Fitness': return 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400';
      case 'Mindfulness': return 'bg-cyan-50 dark:bg-cyan-900/20 text-cyan-600 dark:text-cyan-400';
      case 'Compras': return 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400';
      case 'Otros': return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
    }
  }

  getPriorityClass(priority: Priority): string {
    switch (priority) {
      case 'ALTA': return 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400';
      case 'MEDIA': return 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400';
      case 'BAJA': return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
    }
  }

  getPriorityTextClass(priority: Priority): string {
    switch (priority) {
      case 'ALTA': return 'text-red-500';
      case 'MEDIA': return 'text-orange-500';
      case 'BAJA': return 'text-slate-500';
      default: return 'text-slate-500';
    }
  }

  getStatusIcon(status: Status): string {
    switch (status) {
      case 'COMPLETADA': return 'check_circle';
      case 'EN_PROGRESO': return 'pending';
      case 'PENDIENTE': return 'radio_button_unchecked';
      default: return 'radio_button_unchecked';
    }
  }

  getStatusColor(status: Status): string {
    switch (status) {
      case 'COMPLETADA': return 'text-emerald-500';
      case 'EN_PROGRESO': return 'text-blue-500';
      case 'PENDIENTE': return 'text-slate-400';
      default: return 'text-slate-400';
    }
  }

  isUrgent(task: Task): boolean {
    if (!task.dueDate || !task.time) return false;
    
    const now = new Date();
    const [hours, minutes] = task.time.split(':').map(Number);
    const exactDate = new Date(task.dueDate);
    exactDate.setHours(hours, minutes, 0, 0);
    
    const diffMs = exactDate.getTime() - now.getTime();
    const diffMins = diffMs / (1000 * 60);
    
    // Urgent if within next 60 minutes
    return diffMins > 0 && diffMins <= 60;
  }
}
