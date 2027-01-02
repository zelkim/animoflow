import { CourseBox, Link, Stack, Text } from '@/design-system';
import { coursePath } from '@/shared/navigation';

interface CourseRowProps {
  code: string;
  title: string;
  units?: number | null | undefined;
  nonAcademic?: boolean;
  /** Small lines under the name. */
  details: string[];
}
/** A course in a list: its box as on a flowchart, with the name beside it. All of it leads to its page. */
export function CourseRow({ code, title, units, nonAcademic = false, details }: CourseRowProps) {
  return (
    <Link kind="item" href={coursePath(code)}>
      <Stack direction="row" gap="md" align="center">
        <CourseBox code={code} units={units} nonAcademic={nonAcademic} />
        <Stack gap="none">
          <Text>{title || 'No title'}</Text>
          {details.map((d) => <Text key={d} size="xs" tone="muted">{d}</Text>)}
        </Stack>
      </Stack>
    </Link>
  );
}
