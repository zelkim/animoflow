import { useId, type ReactNode } from 'react';
import { Heading } from '../../atoms/Heading';
import { Icon } from '../../atoms/Icon';
import { Text } from '../../atoms/Text';
import { cx } from '../../lib/cx';
import { CourseBox } from '../../molecules/CourseBox';
import { ShowMore } from '../../molecules/ShowMore';

export interface PathCourse {
  code: string;
  title?: string;
  units?: number | null | undefined;
  nonAcademic?: boolean;
  href: string;
  /** Only has to be taken, not passed. */
  soft?: boolean;
  /** A small line under the name. */
  detail?: string;
}
export interface CoursePathProps {
  /** The course in the middle. */
  course: Omit<PathCourse, 'href' | 'soft' | 'detail'>;
  before: readonly PathCourse[];
  /** Taken in the same term. */
  together?: readonly PathCourse[];
  after: readonly PathCourse[];
  /** What to say when a side has no courses. */
  noneBefore: ReactNode;
  noneAfter: ReactNode;
  /** How many courses a side shows at first. */
  first?: number;
}

const MEANING = {
  before: { hard: 'Pass it first:', soft: 'Take it first, passing is not needed:' },
  after: { hard: 'Needs this course passed:', soft: 'Needs this course taken:' },
};
const allSoft = (courses: readonly PathCourse[]) => courses.every((c) => c.soft);

export function CoursePath({ course, before, together = [], after, noneBefore, noneAfter, first = 6 }: CoursePathProps) {
  const all = [...before, ...after];
  return (
    // It follows the room it has, not the screen: with large text or beside something else it runs downward too.
    <div className="@container flex min-w-0 flex-col gap-4">
      <div className="grid min-w-0 gap-3 @path:path-columns @path:gap-0">
        <Side title="Before this course" none={noneBefore}>
          {before.length > 0 && <ShowMore first={first} items={before.map((c) => ({ key: c.code, content: <Step course={c} side="before" /> }))} />}
        </Side>
        {before.length > 0 && <Down />}
        <div className="flex min-w-0 flex-col gap-3">
          <span className="@path:text-center"><Text as="span" size="md" tone="muted">This course</Text></span>
          <div className="flex items-start">
            {before.length > 0 && <Wire soft={allSoft(before)} arrow />}
            <div className="flex w-course-w shrink-0 flex-col gap-3">
              <CourseBox {...course} selected />
              {together.length > 0 && (
                <Side title="Take together with" small>
                  <ShowMore first={first} items={together.map((c) => ({ key: c.code, content: <Name course={c} /> }))} />
                </Side>
              )}
            </div>
            {after.length > 0 && <Wire soft={allSoft(after)} />}
          </div>
        </div>
        {after.length > 0 && <Down />}
        <Side title="After this course" none={noneAfter} padded={after.length === 0}>
          {after.length > 0 && <ShowMore first={first} items={after.map((c) => ({ key: c.code, content: <Step course={c} side="after" /> }))} />}
        </Side>
      </div>
      {all.length > 0 && (
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          {all.some((c) => !c.soft) && <Key>Has to be passed</Key>}
          {all.some((c) => c.soft) && <Key soft>Only has to be taken</Key>}
        </div>
      )}
    </div>
  );
}

function Side({ title, none, small = false, padded = false, children }: { title: string; none?: ReactNode; small?: boolean; padded?: boolean; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cx('flex min-w-0 flex-col', small ? 'gap-1' : 'gap-3', padded && '@path:pl-6')}>
      {small ? <span id={id}><Text as="span" size="xs" tone="muted">{title}</Text></span> : <Heading level={2} size="sm" id={id}>{title}</Heading>}
      {children || <Text tone="muted">{none}</Text>}
    </section>
  );
}

/** One course with its piece of the arrow. Each row draws its own, so names of any length fit. */
function Step({ course, side }: { course: PathCourse; side: keyof typeof MEANING }) {
  return (
    <>
      <span className="sr-only">{MEANING[side][course.soft ? 'soft' : 'hard']}</span>
      <div className={cx('relative min-w-0 pb-3', side === 'after' && '@path:pl-6')}>
        <span aria-hidden="true" className={cx('absolute top-0 hidden h-course-h items-center @path:flex', side === 'before' ? 'right-0 left-course-w' : 'left-0 w-6')}>
          <Line soft={course.soft} />
          {side === 'after' && <Head />}
        </span>
        <span aria-hidden="true" className={cx('path-rail hidden bg-wire @path:block', side === 'before' ? 'right-0' : 'left-0')} />
        <Name course={course} />
      </div>
    </>
  );
}

function Name({ course: { code, title, units, nonAcademic = false, href, soft, detail } }: { course: PathCourse }) {
  return (
    <a href={href} className="group relative flex min-w-0 items-center gap-3 rounded-md @path:w-fit @path:max-w-full @path:flex-col @path:items-start @path:gap-1">
      <CourseBox code={code} title={title ?? ''} units={units} nonAcademic={nonAcademic} />
      <span className="flex min-w-0 flex-col @path:pr-3">
        {title && <span aria-hidden="true" className="text-sm wrap-anywhere text-ink decoration-accent underline-offset-4 group-hover:underline">{title}</span>}
        {soft && <span aria-hidden="true" className="text-xs text-ink @path:hidden">Passing is not needed</span>}
        {detail && <span className="text-xs wrap-anywhere text-muted">{detail}</span>}
      </span>
    </a>
  );
}

const Line = ({ soft = false }: { soft?: boolean | undefined }) => <span className={cx('min-w-0 flex-1 border-t border-wire', soft && 'border-dotted')} />;
const Head = () => <svg aria-hidden="true" viewBox="0 0 6 8" className="h-2 shrink-0 fill-wire"><path d="M0 0 6 4 0 8z" /></svg>;
/** Joins the middle box to a side. */
const Wire = ({ soft, arrow = false }: { soft: boolean; arrow?: boolean }) => <span aria-hidden="true" className="hidden h-course-h w-6 shrink-0 items-center @path:flex"><Line soft={soft} />{arrow && <Head />}</span>;
/** In a narrow space the chart runs downward. */
const Down = () => <span aria-hidden="true" className="flex text-muted @path:hidden"><Icon name="arrow-down" size="sm" /></span>;
const Key = ({ soft = false, children }: { soft?: boolean; children: string }) => (
  <span className="hidden items-center gap-2 @path:flex"><span aria-hidden="true" className="flex w-8 items-center"><Line soft={soft} /><Head /></span><Text as="span" size="xs" tone="muted">{children}</Text></span>
);
