import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from './user.service';

@Component({
  selector: 'app-settings',
  imports: [FormsModule],
  template: `
    <div class="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-8 md:p-12 transition-colors duration-300 h-[100vh]">
      <div class="max-w-4xl mx-auto pb-8">
        <header class="mb-10">
          <h2 class="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Configuración</h2>
          <p class="text-slate-500 dark:text-slate-400 mt-2 text-base">Administra tu cuenta y preferencias de suscripción.</p>
        </header>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300 relative">
          <div class="p-6 md:p-8 border-b border-slate-200 dark:border-slate-800">
            <h3 class="text-xl font-bold text-slate-900 dark:text-white">Perfil de Usuario</h3>
          </div>
          
          <form class="p-6 md:p-8 pb-[50px] space-y-10" (ngSubmit)="saveChanges()">
            <!-- Avatar Upload -->
            <div class="flex flex-col md:flex-row items-center gap-8">
              <div class="relative group cursor-pointer shrink-0">
                <div class="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/20 bg-slate-100 dark:bg-slate-800">
                  <img alt="Perfil" class="w-full h-full object-cover" [src]="userService.avatarUrl()"/>
                </div>
                <button class="absolute bottom-0 right-0 p-2 bg-primary text-slate-900 rounded-full shadow-lg hover:scale-105 transition-transform" type="button">
                  <span class="material-symbols-outlined text-lg">photo_camera</span>
                </button>
              </div>
              <div class="flex flex-col gap-2 w-full">
                <label for="avatarUrl" class="text-sm font-semibold text-slate-700 dark:text-slate-300">URL de Foto de Perfil</label>
                <input id="avatarUrl" name="avatarUrl" [(ngModel)]="userService.avatarUrl" class="w-full h-10 px-4 rounded-xl bg-background-light dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-sm text-slate-900 dark:text-white placeholder:text-slate-400" placeholder="https://..." type="text"/>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Pega una URL de imagen para actualizar tu avatar.</p>
              </div>
            </div>

            <!-- Basic Info Fields -->
            <div class="flex flex-wrap gap-6">
              <div class="flex flex-col gap-2 flex-1 min-w-[250px]">
                <label for="nombre" class="text-sm font-semibold text-slate-700 dark:text-slate-300">Nombre</label>
                <input id="nombre" name="nombre" [(ngModel)]="userService.firstName" class="w-full h-14 px-4 rounded-xl bg-background-light dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-base text-slate-900 dark:text-white placeholder:text-slate-400" placeholder="Ej. Juan" type="text"/>
              </div>
              <div class="flex flex-col gap-2 flex-1 min-w-[250px]">
                <label for="apellidos" class="text-sm font-semibold text-slate-700 dark:text-slate-300">Apellidos</label>
                <input id="apellidos" name="apellidos" [(ngModel)]="userService.lastName" class="w-full h-14 px-4 rounded-xl bg-background-light dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-base text-slate-900 dark:text-white placeholder:text-slate-400" placeholder="Ej. Pérez" type="text"/>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="sticky bottom-0 z-10 p-4 -mx-6 -mb-8 md:-mx-8 md:-mb-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex justify-end gap-4 rounded-b-2xl">
              <button type="button" (click)="resetForm()" class="px-8 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Cancelar</button>
              <button type="submit" 
                [class]="saveSuccess() ? 'px-10 py-3 rounded-xl bg-green-500 text-white text-sm font-bold shadow-lg transition-all' : 'px-10 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:brightness-110 shadow-lg shadow-primary/20 transition-all'">
                {{ saveSuccess() ? '¡Guardado!' : 'Guardar Cambios' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    @if (saveSuccess()) {
      <div class="fixed bottom-10 right-10 bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl font-bold flex items-center gap-3 z-50 animate-bounce">
        <span class="material-symbols-outlined">check_circle</span>
        ¡Perfil actualizado con éxito!
      </div>
    }
  `
})
export class SettingsComponent {
  userService = inject(UserService);
  
  saveSuccess = signal(false);

  resetForm() {
    this.userService.loadProfile();
  }

  saveChanges() {
    this.userService.saveProfile();
    this.saveSuccess.set(true);
    setTimeout(() => {
      this.saveSuccess.set(false);
    }, 3000);
  }
}
