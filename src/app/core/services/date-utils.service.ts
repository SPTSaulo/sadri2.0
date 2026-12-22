import { Injectable, signal } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { format, differenceInDays, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

@Injectable({
  providedIn: 'root'
})
export class DateUtilsService {

  parseTimestamp(timestamp: Timestamp): Date {
    return timestamp.toDate();
  }

  formatDate(date: Date | Timestamp, formatStr: string = 'dd MMM yyyy'): string {
    const jsDate = date instanceof Timestamp ? this.parseTimestamp(date) : date;
    return format(jsDate, formatStr, { locale: es });
  }

  formatDateRange(startDate: Date | Timestamp, endDate: Date | Timestamp): string {
    const start = startDate instanceof Timestamp ? this.parseTimestamp(startDate) : startDate;
    const end = endDate instanceof Timestamp ? this.parseTimestamp(endDate) : endDate;
    
    const startFormatted = format(start, 'dd MMM', { locale: es });
    const endFormatted = format(end, 'dd MMM yyyy', { locale: es });
    
    return startFormatted + ' - ' + endFormatted;
  }

  daysBetween(date1: Date | Timestamp, date2: Date | Timestamp): number {
    const d1 = date1 instanceof Timestamp ? this.parseTimestamp(date1) : date1;
    const d2 = date2 instanceof Timestamp ? this.parseTimestamp(date2) : date2;
    
    return Math.abs(differenceInDays(d2, d1));
  }

  daysTogether(startDate: Date | Timestamp): number {
    const start = startDate instanceof Timestamp ? this.parseTimestamp(startDate) : startDate;
    const now = new Date();
    
    return differenceInDays(now, start);
  }

  daysUntil(futureDate: Date | Timestamp): number {
    const future = futureDate instanceof Timestamp ? this.parseTimestamp(futureDate) : futureDate;
    const now = new Date();
    
    return Math.max(0, differenceInDays(future, now));
  }

  parseISOString(isoString: string): Date {
    return parseISO(isoString);
  }

  toISOString(date: Date): string {
    return date.toISOString();
  }
}
