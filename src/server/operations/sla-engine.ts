export type SlaPriority = 'P1_EMERGENCY' | 'P2_URGENT' | 'P3_ROUTINE' | 'P4_PLANNED';

export interface SlaRule {
  priority: SlaPriority;
  responseMinutes: number;
  attendanceMinutes: number;
  resolutionMinutes: number;
  businessHoursOnly: boolean;
  exclusions: string[];
}

export const DEFAULT_SLA_RULES: Record<SlaPriority, SlaRule> = {
  P1_EMERGENCY: {
    priority: 'P1_EMERGENCY',
    responseMinutes: 15,
    attendanceMinutes: 240, // 4 hours 24/7
    resolutionMinutes: 1440, // 24 hours
    businessHoursOnly: false,
    exclusions: ['Force majeure', 'Utility provider outage'],
  },
  P2_URGENT: {
    priority: 'P2_URGENT',
    responseMinutes: 60,
    attendanceMinutes: 1440, // 24 hours
    resolutionMinutes: 4320, // 3 days
    businessHoursOnly: false,
    exclusions: ['Awaiting specialist OEM parts', 'Awaiting client access'],
  },
  P3_ROUTINE: {
    priority: 'P3_ROUTINE',
    responseMinutes: 240, // 4 business hours
    attendanceMinutes: 1200, // ~2 business days (10h/day)
    resolutionMinutes: 3000, // 5 business days
    businessHoursOnly: true,
    exclusions: ['Out-of-hours client restriction', 'Awaiting quote approval'],
  },
  P4_PLANNED: {
    priority: 'P4_PLANNED',
    responseMinutes: 480,
    attendanceMinutes: 3000,
    resolutionMinutes: 8400, // 14 business days
    businessHoursOnly: true,
    exclusions: ['Scheduled shutdown window'],
  },
};

/**
 * Adds `minutes` to `start`, respecting Mon–Fri 08:00–18:00 UTC when `businessHoursOnly` is true.
 */
export function addSlaMinutes(
  start: Date,
  minutes: number,
  businessHoursOnly: boolean
): Date {
  if (!businessHoursOnly) {
    return new Date(start.getTime() + minutes * 60_000);
  }

  let remaining = minutes;
  const cursor = new Date(start.getTime());

  while (remaining > 0) {
    const day = cursor.getUTCDay(); // 0=Sun, 6=Sat
    const hour = cursor.getUTCHours();

    if (day === 0 || day === 6 || hour >= 18) {
      // Advance to next day 08:00 UTC
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      cursor.setUTCHours(8, 0, 0, 0);
      continue;
    }

    if (hour < 8) {
      cursor.setUTCHours(8, 0, 0, 0);
      continue;
    }

    const endOfDay = new Date(cursor.getTime());
    endOfDay.setUTCHours(18, 0, 0, 0);
    const availableToday = Math.floor((endOfDay.getTime() - cursor.getTime()) / 60_000);

    if (remaining <= availableToday) {
      cursor.setTime(cursor.getTime() + remaining * 60_000);
      remaining = 0;
    } else {
      remaining -= availableToday;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      cursor.setUTCHours(8, 0, 0, 0);
    }
  }

  return cursor;
}

export interface SlaEvaluation {
  breachStatus: 'ON_TRACK' | 'AT_RISK' | 'BREACHED' | 'PAUSED' | 'MET';
  remainingMinutes: number;
  countdownLabel: string;
}

export function evaluateSlaStatus(params: {
  resolutionDueAt: Date;
  totalPausedMinutes: number;
  pausedAt?: Date | null;
  resolvedAt?: Date | null;
  now?: Date;
}): SlaEvaluation {
  const now = params.now ?? new Date();

  if (params.resolvedAt) {
    const effectiveDue = new Date(
      params.resolutionDueAt.getTime() + params.totalPausedMinutes * 60_000
    );
    const met = params.resolvedAt.getTime() <= effectiveDue.getTime();
    return {
      breachStatus: met ? 'MET' : 'BREACHED',
      remainingMinutes: 0,
      countdownLabel: met ? 'Resolved within SLA' : 'Resolved after SLA',
    };
  }

  if (params.pausedAt) {
    return {
      breachStatus: 'PAUSED',
      remainingMinutes: Math.max(
        0,
        Math.round(
          (params.resolutionDueAt.getTime() +
            params.totalPausedMinutes * 60_000 -
            params.pausedAt.getTime()) /
            60_000
        )
      ),
      countdownLabel: 'SLA Paused (Exclusion)',
    };
  }

  const effectiveDue = new Date(
    params.resolutionDueAt.getTime() + params.totalPausedMinutes * 60_000
  );
  const diffMins = Math.round((effectiveDue.getTime() - now.getTime()) / 60_000);

  if (diffMins <= 0) {
    const overdueMins = Math.abs(diffMins);
    const hrs = Math.floor(overdueMins / 60);
    return {
      breachStatus: 'BREACHED',
      remainingMinutes: diffMins,
      countdownLabel: hrs > 0 ? `Breached by ${hrs}h ${overdueMins % 60}m` : `Breached by ${overdueMins}m`,
    };
  }

  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  const label = hrs > 0 ? `${hrs}h ${mins}m remaining` : `${mins}m remaining`;

  return {
    breachStatus: diffMins <= 120 ? 'AT_RISK' : 'ON_TRACK',
    remainingMinutes: diffMins,
    countdownLabel: label,
  };
}
