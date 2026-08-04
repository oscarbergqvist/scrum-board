import { useEffect } from 'react';

// Grows a textarea to fit its content instead of scrolling/clipping.
// `extraDeps` lets a caller force a resize on remount (e.g. when the field
// switches from hidden to visible and the DOM node is freshly created).
export function useAutosizeTextarea(ref, value, extraDeps = []) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, ...extraDeps]);
}
