export type NotificationStatus =
  | 'sent_via_email'
  | 'ready_in_inbox'
  | 'fallback_inbox_ready'
  | 'saved_inbox_only';

export type InquiryStatus = 'new' | 'contacted' | 'archived';

export interface InquiryInput {
  client_name: string;
  client_email: string;
  client_phone?: string;
  project_type: string;
  budget_range?: string;
  timeline?: string;
  message: string;
}

export interface InquiryRecord {
  id: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  project_type: string;
  budget_range: string;
  timeline: string;
  message: string;
  preferred_channel: 'email';
  notification_status: NotificationStatus;
  formatted_message: string;
  status: InquiryStatus;
  created_at: string;
  client_email_url?: string;
}

export interface OwnerSettings {
  id: 1;
  owner_email: string;
  auto_notify: boolean;
  updated_at: string;
}

export function sanitizePlainText(value: unknown, maxLen = 2000): string {
  return String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, maxLen);
}

export function stripHeaderControlChars(value: unknown, maxLen = 160): string {
  return sanitizePlainText(value, maxLen).replace(/[\r\n]+/g, ' ');
}

/**
 * Formats an inquiry differently for Direct Owner Contact vs. structured Book a Project
 */
export function formatInquiryMessage(input: InquiryInput): string {
  const isDirect = input.project_type === 'Direct Owner Contact';
  const phone = input.client_phone?.trim() || 'Not provided';

  if (isDirect) {
    return [
      'DIRECT OWNER CONTACT',
      '----------------------------------------',
      `Client: ${input.client_name}`,
      `Email:  ${input.client_email}`,
      `Phone:  ${phone}`,
      '',
      'Reason to Contact:',
      input.message.trim(),
    ].join('\n');
  }

  return [
    'PROJECT BOOKING INQUIRY',
    '----------------------------------------',
    `Client:       ${input.client_name}`,
    `Email:        ${input.client_email}`,
    `Phone:        ${phone}`,
    `Project Type: ${input.project_type}`,
    `Budget:       ${input.budget_range?.trim() || 'Not specified'}`,
    `Timeline:     ${input.timeline?.trim() || 'Not specified'}`,
    '',
    'Project Brief:',
    input.message.trim(),
  ].join('\n');
}

/**
 * Builds a pre-populated mailto: link with URI-encoded subject and body
 */
export function buildMailtoUrl(
  recipientEmail: string,
  subject: string,
  body: string
): string {
  const cleanRecipient = stripHeaderControlChars(recipientEmail, 160);
  const cleanSubject = stripHeaderControlChars(subject, 200);
  return `mailto:${cleanRecipient}?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(body)}`;
}
