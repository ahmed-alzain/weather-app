import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

/**
 * نقطة بداية التطبيق
 * يتم تشغيل التطبيق الرئيسي مع الإعدادات المحددة
 */
bootstrapApplication(App, appConfig)
  .catch((err) => console.error('خطأ في تشغيل التطبيق:', err));
