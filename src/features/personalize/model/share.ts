import { newId, parseVersion, withoutGrades, type Version } from './version';

// Generous for 400 changed courses, and far below what would trouble a browser.
const MAX_LINK = 200_000;
const MAX_UNPACKED = 500_000;

const pipe = (bytes: Uint8Array<ArrayBuffer>, through: CompressionStream | DecompressionStream) => new Blob([bytes]).stream().pipeThrough(through);
const toText = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const toBytes = (text: string) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

/** Reads a stream, giving up once it is larger than any real version. */
async function collect(stream: ReadableStream<Uint8Array>): Promise<Uint8Array<ArrayBuffer>> {
  const reader = stream.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (let next = await reader.read(); !next.done; next = await reader.read()) {
    size += next.value.length;
    if (size > MAX_UNPACKED) {
      await reader.cancel();
      throw new Error('too large');
    }
    parts.push(next.value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}

/** Packs a version for the part of an address after #, which browsers never send to a server. Grades are private, so they have to be asked for. */
export async function encodeVersion(version: Version, { grades = false }: { grades?: boolean } = {}): Promise<string> {
  return toText(await collect(pipe(new TextEncoder().encode(JSON.stringify(grades ? version : withoutGrades(version))), new CompressionStream('deflate-raw'))));
}

/** Unpacks a share link. It gets a new id, so saving it never replaces the version it came from. */
export async function decodeVersion(text: string): Promise<Version | null> {
  if (!text || text.length > MAX_LINK) return null;
  try {
    return fromFile(new TextDecoder().decode(await collect(pipe(toBytes(text), new DecompressionStream('deflate-raw')))));
  } catch {
    return null;
  }
}

export function toFile(version: Version) {
  const name = version.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'version';
  return { name: `${name}.animoflow.json`, text: `${JSON.stringify(version, null, 2)}\n` };
}
export function fromFile(text: string): Version | null {
  try {
    const version = parseVersion(JSON.parse(text));
    return version && { ...version, id: newId() };
  } catch {
    return null;
  }
}
