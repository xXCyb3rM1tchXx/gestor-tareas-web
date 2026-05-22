import { Injectable, signal, computed, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private platformId = inject(PLATFORM_ID);
  
  notifications = signal<AppNotification[]>([]);
  isShaking = signal(false);

  unreadCount = computed(() => this.notifications().filter(n => !n.isRead).length);
  recent = computed(() => this.notifications().slice(0, 5));

  private audioCtx: AudioContext | null = null;
  notifiedUrgentTasks = new Set<string>();

  constructor() {
    this.load();

    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
         localStorage.setItem('momentum_notifications', JSON.stringify(this.notifications()));
      }
    });
  }

  addNotification(title: string, message: string, type: NotificationType) {
    const newNotif: AppNotification = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      message,
      type,
      isRead: false,
      timestamp: new Date()
    };

    if (type === 'error' || type === 'warning') {
      this.playPopSound();
    }

    this.notifications.update(n => [newNotif, ...n]);
    
    // Trigger shake
    this.isShaking.set(true);
    setTimeout(() => this.isShaking.set(false), 500);
  }

  markAllAsRead() {
    this.notifications.update(ns => ns.map(n => ({...n, isRead: true})));
  }

  private load() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('momentum_notifications');
      if (saved) {
        try {
           const parsed = JSON.parse(saved);
           const revived = parsed.map((n: any) => ({
             ...n,
             timestamp: new Date(n.timestamp)
           }));
           this.notifications.set(revived);
        } catch(e) {}
      }
    }
  }

  private playPopSound() {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (this.audioCtx!.state === 'suspended') {
        this.audioCtx!.resume();
      }
      const osc = this.audioCtx!.createOscillator();
      const gainNode = this.audioCtx!.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(this.audioCtx!.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.audioCtx!.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, this.audioCtx!.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.5, this.audioCtx!.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx!.currentTime + 0.1);
      
      osc.start(this.audioCtx!.currentTime);
      osc.stop(this.audioCtx!.currentTime + 0.1);
    } catch(e) {
      console.warn("AudioContext not supported or blocked by browser policies.");
    }
  }
}
