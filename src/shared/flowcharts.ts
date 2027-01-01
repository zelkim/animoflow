import { getChecklist, getPrograms, type ApiChecklist, type Found, type Program } from './animoapi';
export type Flowchart = ApiChecklist & { submitted: boolean };
export const getFlowchart = async (program: string, id: string, signal?: AbortSignal): Promise<Found<Flowchart>> => {
  const found = await getChecklist(program, id, signal);
  return found.found ? { found: true, value: { ...found.value, submitted: false } } : found;
};
export const getAllPrograms = (signal?: AbortSignal): Promise<Program[]> => getPrograms(signal);
