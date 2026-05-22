import { Component, EventEmitter, Output, signal, computed, HostListener } from '@angular/core';

@Component({
  selector: 'app-calendar-modal',
  standalone: true,
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-[fade-in_0.2s_ease-out]" (click)="close.emit()">
      <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 dark:border-slate-800 animate-[slide-up_0.2s_ease-out] flex flex-col" (click)="$event.stopPropagation()">
        
        <!-- Header -->
        <div class="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button (click)="viewMode() === 'days' ? changeMonth(-1) : changeDecade(-1)" class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
            <span class="material-symbols-outlined text-sm">chevron_left</span>
          </button>
          
          <button (click)="toggleViewMode()" class="text-lg font-bold text-slate-900 dark:text-white hover:text-primary transition-colors">
            @if (viewMode() === 'days') {
              {{ monthName() }} {{ currentYear() }}
            } @else {
              {{ startDecadeYear() }} - {{ endDecadeYear() }}
            }
          </button>
          
          <button (click)="viewMode() === 'days' ? changeMonth(1) : changeDecade(1)" class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
            <span class="material-symbols-outlined text-sm">chevron_right</span>
          </button>
        </div>

        <!-- Body -->
        <div class="p-6">
          @if (viewMode() === 'days') {
            <!-- Days header -->
            <div class="grid grid-cols-7 mb-4">
              @for (day of weekDays; track day) {
                <div class="text-center text-xs font-semibold text-slate-400">{{ day }}</div>
              }
            </div>

            <!-- Days grid -->
            <div class="grid grid-cols-7 gap-y-2 gap-x-1">
              @for (day of daysInMonth(); track $index) {
                <button 
                  (click)="day.isCurrentMonth && selectDate(day.date)"
                  [disabled]="!day.isCurrentMonth"
                  [class.text-slate-300]="!day.isCurrentMonth"
                  [class.dark:text-slate-600]="!day.isCurrentMonth"
                  [class.text-slate-700]="day.isCurrentMonth && !day.isToday"
                  [class.dark:text-slate-200]="day.isCurrentMonth && !day.isToday"
                  [class.bg-primary]="day.isToday"
                  [class.text-white]="day.isToday"
                  [class.shadow-md]="day.isToday"
                  [class.shadow-primary/30]="day.isToday"
                  [class.font-bold]="day.isToday"
                  [class.hover:bg-slate-100]="day.isCurrentMonth && !day.isToday"
                  [class.dark:hover:bg-slate-800]="day.isCurrentMonth && !day.isToday"
                  class="h-10 w-full rounded-full flex items-center justify-center text-sm transition-all focus:outline-none">
                  {{ day.dayNumber }}
                </button>
              }
            </div>
          } @else {
            <!-- Years grid -->
            <div class="grid grid-cols-3 gap-3">
              @for (year of yearsInDecade(); track year) {
                <button 
                  (click)="selectYear(year)"
                  [class.bg-primary]="year === currentYear()"
                  [class.text-white]="year === currentYear()"
                  [class.shadow-md]="year === currentYear()"
                  [class.shadow-primary/30]="year === currentYear()"
                  [class.text-slate-700]="year !== currentYear()"
                  [class.dark:text-slate-200]="year !== currentYear()"
                  [class.hover:bg-slate-100]="year !== currentYear()"
                  [class.dark:hover:bg-slate-800]="year !== currentYear()"
                  class="py-3 rounded-xl text-sm font-semibold transition-all">
                  {{ year }}
                </button>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class CalendarModalComponent {
  @Output() close = new EventEmitter<void>();

  today = new Date();
  
  currentDate = signal(new Date(this.today.getFullYear(), this.today.getMonth(), 1));
  viewMode = signal<'days' | 'years'>('days');

  weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  currentYear = computed(() => this.currentDate().getFullYear());
  currentMonthIndex = computed(() => this.currentDate().getMonth());
  
  monthName = computed(() => {
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return months[this.currentMonthIndex()];
  });

  startDecadeYear = computed(() => Math.floor(this.currentYear() / 10) * 10);
  endDecadeYear = computed(() => this.startDecadeYear() + 9);

  yearsInDecade = computed(() => {
    const start = this.startDecadeYear();
    return Array.from({length: 12}, (_, i) => start - 1 + i);
  });

  daysInMonth = computed(() => {
    const year = this.currentYear();
    const month = this.currentMonthIndex();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    
    // adjust to make monday first day of week (1=monday, 0=sunday)
    let firstDayOfWeek = firstDayOfMonth.getDay() || 7; 
    
    const days = [];
    
    // Previous month days
    const prevMonthDays = firstDayOfWeek - 1;
    for (let i = prevMonthDays - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month, -i),
        dayNumber: new Date(year, month, -i).getDate(),
        isCurrentMonth: false,
        isToday: false
      });
    }
    
    // Current month days
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
        const d = new Date(year, month, i);
        days.push({
            date: d,
            dayNumber: i,
            isCurrentMonth: true,
            isToday: d.toDateString() === this.today.toDateString()
        });
    }
    
    // Next month days to strictly fill 6 rows (42 days)
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
        days.push({
            date: new Date(year, month + 1, i),
            dayNumber: i,
            isCurrentMonth: false,
            isToday: false
        });
    }
    
    return days;
  });

  @HostListener('document:keydown.escape')
  onEscape() {
    this.close.emit();
  }

  changeMonth(delta: number) {
    const current = this.currentDate();
    this.currentDate.set(new Date(current.getFullYear(), current.getMonth() + delta, 1));
  }

  changeDecade(delta: number) {
    const current = this.currentDate();
    this.currentDate.set(new Date(current.getFullYear() + (delta * 10), current.getMonth(), 1));
  }

  toggleViewMode() {
    this.viewMode.set(this.viewMode() === 'days' ? 'years' : 'days');
  }

  selectYear(year: number) {
    const current = this.currentDate();
    this.currentDate.set(new Date(year, current.getMonth(), 1));
    this.viewMode.set('days');
  }

  selectDate(date: Date) {
    // optional logic when a specific date is selected
  }
}
