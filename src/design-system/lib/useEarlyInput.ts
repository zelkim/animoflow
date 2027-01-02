import { useEffect, useRef, useState, useSyncExternalStore, type Ref } from 'react';

const never = () => () => {};

/**
 * A page arrives as HTML and can be typed into before its JavaScript runs. React does not report what was
 * entered in that time, so the text would be on screen while the app thinks the field is empty.
 * Returns the ref for the control.
 */
export function useEarlyInput<T extends { value: string }>(value: string, onChange: (value: string) => void, outer?: Ref<T>) {
  // True only while taking over HTML that was already there. Anything drawn later has the right value.
  const takingOver = useSyncExternalStore(never, () => false, () => true);
  const [wasThere] = useState(takingOver);
  const control = useRef<T>(null);
  useEffect(() => {
    if (wasThere && control.current && control.current.value !== value) onChange(control.current.value);
  }, []);
  return (element: T | null) => {
    control.current = element;
    if (typeof outer === 'function') outer(element);
    else if (outer) outer.current = element;
  };
}
