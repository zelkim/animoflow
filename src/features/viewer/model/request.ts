/** What the address asks for, or null when it does not name both a program and an ID number. */
export function readRequest(search: string): { program: string; id: string } | null {
  const params = new URLSearchParams(search);
  const [program, id] = [params.get('program') ?? '', params.get('id') ?? ''];
  return program && /^\d+$/.test(id) ? { program, id } : null;
}
