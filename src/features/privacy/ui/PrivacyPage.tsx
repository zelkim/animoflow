import type { ReactNode } from 'react';
import { AppHeader, AppShell, Box, Heading, Link, Section, Stack, Text } from '@/design-system';
import { LINKS } from '@/shared/navigation';
import { SOURCE_DAYS } from '@/shared/submission';

const CONTACT = 'hey@animo.li';

/** Every sentence here describes something the code does. Change both together. */
export function PrivacyPage() {
  return (
    <AppShell header={<AppHeader links={LINKS} current="/privacy" />}>
      <Box padding="lg">
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>Privacy</Heading>
            <Text tone="muted">Last changed in January 2027</Text>
            <Text>You can look at flowcharts and make your own versions without an account, and animoflow stores nothing about you. It only does when you sign in to submit or review an official flowchart.</Text>
          </Stack>

          <Section title="What we keep">
            <Stack gap="md">
              <Part title="When you sign in with Google">
                <Item>Your name and email, so a reviewer can reach you, and the number Google uses for your account, to recognize you next time.</Item>
                <Item>When you joined, and that you are signed in, for up to a week at a time.</Item>
              </Part>
              <Part title="When you send a flowchart">
                <Item>The flowchart, your note, the file you add as its source, when you sent it, and what a reviewer decided.</Item>
              </Part>
              <Part title="When you review">
                <Item>Which flowcharts you decided on, and your reasons.</Item>
              </Part>
              <Part title="What we do not keep">
                <Item>Your Google password, which we never see, your profile picture, or any access to your Google account.</Item>
                <Item>Your IP address or browser details next to your account.</Item>
                <Item>Anything for ads or for tracking you. There is none of either.</Item>
              </Part>
            </Stack>
          </Section>

          <Section title="What stays on your device">
            <Stack as="ul" gap="sm">
              <Item>Your own versions and your drafts are stored in your browser. We do not receive them unless you submit a draft.</Item>
              <Item>The ID number you choose and the last three flowcharts you opened are remembered in your browser only. Choose any ID number, or Forget these, to clear them.</Item>
              <Item>Grades you enter stay in your browser. They leave it only when you turn them on for a share link, or save your version to a file.</Item>
              <Item>Notes you dismiss are remembered in your browser only, so they do not come back.</Item>
              <Item>A share link holds the whole version, notes included. Whoever has the link can read it, but it does not pass through us.</Item>
              <Item>Cookies only for signing in and keeping you signed in. None before that.</Item>
            </Stack>
          </Section>

          <Section title="Who sees it">
            <Stack as="ul" gap="sm">
              <Item>Reviewers see your name, email, note and file together with the flowchart you sent.</Item>
              <Item>Everyone sees an approved flowchart, marked as sent by a student. It never says which one.</Item>
              <Item>Google knows that you signed in here. Flowcharts come from api.animo.li, which your browser asks directly.</Item>
              <Item>We do not sell or pass on anything.</Item>
            </Stack>
          </Section>

          <Section title="How long we keep it">
            <Stack as="ul" gap="sm">
              <Item>{`The file you add is erased ${SOURCE_DAYS} days after a decision, or after you withdraw the flowchart.`}</Item>
              <Item>Everything else stays until you delete your account.</Item>
              <Item>When you delete it, your name, email, notes, files and everything that was not approved are erased at once. Approved flowcharts stay, with nothing that says they came from you. If you were a reviewer, your decisions and reasons stay without your name.</Item>
            </Stack>
          </Section>

          <Section title="Your rights">
            <Stack gap="sm">
              <Text>The Data Privacy Act of 2012 (Republic Act No. 10173) lets you ask what we hold about you, get a copy, correct it, object to its use, and have it erased.</Text>
              <Text>To erase it, go to <Link href="/submit">Submit</Link>, sign in and choose Delete my account. For anything else, write to <Link href={`mailto:${CONTACT}`}>{CONTACT}</Link>.</Text>
              <Text>If we do not solve it, you can complain to the <Link href="https://privacy.gov.ph" external>National Privacy Commission</Link>.</Text>
            </Stack>
          </Section>
        </Stack>
      </Box>
    </AppShell>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap="sm">
      <Heading level={3} size="sm">{title}</Heading>
      <Stack as="ul" gap="sm">{children}</Stack>
    </Stack>
  );
}
function Item({ children }: { children: ReactNode }) {
  return <Box as="li"><Text>{children}</Text></Box>;
}
