import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Weather } from './weather';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  // خصائص التطبيق الأساسية
  title = 'تطبيق الطقس';
  cityName: string = '';
  weatherData: any = null;
  isLoading: boolean = false;
  error: string | null = null;
  isDarkMode: boolean = false;

  constructor(private weatherService: Weather) {
    // استرجاع تفضيل المستخدم للوضع الليلي من التخزين المحلي
    this.loadUserPreferences();
  }

  ngOnInit() {
    // تحميل الصور الخلفية عند بدء التطبيق
    this.initializeBackgroundImages();
  }

  /**
   * تحميل الصور الخلفية مسبقاً لتحسين الأداء
   * وتطبيق الصورة المناسبة حسب الوضع الحالي
   */
  private initializeBackgroundImages() {
    const dayImage = new Image();
    const nightImage = new Image();
    
    // تحديد مسارات الصور
    dayImage.src = '/assets/day-sky.jpg';
    nightImage.src = '/assets/night-sky.jpg';
    
    // معالجة نجاح تحميل صورة النهار
    dayImage.onload = () => {
      if (!this.isDarkMode) {
        this.applyDayBackground(dayImage.src);
      }
    };
    
    // معالجة فشل تحميل صورة النهار
    dayImage.onerror = () => {
      if (!this.isDarkMode) {
        this.applyFallbackDayBackground();
      }
    };
    
    // معالجة نجاح تحميل صورة الليل
    nightImage.onload = () => {
      if (this.isDarkMode) {
        this.applyNightBackground(nightImage.src);
      }
    };
    
    // معالجة فشل تحميل صورة الليل
    nightImage.onerror = () => {
      if (this.isDarkMode) {
        this.applyFallbackNightBackground();
      }
    };
  }

  /**
   * تطبيق خلفية النهار
   */
  private applyDayBackground(imageSrc: string) {
    document.body.style.backgroundImage = `url("${imageSrc}")`;
    this.setBackgroundProperties();
  }

  /**
   * تطبيق خلفية الليل
   */
  private applyNightBackground(imageSrc: string) {
    document.body.style.backgroundImage = `url("${imageSrc}")`;
    this.setBackgroundProperties();
  }

  /**
   * تطبيق خلفية بديلة للنهار في حالة فشل تحميل الصورة
   */
  private applyFallbackDayBackground() {
    document.body.style.background = 'linear-gradient(135deg, #87CEEB, #98D8E8)';
  }

  /**
   * تطبيق خلفية بديلة للليل في حالة فشل تحميل الصورة
   */
  private applyFallbackNightBackground() {
    document.body.style.background = 'linear-gradient(135deg, #1a1a2e, #16213e)';
  }

  /**
   * تعيين خصائص الخلفية المشتركة
   */
  private setBackgroundProperties() {
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundRepeat = 'no-repeat';
  }

  /**
   * البحث عن معلومات الطقس للمدينة المحددة
   */
  searchWeather() {
    // التحقق من إدخال اسم المدينة
    if (!this.cityName.trim()) {
      this.error = 'الرجاء إدخال اسم مدينة باللغة الإنجليزية.';
      return;
    }

    // إعداد حالة التحميل
    this.isLoading = true;
    this.error = null;
    this.weatherData = null;

    // استدعاء خدمة الطقس
    this.weatherService.getWeatherData(this.cityName).subscribe({
      next: (data: any) => {
        if (data && data.current_weather) {
          this.weatherData = data;
          this.error = null;
        } else {
          this.error = 'لم يتم العثور على بيانات الطقس لهذه المدينة. يرجى التأكد من كتابة الاسم بالإنجليزية.';
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.error = 'حدث خطأ أثناء جلب البيانات. الرجاء المحاولة لاحقًا.';
        this.isLoading = false;
        console.error('خطأ في خدمة الطقس:', err);
      }
    });
  }

  /**
   * تبديل بين الوضع الليلي والنهاري
   */
  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    this.saveUserPreferences();
    
    // تطبيق الوضع الجديد
    if (this.isDarkMode) {
      this.applyDarkMode();
    } else {
      this.applyLightMode();
    }
  }

  /**
   * تطبيق الوضع الليلي
   */
  private applyDarkMode() {
    document.body.classList.add('dark-mode');
    this.applyNightBackground('/assets/night-sky.jpg');
  }

  /**
   * تطبيق الوضع النهاري
   */
  private applyLightMode() {
    document.body.classList.remove('dark-mode');
    this.applyDayBackground('/assets/day-sky.jpg');
  }

  /**
   * استرجاع تفضيلات المستخدم من التخزين المحلي
   */
  private loadUserPreferences() {
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode !== null) {
      this.isDarkMode = JSON.parse(savedMode);
      if (this.isDarkMode) {
        this.applyDarkMode();
      } else {
        this.applyLightMode();
      }
    } else {
      // تطبيق الوضع الافتراضي (نهاري)
      this.applyLightMode();
    }
  }

  /**
   * حفظ تفضيلات المستخدم في التخزين المحلي
   */
  private saveUserPreferences() {
    localStorage.setItem('darkMode', JSON.stringify(this.isDarkMode));
  }

  /**
   * تحويل رمز الطقس إلى وصف نصي باللغة العربية
   */
  getWeatherDescription(code: number): string {
    const weatherDescriptions: { [key: number]: string } = {
      0: 'صافي',
      1: 'غائم جزئياً',
      2: 'غائم جزئياً',
      3: 'غائم',
      45: 'ضبابي',
      48: 'ضبابي مع صقيع',
      51: 'رذاذ خفيف',
      53: 'رذاذ معتدل',
      55: 'رذاذ كثيف',
      56: 'رذاذ خفيف متجمد',
      57: 'رذاذ كثيف متجمد',
      61: 'مطر خفيف',
      63: 'مطر معتدل',
      65: 'مطر شديد',
      66: 'مطر خفيف متجمد',
      67: 'مطر شديد متجمد',
      71: 'ثلج خفيف',
      73: 'ثلج معتدل',
      75: 'ثلج شديد',
      77: 'حبيبات ثلج',
      80: 'زخات مطر خفيفة',
      81: 'زخات مطر معتدلة',
      82: 'زخات مطر شديدة',
      85: 'زخات ثلج خفيفة',
      86: 'زخات ثلج شديدة',
      95: 'عاصفة رعدية',
      96: 'عاصفة رعدية مع برد',
      99: 'عاصفة رعدية شديدة مع برد'
    };
    
    return weatherDescriptions[code] || 'غير محدد';
  }

  /**
   * إزالة رسالة الخطأ
   */
  clearError() {
    this.error = null;
  }

  /**
   * مسح البحث وإعادة تعيين البيانات
   */
  clearSearch() {
    this.cityName = '';
    this.weatherData = null;
    this.error = null;
  }
}