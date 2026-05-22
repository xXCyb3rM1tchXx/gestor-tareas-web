import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MenuService {
  // Mobile overlay sidebar state
  isOpen = signal(false);
  
  // Desktop sidebars collapse state
  isLeftSidebarCollapsed = signal(false);
  isRightSidebarCollapsed = signal(false);

  toggle() {
    this.isOpen.update(v => !v);
  }

  close() {
    this.isOpen.set(false);
  }
  
  toggleLeftSidebar() {
    this.isLeftSidebarCollapsed.update(v => !v);
  }
  
  toggleRightSidebar() {
    this.isRightSidebarCollapsed.update(v => !v);
  }
}
