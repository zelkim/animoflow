import { useEffect, useState } from 'react';
import { Button, Dialog, Field, Notice, saveFile, Stack, Switch, Text } from '@/design-system';
import { sharedPath } from '@/shared/navigation';
import { encodeVersion, toFile } from '../model/share';
import { hasGrades, type Version } from '../model/version';

/** Some chat apps cut addresses longer than this. */
const LONG_LINK = 4000;

export function ShareDialog({ version, open, onClose }: { version: Version; open: boolean; onClose: () => void }) {
  const [grades, setGrades] = useState(false);
  const [made, setMade] = useState({ link: '', grades: false });
  const [copied, setCopied] = useState<'no' | 'yes' | 'refused'>('no');
  useEffect(() => {
    if (open) setGrades(false);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    setCopied('no');
    let current = true;
    void encodeVersion(version, { grades }).then((packed) => current && setMade({ link: `${window.location.origin}${sharedPath(packed)}`, grades }));
    return () => {
      current = false;
    };
  }, [open, version, grades]);
  const { link } = made;
  // Until the new link is made, the old one could still hold the grades.
  const ready = link !== '' && made.grades === grades;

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
      actions={<Button variant="primary" icon={copied === 'yes' ? 'check' : 'copy'} disabled={!ready} onClick={copy}>Copy link</Button>}
    >
      <Stack gap="md">
        {hasGrades(version) && <Switch label="Include my grades" hint="Anyone with the link sees them." checked={grades} onChange={setGrades} />}
        <Field label="Link" value={link} onChange={() => {}} readOnly hint={copied === 'yes' ? 'Copied' : copied === 'refused' ? 'Your browser did not allow copying. Select the link and copy it.' : 'The link itself holds the version. Nothing is uploaded.'} />
        {link.length > LONG_LINK && <Notice tone="warning" title="This link is long">Some chat apps may cut it. Send the file if it does not open.</Notice>}
        <Stack direction="row" gap="sm" align="center" wrap>
          <Button size="sm" icon="download" onClick={save}>Save to a file</Button>
          <Text tone="muted">To keep a backup or move to another device. Your grades are always in the file.</Text>
        </Stack>
      </Stack>
    </Dialog>
  );
}
