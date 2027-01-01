import { useEffect, useState } from 'react';
import { Button, Dialog, Field, Notice, saveFile, Stack, Text } from '@/design-system';
import { sharedPath } from '@/shared/navigation';
import { encodeVersion, toFile } from '../model/share';
import type { Version } from '../model/version';

/** Some chat apps cut addresses longer than this. */
const LONG_LINK = 4000;

export function ShareDialog({ version, open, onClose }: { version: Version; open: boolean; onClose: () => void }) {
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState<'no' | 'yes' | 'refused'>('no');
  useEffect(() => {
    if (!open) return;
    setCopied('no');
    let current = true;
    void encodeVersion(version).then((packed) => current && setLink(`${window.location.origin}${sharedPath(packed)}`));
    return () => {
      current = false;
    };
  }, [open, version]);

  const copy = () => navigator.clipboard.writeText(link).then(() => setCopied('yes'), () => setCopied('refused'));
  const save = () => {
    const { name, text } = toFile(version);
    saveFile(name, text);
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Share this version"
      description="Anyone with the link can see your colors, notes and moves, and save their own copy. Later changes are not included."
      actions={<Button variant="primary" icon={copied === 'yes' ? 'check' : 'copy'} onClick={copy}>Copy link</Button>}
    >
      <Stack gap="md">
        <Field label="Link" value={link} onChange={() => {}} readOnly hint={copied === 'yes' ? 'Copied' : copied === 'refused' ? 'Your browser did not allow copying. Select the link and copy it.' : 'The link itself holds the version. Nothing is uploaded.'} />
        {link.length > LONG_LINK && <Notice tone="warning" title="This link is long">Some chat apps may cut it. Send the file if it does not open.</Notice>}
        <Stack direction="row" gap="sm" align="center" wrap>
          <Button size="sm" icon="download" onClick={save}>Save to a file</Button>
          <Text tone="muted">To keep a backup or move to another device.</Text>
        </Stack>
      </Stack>
    </Dialog>
  );
}
