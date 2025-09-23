import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap, catchError, of } from 'rxjs';

/**
 * خدمة الطقس - تتعامل مع API الطقس للحصول على معلومات الطقس
 */
@Injectable({
  providedIn: 'root'
})
export class Weather {
  // روابط API للخدمات
  private geocodingApiUrl = 'https://geocoding-api.open-meteo.com/v1/search';
  private weatherApiUrl = 'https://api.open-meteo.com/v1/forecast';

  constructor(private http: HttpClient) { }

  /**
   * الحصول على بيانات الطقس لمدينة محددة
   * @param cityName اسم المدينة المطلوبة
   * @returns Observable يحتوي على بيانات الطقس
   */
  getWeatherData(cityName: string): Observable<any> {
    return this.getCoordinates(cityName).pipe(
      switchMap(coordinates => {
        if (coordinates) {
          return this.getWeather(coordinates.latitude, coordinates.longitude);
        } else {
          return of(null);
        }
      }),
      catchError(error => {
        console.error('خطأ في جلب بيانات الطقس:', error);
        return of(null);
      })
    );
  }

  /**
   * الحصول على إحداثيات المدينة من اسم المدينة
   * @param cityName اسم المدينة
   * @returns Observable يحتوي على إحداثيات المدينة
   */
  private getCoordinates(cityName: string): Observable<any> {
    const url = `${this.geocodingApiUrl}?name=${cityName}&count=1`;
    return this.http.get(url).pipe(
      switchMap((response: any) => {
        if (response.results && response.results.length > 0) {
          const result = response.results[0];
          return of({ latitude: result.latitude, longitude: result.longitude });
        } else {
          return of(null);
        }
      }),
      catchError(error => {
        console.error('خطأ في جلب إحداثيات المدينة:', error);
        return of(null);
      })
    );
  }

  /**
   * الحصول على بيانات الطقس من الإحداثيات
   * @param latitude خط العرض
   * @param longitude خط الطول
   * @returns Observable يحتوي على بيانات الطقس
   */
  private getWeather(latitude: number, longitude: number): Observable<any> {
    const url = `${this.weatherApiUrl}?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
    return this.http.get(url).pipe(
      catchError(error => {
        console.error('خطأ في جلب بيانات الطقس:', error);
        return of(null);
      })
    );
  }
}