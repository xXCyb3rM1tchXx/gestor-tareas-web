import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  private platformId = inject(PLATFORM_ID);
  notificationService = inject(NotificationService);

  firstName = signal('Nuevo');
  lastName = signal('Usuario');
  avatarUrl = signal('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2394a3b8"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>');

  fullName = computed(() => `${this.firstName()} ${this.lastName()}`);

  constructor() {
    this.loadProfile();
  }

  loadProfile() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('userProfile');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          this.firstName.set(parsed.firstName || 'Nuevo');
          this.lastName.set(parsed.lastName || 'Usuario');
          this.avatarUrl.set(parsed.avatarUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2394a3b8"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>');
        } catch (e) {
          console.error('Error parsing user profile from local storage', e);
        }
      }
    }
  }

  saveProfile() {
    if (isPlatformBrowser(this.platformId)) {
      const profile = {
        firstName: this.firstName(),
        lastName: this.lastName(),
        avatarUrl: this.avatarUrl()
      };
      localStorage.setItem('userProfile', JSON.stringify(profile));
    }
    this.notificationService.addNotification('Perfil Actualizado', 'Perfil actualizado con éxito.', 'success');
  }

  updateProfile(first: string, last: string, avatar: string) {
    this.firstName.set(first);
    this.lastName.set(last);
    this.avatarUrl.set(avatar);
    this.saveProfile();
  }
}
