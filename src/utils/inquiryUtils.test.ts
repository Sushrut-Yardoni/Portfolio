import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoUrl,
  formatInquiryMessage,
  stripHeaderControlChars,
} from './inquiryUtils';

test('formatInquiryMessage formats Direct Owner Contact without budget or timeline', () => {
  const formatted = formatInquiryMessage({
    client_name: 'Elena Vance',
    client_email: 'elena@a24.example',
    client_phone: '+1 310 555 0199',
    project_type: 'Direct Owner Contact',
    message: 'Exploring a commercial collaboration.',
  });

  assert.match(formatted, /DIRECT OWNER CONTACT/);
  assert.match(formatted, /Client: Elena Vance/);
  assert.match(formatted, /Phone:  \+1 310 555 0199/);
  assert.doesNotMatch(formatted, /Budget:/);
  assert.doesNotMatch(formatted, /Timeline:/);
});

test('formatInquiryMessage formats structured Book a Project with budget and timeline', () => {
  const formatted = formatInquiryMessage({
    client_name: 'Marcus Chen',
    client_email: 'marcus@studio.example',
    project_type: 'AI Brand Film',
    budget_range: '$15k - $30k',
    timeline: 'Within 2–4 Weeks',
    message: '90-second luxury automotive film.',
  });

  assert.match(formatted, /PROJECT BOOKING INQUIRY/);
  assert.match(formatted, /Project Type: AI Brand Film/);
  assert.match(formatted, /Budget:\s+\$15k - \$30k/);
  assert.match(formatted, /Timeline:\s+Within 2–4 Weeks/);
  assert.match(formatted, /Phone:\s+Not provided/);
});

test('buildMailtoUrl encodes subject and body cleanly', () => {
  const url = buildMailtoUrl(
    'client@example.com',
    'Re: Solaris Inquiry',
    'Hello,\nThanks for reaching out!'
  );
  assert.ok(url.startsWith('mailto:client@example.com?subject=Re%3A%20Solaris%20Inquiry&body='));
});

test('stripHeaderControlChars prevents CR/LF header injection', () => {
  const cleaned = stripHeaderControlChars('Jane\r\nBcc: evil@attacker.com');
  assert.equal(cleaned, 'Jane Bcc: evil@attacker.com');
});
