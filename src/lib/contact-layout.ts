export const MIN_CONTACT_WIDTH = 240;
const DEFAULT_EMAIL_CHROME = 36;
const DEFAULT_MESSAGE_CHROME = 74;

export interface ContactChrome {
  email: number;
  message: number;
}

export interface ContactLayout {
  width: number;
  emailWraps: boolean;
  messageWraps: boolean;
}

function maxLineWidth(text: string, measure: (line: string) => number): number {
  let max = 0;
  for (const line of text.split("\n")) {
    const w = measure(line);
    if (w > max) max = w;
  }
  return max;
}

export function getContactLayout(
  email: string,
  message: string,
  columnWidth: number,
  measure: (line: string) => number = (line) => line.length * 8,
  chrome: ContactChrome = {
    email: DEFAULT_EMAIL_CHROME,
    message: DEFAULT_MESSAGE_CHROME,
  },
): ContactLayout {
  const maxWidth = Math.max(0, columnWidth);
  const minWidth = Math.min(MIN_CONTACT_WIDTH, maxWidth);
  const emailNeeded = Math.ceil(maxLineWidth(email, measure)) + chrome.email;
  const messageNeeded =
    Math.ceil(maxLineWidth(message, measure)) + chrome.message;
  const width = Math.min(
    maxWidth,
    Math.max(minWidth, emailNeeded, messageNeeded),
  );
  return {
    width,
    emailWraps: emailNeeded > maxWidth,
    messageWraps: messageNeeded > maxWidth,
  };
}

export function getContactWidth(
  email: string,
  message: string,
  columnWidth: number,
  measure?: (line: string) => number,
  chrome?: ContactChrome,
): number {
  return getContactLayout(email, message, columnWidth, measure, chrome).width;
}
