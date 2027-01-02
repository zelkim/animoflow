import { AppHeader, AppShell, Box, Grid, Heading, Link, Section, Stack, Text } from '@/design-system';
import { plural } from '@/shared/format';
import { LINKS } from '@/shared/navigation';
import { components } from '../model/gallery';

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
      header={<AppHeader links={LINKS} current="/design" />}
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
            <Section key={c.name} title={c.name} description={c.summary} anchor={c.name}>
              <Stack>
                {c.level === 'templates' ? (
                  <Stack gap="sm" align="start">
                    {c.variants.map((v) => <Link key={v.slug} href={`/design/${v.slug}`}>{v.label}</Link>)}
                  </Stack>
                ) : (
                  <Grid gap="lg">
                    {c.variants.map(({ label, slug, View }) => (
                      <Stack key={slug} gap="sm">
                        <Text size="xs" tone="muted">{label}</Text>
                        <Box id={`preview-${slug}`}><View /></Box>
                      </Stack>
                    ))}
                  </Grid>
                )}
              </Stack>
            </Section>
          ))}
        </Stack>
      </Box>
    </AppShell>
  );
}
