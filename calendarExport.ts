/**
 * Generates standards-compliant .ics calendar files and Google Calendar URLs
 * for opportunity deadlines and interview milestones.
 */

function formatIcsDate(isoDate: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  return `${match[1]}${match[2]}${match[3]}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildGoogleCalendarUrl(params: {
  title: string;
  dateIso: string;
  details?: string;
  url?: string;
}): string | null {
  const datePart = formatIcsDate(params.dateIso);
  if (!datePart) return null;
  const nextDay = new Date(`${params.dateIso}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  const endPart = nextDay.toISOString().slice(0, 10).replace(/-/g, '');
  const fullDetails = [params.details, params.url ? `Official link: ${params.url}` : '']
    .filter(Boolean)
    .join('\n\n');

  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: `PRISM Deadline: ${params.title}`,
    dates: `${datePart}/${endPart}`,
    details: fullDetails,
  });
  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

export function downloadIcsReminder(params: {
  title: string;
  dateIso: string;
  details?: string;
  url?: string;
}): boolean {
  const datePart = formatIcsDate(params.dateIso);
  if (!datePart) return false;

  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const nextDay = new Date(`${params.dateIso}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  const endPart = nextDay.toISOString().slice(0, 10).replace(/-/g, '');

  const description = [params.details ?? '', params.url ? `Link: ${params.url}` : '']
    .filter(Boolean)
    .join('\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PRISM CareerOS//Deadline Reminder//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:prism-${datePart}-${Math.random().toString(36).slice(2, 8)}@prism.local`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${datePart}`,
    `DTEND;VALUE=DATE:${endPart}`,
    `SUMMARY:${escapeIcsText(`PRISM Deadline: ${params.title}`)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    params.url ? `URL:${params.url}` : '',
    'BEGIN:VALARM',
    'TRIGGER:-P2D',
    'ACTION:DISPLAY',
    'DESCRIPTION:PRISM career deadline in 48 hours',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `prism-deadline-${datePart}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
  return true;
}
