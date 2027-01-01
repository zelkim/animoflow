import { AppHeader, AppShell, Box, Grid, Heading, Link, Panel, Stack, Text } from '@/design-system';
import { plural } from '@/shared/format';
import { components } from '../model/gallery';
import { ThemeButton } from './ThemeButton';

const LEVELS = [
  { id: 'atoms', title: 'Atoms' },
  { id: 'molecules', title: 'Molecules' },
  { id: 'organisms', title: 'Organisms' },
  { id: 'templates', title: 'Templates' },
];

const sidebar = (
  <Stack gap="lg">
    {LEVELS.map((level) => (
      <Stack key={level.id} gap="xs">
        <Text size="sm" weight="semibold" tone="ink">{level.title}</Text>
        {components.filter((c) => c.level === level.id).map((c) => <Link key={c.name} kind="nav" href={`#${c.name}`}>{c.name}</Link>)}
      </Stack>
    ))}
  </Stack>
);

export function DesignGallery() {
  return (
    <AppShell
      header={<AppHeader links={[{ label: 'Design', href: '/design' }]} current="/design" actions={<ThemeButton />} />}
      sidebar={sidebar}
      sidebarLabel="Components"
    >
      <Box padding="lg">
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>Design system</Heading>
            <Text tone="muted">{plural(components.length, 'component', 'components')}, each in every state and with the worst data we expect.</Text>
          </Stack>
          {components.map((c) => (
            <Panel key={c.name} title={c.name} anchor={c.name}>
              <Stack>
                <Text tone="muted">{c.summary}</Text>
                {c.level === 'templates' ? (
                  <Stack gap="sm" align="start">
                    {c.variants.map((v) => <Link key={v.slug} href={`/design/${v.slug}`}>{v.label}</Link>)}
                  </Stack>
                ) : (
                  <Grid gap="lg">
                    {c.variants.map(({ label, slug, View }) => (
                      <Stack key={slug} gap="sm">
                        <Text size="xs" weight="medium" tone="muted">{label}</Text>
                        <Box id={`preview-${slug}`}><View /></Box>
                      </Stack>
                    ))}
                  </Grid>
                )}
              </Stack>
            </Panel>
          ))}
        </Stack>
      </Box>
    </AppShell>
  );
}
