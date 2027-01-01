const starts = (bytes: Uint8Array, text: string, at = 0) => [...text].every((c, i) => bytes[at + i] === c.charCodeAt(0));

/** What a file really is, from its first bytes. Its name and the type the browser sends can say anything. */
export function sniff(bytes: Uint8Array): string | null {
  if (starts(bytes, '%PDF-')) return 'application/pdf';
  if (starts(bytes, '\x89PNG\r\n\x1a\n')) return 'image/png';
  if (starts(bytes, '\xff\xd8\xff')) return 'image/jpeg';
  if (starts(bytes, 'RIFF') && starts(bytes, 'WEBP', 8)) return 'image/webp';
  return null;
}
