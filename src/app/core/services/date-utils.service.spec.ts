import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DateUtilsService } from './date-utils.service';
import { Timestamp } from '@angular/fire/firestore';

describe('DateUtilsService', () => {
  let service: DateUtilsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DateUtilsService],
    });
    service = TestBed.inject(DateUtilsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('parseTimestamp', () => {
    it('should convert Firestore Timestamp to Date', () => {
      const firestoreTimestamp = Timestamp.fromDate(new Date('2024-01-15T10:00:00Z'));
      const result = service.parseTimestamp(firestoreTimestamp);

      expect(result).toBeInstanceOf(Date);
      expect(result.toISOString()).toBe('2024-01-15T10:00:00.000Z');
    });
  });

  describe('formatDate', () => {
    it('should format date with default format string', () => {
      const date = new Date('2024-01-15T10:00:00Z');
      const result = service.formatDate(date);

      // Default format 'PPP' with Spanish locale should be like "15 de enero de 2024"
      expect(result).toContain('enero');
      expect(result).toContain('2024');
    });

    it('should format date with custom format string', () => {
      const date = new Date('2024-01-15T10:00:00Z');
      const result = service.formatDate(date, 'dd/MM/yyyy');

      expect(result).toBe('15/01/2024');
    });
  });

  describe('formatDateRange', () => {
    it('should format date range correctly', () => {
      const start = Timestamp.fromDate(new Date('2024-01-15T00:00:00Z'));
      const end = Timestamp.fromDate(new Date('2024-01-20T00:00:00Z'));

      const result = service.formatDateRange(start, end);

      // Expected format: "15 ene - 20 ene 2024"
      expect(result).toContain('ene');
      expect(result).toContain('2024');
      expect(result).toContain('-');
    });

    it('should format date range spanning different months', () => {
      const start = Timestamp.fromDate(new Date('2024-01-28T00:00:00Z'));
      const end = Timestamp.fromDate(new Date('2024-02-03T00:00:00Z'));

      const result = service.formatDateRange(start, end);

      expect(result).toContain('ene');
      expect(result).toContain('feb');
    });
  });

  describe('daysBetween', () => {
    it('should calculate days between two dates correctly', () => {
      const start = new Date('2024-01-01T00:00:00Z');
      const end = new Date('2024-01-10T00:00:00Z');

      const result = service.daysBetween(start, end);

      expect(result).toBe(9);
    });

    it('should return 0 for same date', () => {
      const date = new Date('2024-01-15T10:00:00Z');

      const result = service.daysBetween(date, date);

      expect(result).toBe(0);
    });

    it('should handle timezone boundaries correctly', () => {
      const start = new Date('2024-01-01T23:59:59Z');
      const end = new Date('2024-01-02T00:00:01Z');

      const result = service.daysBetween(start, end);

      // Should count as 1 day difference even though only seconds apart
      expect(result).toBe(1);
    });
  });

  describe('daysTogether', () => {
    it('should calculate days from start date to today', () => {
      // Create a timestamp from 10 days ago
      const tenDaysAgo = new Date();
      tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
      const startDate = Timestamp.fromDate(tenDaysAgo);

      const result = service.daysTogether(startDate);

      // Should be approximately 10 days (allowing for timezone differences)
      expect(result).toBeGreaterThanOrEqual(9);
      expect(result).toBeLessThanOrEqual(11);
    });
  });

  describe('daysUntil', () => {
    it('should calculate countdown to future date', () => {
      // Create a timestamp for 10 days from now
      const tenDaysFromNow = new Date();
      tenDaysFromNow.setDate(tenDaysFromNow.getDate() + 10);
      const futureDate = Timestamp.fromDate(tenDaysFromNow);

      const result = service.daysUntil(futureDate);

      // Should be approximately 10 days (allowing for timezone differences)
      expect(result).toBeGreaterThanOrEqual(9);
      expect(result).toBeLessThanOrEqual(11);
    });
  });

  describe('parseISO and toISOString', () => {
    it('should parse ISO 8601 string to Date', () => {
      const isoString = '2024-01-15T10:00:00.000Z';
      const result = service.parseISO(isoString);

      expect(result).toBeInstanceOf(Date);
      expect(result.toISOString()).toBe(isoString);
    });

    it('should convert Date to ISO 8601 string', () => {
      const date = new Date('2024-01-15T10:00:00.000Z');
      const result = service.toISOString(date);

      expect(result).toBe('2024-01-15T10:00:00.000Z');
    });
  });

  describe('roundTripPreservesDate', () => {
    it('should preserve date after parse-format-parse round trip', () => {
      const isoString = '2024-01-15T10:00:00.000Z';
      const result = service.roundTripPreservesDate(isoString);

      expect(result).toBe(true);
    });

    it('should preserve date for different ISO formats', () => {
      const isoStrings = [
        '2024-01-15T10:00:00.000Z',
        '2024-12-31T23:59:59.999Z',
        '2000-01-01T00:00:00.000Z',
      ];

      isoStrings.forEach((isoString) => {
        const result = service.roundTripPreservesDate(isoString);
        expect(result).toBe(true);
      });
    });
  });
});
