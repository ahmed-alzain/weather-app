import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

/**
 * إعدادات التطبيق الرئيسية
 * يحتوي على مزودي الخدمات الأساسية مثل الراوتر وHTTP Client
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes), // مزود الراوتر للتنقل بين الصفحات
    provideHttpClient() // مزود HTTP Client للتعامل مع API
  ]
};