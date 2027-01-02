import { useEffect, useMemo, useState } from 'react';
import { Button, DataRegion, Dialog, Notice, PagePreview, saveFile, Select, Skeleton, Stack, Switch, Text } from '@/design-system';
import { compose, loadKit, makeFiles, paint, type Paper, type PaperChoices, type PaperInput, type PaperKit } from '../document';
import { fileNames, withHalf, type FileType } from './export-model';

const PAPERS: { value: Paper; label: string }[] = [{ value: 'long', label: '14 × 8.5 in' }, { value: 'a4', label: 'A4' }];
const TYPES: { value: FileType; label: string }[] = [{ value: 'pdf', label: 'PDF' }, { value: 'png', label: 'PNG' }];
const today = () => new Date().toLocaleDateString('en-US', { dateStyle: 'long' });
/** Browsers drop downloads that start at the same moment. */
const pause = () => new Promise((resolve) => setTimeout(resolve, 250));

export interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  input: Omit<PaperInput, 'date'>;
  /** The colors and grades belong to whoever is looking. */
  own: boolean;
}

/** Saves a flowchart and its checklist as a document. Everything happens in the browser. */
export function ExportDialog({ open, onClose, input, own }: ExportDialogProps) {
  const [kit, setKit] = useState<PaperKit | null>(null);
  const [broken, setBroken] = useState(false);
  const [choices, setChoices] = useState<PaperChoices>({ flowchart: true, checklist: true, colors: true, grades: false, paper: 'long' });
  const [type, setType] = useState<FileType>('pdf');
  const [failed, setFailed] = useState(false);

  const load = () => {
    setBroken(false);
    return loadKit().then(setKit, () => setBroken(true));
  };
  useEffect(() => {
    if (!open) return;
    setFailed(false);
    if (!kit) void load();
  }, [open]);

  const pages = useMemo(() => (open && kit ? compose({ ...input, date: today() }, choices) : null), [open, kit, input, choices]);
  const previews = useMemo(() => pages && kit && pages.map((page) => ({ width: page.width, height: page.height, draw: (canvas: HTMLCanvasElement) => paint(page, canvas, kit) })), [pages, kit]);

  const save = async () => {
    if (!pages || !kit) return;
    setFailed(false);
    try {
      const names = fileNames(input.checklist.program, input.checklist.batchId, type, pages.length);
      for (const [i, file] of (await makeFiles(pages, type, kit)).entries()) {
        if (i > 0) await pause();
        saveFile(names[i] ?? names[0] ?? 'flowchart', file, file.type);
      }
    } catch {
      setFailed(true);
    }
  };
  const set = (change: Partial<PaperChoices>) => setChoices((c) => ({ ...c, ...change }));
  const count = pages?.length ?? 0;
  const has = (colors: object = {}) => Object.keys(colors).length > 0;
  const hasColors = has(input.colors) || (choices.grades && has(input.gradeColors));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Export"
      description="Saves a light, printable copy. It is made in your browser, and nothing is uploaded."
      actions={<Button variant="primary" icon="download" disabled={!count} onClick={save}>{type === 'pdf' ? 'Save PDF' : count > 1 ? `Save ${count} pictures` : 'Save picture'}</Button>}
      beside={
        <DataRegion
          label="Preview"
          data={previews}
          error={broken ? { what: 'The preview could not be loaded', fault: 'network' } : null}
          onRetry={load}
          skeleton={<Skeleton shape="row" count={8} />}
          empty={<Text tone="muted">No course here has a term, so there is no flowchart to print. Turn on Checklist.</Text>}
        >
          {(drawn) => <PagePreview pages={drawn} />}
        </DataRegion>
      }
    >
      <Stack gap="md">
        {failed && <Notice tone="danger" title="The file could not be made">Your choices are kept. Try again, or close other tabs if your device is low on memory.</Notice>}
        <Stack gap="xs">
          <Switch label="Flowchart" checked={choices.flowchart} disabled={!choices.checklist} onChange={(on) => setChoices((c) => withHalf(c, 'flowchart', on))} />
          <Switch label="Checklist" checked={choices.checklist} disabled={!choices.flowchart} onChange={(on) => setChoices((c) => withHalf(c, 'checklist', on))} />
          {hasColors && <Switch label={own ? 'My colors' : 'Colors'} checked={choices.colors} onChange={(colors) => set({ colors })} />}
          {input.grades && <Switch label={own ? 'My grades' : 'Grades'} hint="On the checklist, and as colors on both." checked={choices.grades} onChange={(grades) => set({ grades })} />}
        </Stack>
        <Select label="Paper" value={choices.paper} options={PAPERS} onChange={(paper) => set({ paper: paper === 'a4' ? 'a4' : 'long' })} />
        <Select label="File type" value={type} options={TYPES} onChange={(next) => setType(next === 'png' ? 'png' : 'pdf')} />
      </Stack>
    </Dialog>
  );
}
