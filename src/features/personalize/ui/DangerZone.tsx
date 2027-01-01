import { useState } from 'react';
import { Button, Dialog, Section, Stack, Text } from '@/design-system';
import { removeVersion } from '../model/storage';
import type { Version } from '../model/version';

export function DangerZone({ version }: { version: Version }) {
  const [asking, setAsking] = useState(false);
  const remove = () => {
    removeVersion(version.id);
    window.location.assign('/mine');
  };
  return (
    <Section title="Danger zone">
      <Stack gap="sm" align="start">
        <Text tone="muted">It is only on this device, so deleting it cannot be undone.</Text>
        <Button variant="danger" size="sm" icon="trash" onClick={() => setAsking(true)}>Delete this flowchart</Button>
      </Stack>
      <Dialog
        open={asking}
        onClose={() => setAsking(false)}
        title={`Delete ${version.name || 'this flowchart'}?`}
        description="Its colors, notes, grades and moves are gone for good. Links you already shared keep working."
        actions={<><Button onClick={() => setAsking(false)}>Keep it</Button><Button variant="danger" onClick={remove}>Delete flowchart</Button></>}
      />
    </Section>
  );
}
