import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from './theme.service';
import { UserService } from './user.service';
import { MenuService } from './menu.service';
import { CalendarModalComponent } from './calendar-modal.component';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, CalendarModalComponent],
  template: `
    <!-- Overlay for mobile -->
    @if (menuService.isOpen()) {
      <div class="fixed inset-0 bg-slate-900/50 z-30 md:hidden backdrop-blur-sm transition-opacity" (click)="menuService.close()"></div>
    }

    <!-- Calendar Modal -->
    @if (isCalendarOpen()) {
      <app-calendar-modal (close)="isCalendarOpen.set(false)" />
    }
    
    <aside 
      [class.translate-x-0]="menuService.isOpen()"
      [class.-translate-x-full]="!menuService.isOpen()"
      [class.w-64]="!menuService.isLeftSidebarCollapsed()"
      [class.lg:w-80]="!menuService.isLeftSidebarCollapsed()"
      [class.w-20]="menuService.isLeftSidebarCollapsed()"
      class="fixed md:relative inset-y-0 left-0 z-40 h-full flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-background-dark flex-shrink-0 transition-[transform,width] md:transition-[width] duration-300 md:translate-x-0 group/sidebar">
      
      <!-- Collapse Toggle Button (Glassmorphism) -->
      <button 
        (click)="menuService.toggleLeftSidebar()" 
        class="hidden md:flex absolute -right-3 top-8 w-6 h-6 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-full border border-slate-200 dark:border-slate-700 shadow-sm items-center justify-center text-slate-500 hover:text-primary transition-colors cursor-pointer z-50 self-center"
        [title]="menuService.isLeftSidebarCollapsed() ? 'Expandir menú' : 'Colapsar menú'">
        <span class="material-symbols-outlined text-sm">{{ menuService.isLeftSidebarCollapsed() ? 'chevron_right' : 'chevron_left' }}</span>
      </button>

      <div class="flex flex-col h-full p-4 lg:p-6 justify-between overflow-y-auto">
        <div class="flex flex-col gap-8">
          <!-- Logo Section -->
          <div class="flex items-center justify-between gap-3" [class.justify-center]="menuService.isLeftSidebarCollapsed()">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-sm flex-shrink-0">
                <span class="material-symbols-outlined">task_alt</span>
              </div>
              @if (!menuService.isLeftSidebarCollapsed()) {
                <div class="flex flex-col whitespace-nowrap overflow-hidden transition-all">
                  <h1 class="text-lg font-bold leading-tight text-slate-900 dark:text-white">Momentum</h1>
                  <p class="text-primary text-xs font-medium">Gestión de Tareas</p>
                </div>
              }
            </div>
            <!-- Close button for mobile -->
            <button (click)="menuService.close()" class="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <!-- Navigation Links -->
          <nav class="flex flex-col gap-2">
            <a routerLink="/dashboard" (click)="menuService.close()" routerLinkActive="bg-primary/10 text-primary dark:bg-primary/20" [routerLinkActiveOptions]="{exact: true}" [class.justify-center]="menuService.isLeftSidebarCollapsed()" [title]="menuService.isLeftSidebarCollapsed() ? 'Panel' : ''" class="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300 transition-colors group">
              <span class="material-symbols-outlined text-slate-400 group-[.active]:text-primary flex-shrink-0">dashboard</span>
              @if (!menuService.isLeftSidebarCollapsed()) { <span class="text-sm font-medium whitespace-nowrap">Panel</span> }
            </a>
            <button (click)="openCalendar()" [class.justify-center]="menuService.isLeftSidebarCollapsed()" [title]="menuService.isLeftSidebarCollapsed() ? 'Calendario' : ''" class="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300 transition-colors group cursor-pointer text-left w-full">
              <span class="material-symbols-outlined text-slate-400 group-hover:text-primary flex-shrink-0">calendar_month</span>
              @if (!menuService.isLeftSidebarCollapsed()) { <span class="text-sm font-medium whitespace-nowrap">Calendario</span> }
            </button>
          </nav>
        </div>

        <div class="flex flex-col gap-4">
          <!-- User Profile (Settings Link) -->
          <a routerLink="/settings" (click)="menuService.close()" title="Ver Configuración" [class.justify-center]="menuService.isLeftSidebarCollapsed()" class="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/50 cursor-pointer transition-all hover:shadow-sm hover:-translate-y-0.5 -ml-2 -mr-2 bg-white dark:bg-background-dark border border-transparent hover:border-slate-200 dark:hover:border-slate-700 group/avatar">
            <img [src]="userService.avatarUrl()" [alt]="userService.fullName()" class="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-slate-700 shadow-sm flex-shrink-0 group-hover/avatar:ring-2 group-hover/avatar:ring-primary transition-all">
            @if (!menuService.isLeftSidebarCollapsed()) {
              <div class="flex flex-col flex-1 overflow-hidden">
                <span class="text-sm font-bold text-slate-900 dark:text-white truncate group-hover/avatar:text-primary transition-colors">{{ userService.fullName() }}</span>
                <span class="text-xs text-slate-500 dark:text-slate-400 group-hover/avatar:text-primary/70 transition-colors">Configuración de Perfil</span>
              </div>
            }
          </a>

          <!-- Motivational Quote -->
          @if (!menuService.isLeftSidebarCollapsed() && randomQuote()) {
            <div class="w-full pt-4 pb-2 px-2 text-center animate-[fade-in_0.5s_ease-out]">
              <p class="text-[10px] font-medium italic text-slate-400 dark:text-slate-500 leading-relaxed tracking-wide">
                "{{ randomQuote() }}"
              </p>
            </div>
          }
        </div>
      </div>
    </aside>
  `
})
export class SidebarComponent {
  themeService = inject(ThemeService);
  userService = inject(UserService);
  menuService = inject(MenuService);
  
  isCalendarOpen = signal(false);
  randomQuote = signal('');

  constructor() {
    this.loadQuote();
  }

  loadQuote() {
    fetch('quotes.json')
      .then(res => res.json())
      .then(quotes => {
        if (quotes && quotes.length > 0) {
          const randomIndex = Math.floor(Math.random() * quotes.length);
          this.randomQuote.set(quotes[randomIndex]);
        }
      })
      .catch(e => console.error('Failed to load quotes.json:', e));
  }

  openCalendar() {
    this.isCalendarOpen.set(true);
    if(window.innerWidth < 768) {
      this.menuService.close();
    }
  }
}

