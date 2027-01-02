import { Button, ColorPicker, Field, Select, Stack } from '@/design-system';
import { freeRow, type Scene } from '@/flowchart/engine';
import type { Details } from '@/flowchart/react';
import { GradePicker } from './Grades';
import { NOTE_LIMIT, withChange, withoutChanges, type Change, type Version } from '../model/version';

export interface EditPanelProps {
  scene: Scene;
  details: Details;
  version: Version;
  change: (edit: (version: Version) => Version, label?: string) => void;
  /** Off where the term is edited as part of the course. */
  withTerm?: boolean;
}

/** What a student can change about the picked course. */
export function EditPanel({ scene, details: { box }, version, change, withTerm = true }: EditPanelProps) {
  const mine: Change = version.changes[box.key] ?? {};
  const here = scene.columns[box.column];
  const moveTo = (value: string) => {
    const [year = 1, term = 1] = value.split('-').map(Number);
    const row = freeRow(scene, { year, term, row: box.row }, box.id);
    change((v) => withChange(v, box.key, { at: { year, term, row } }));
  };
  return (
    <Stack gap="md">
      <ColorPicker label="Color" value={mine.color ?? null} onChange={(color) => change((v) => withChange(v, box.key, { color: color ?? undefined }))} />
      <Field label="Your note" multiline maxLength={NOTE_LIMIT} value={mine.note ?? ''} onChange={(note) => change((v) => withChange(v, box.key, { note }), `note ${box.key}`)} />
      {withTerm && (
        <Select
          label="Term"
          value={`${here?.year}-${here?.term}`}
          options={scene.columns.map((c) => ({ value: `${c.year}-${c.term}`, label: `Year ${c.year}, Term ${c.term}` }))}
          onChange={moveTo}
        />
      )}
      <GradePicker label="Grade" grade={mine.grade} onChange={(grade) => change((v) => withChange(v, box.key, { grade }))} />
      {(mine.at || mine.color || mine.note || mine.grade) && (
        <Stack direction="row" gap="sm" wrap>
          {mine.at && <Button size="sm" onClick={() => change((v) => withChange(v, box.key, { at: undefined }))}>Put it back</Button>}
          <Button size="sm" onClick={() => change((v) => withoutChanges(v, box.key))}>Clear everything</Button>
        </Stack>
      )}
    </Stack>
  );
}
