import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { ThemeService } from './theme.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet, SidebarComponent],
  template: `
    <div class="flex h-screen w-full overflow-hidden bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 font-sans selection:bg-primary/30">
      <app-sidebar class="absolute inset-y-0 left-0 z-50 md:relative h-full"></app-sidebar>
      
      <main class="flex-1 relative overflow-hidden flex flex-col w-full max-w-full">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
})
export class App {
  themeService = inject(ThemeService);
}
