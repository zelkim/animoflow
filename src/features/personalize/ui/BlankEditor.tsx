import { useMemo, useRef, useState } from 'react';
import { AppHeader, Button, EmptyState, Field, IconButton, Notice, Stack, Text, Tooltip } from '@/design-system';
import { addCourse, findCircles, moveCourse, relate } from '@/flowchart/engine';
import { CourseEditor, Overview, Workspace, type WorkspaceHandle } from '@/flowchart/react';
import { LINKS, versionPath } from '@/shared/navigation';
import { useUndoKey } from '@/shared/useSaved';
import { keepView } from '@/shared/useView';
import { isBlank, removeIn, renameIn, type Blank } from '../model/blank';
import { marksOf } from '../model/marks';
import { useVersion } from '../model/useVersion';
import { withChange, withName } from '../model/version';
import { DangerZone } from './DangerZone';
import { EditPanel } from './EditPanel';
import { gradeColumn } from './Grades';
import { ShareDialog } from './ShareDialog';
import { status } from './status';

const header = <AppHeader links={LINKS} current="/mine" />;

/** A flowchart a student makes from nothing: they edit the courses too, not only how they look. */
export function BlankEditor({ start }: { start: Blank }) {
  const { version, saved, change, undo, canUndo } = useVersion(start, {
    onFirstSave: (v) => window.history.replaceState(null, '', keepView(versionPath(v.id))),
  });
  const page = useRef<WorkspaceHandle>(null);
  const [sharing, setSharing] = useState(false);
  const marks = useMemo(() => marksOf(version), [version]);
  const own = isBlank(version) ? version : start;
  const edit = (to: (v: Blank) => Blank, label?: string) => change((v) => (isBlank(v) ? to(v) : v), label);
  useUndoKey(undo);

  const add = () => {
    const { draft, code } = addCourse(own);
    edit(() => draft);
    page.current?.pick(code);
  };
  return (
    <>
      <Workspace
        header={header}
        title={version.name || 'Untitled flowchart'}
        program={version.program}
        id={version.batchId}
        own={own}
        handle={page}
        marks={marks}
        onMove={(box, to) => edit((v) => moveCourse(v, box.key, to))}
        onConnect={(from, to) => edit((v) => relate(v, to.code, 'pre', from.code))}
        extra={(scene) => gradeColumn(scene, version, (key, grade) => change((v) => withChange(v, key, { grade })))}
        empty={<EmptyState reason="first-use" icon="flow" title={own.courses.length ? 'No course has a term' : 'No courses yet'} body="Add your courses one by one. Arrows and totals follow by themselves." action={{ label: 'Add your first course', onClick: add }} />}
        tools={
          <>
            <Button size="sm" variant="primary" icon="plus" onClick={add}>Add a course</Button>
            <Button size="sm" icon="share" onClick={() => setSharing(true)}>Share</Button>
            <Tooltip text="Undo"><IconButton icon="undo" label="Undo" disabled={!canUndo} onClick={undo} /></Tooltip>
          </>
        }
        sideLabel="About this flowchart"
        side={({ scene, picked, selected, select }) => {
          const course = own.courses.find((c) => c.code === selected?.key.replace(/#2$/, ''));
          return (
            <Stack gap="lg">
              {saved === 'failed' && <Notice tone="danger" title="This flowchart could not be saved">Your browser is out of room or blocks storage. Use Share, then Save to a file, to keep your work.</Notice>}
              {course ? (
                <CourseEditor key={selected?.turn} draft={own} course={course} change={edit} rename={renameIn} remove={removeIn} onRename={(code) => page.current?.follow(code)} onClose={() => select(null)}>
                  {picked && scene && <EditPanel scene={scene} details={picked} version={version} change={change} withTerm={false} />}
                </CourseEditor>
              ) : (
                <>
                  <Field label="Name" value={version.name} maxLength={60} hint={status(saved)} onChange={(name) => change((v) => withName(v, name), 'name')} />
                  <Text tone="muted">{`This is your own flowchart, not of any program. School years are counted from ID ${version.batchId}. With a mouse, drag a course to another term, or drag from the dot on its right side to draw an arrow.`}</Text>
                  {findCircles(own.courses).map((p) => <Notice key={p.text} tone="warning" title="These courses can never be taken">{p.text}</Notice>)}
                  {scene && own.courses.length > 0 && <Overview scene={scene} onOption={(code) => page.current?.pick(code)} />}
                  {version.updatedAt && <DangerZone version={version} />}
                </>
              )}
            </Stack>
          );
        }}
      />
      <ShareDialog version={version} open={sharing} onClose={() => setSharing(false)} />
    </>
  );
}
