import { useCallback, useState } from 'react';

const STORAGE_KEY = 'scrum-board:current-user-id';

// Lightweight "who am I" identity for a no-login intranet app: just picking
// a name from the team member list, remembered per browser.
export function useCurrentUser() {
  const [currentUserId, setCurrentUserIdState] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? Number(stored) : null;
  });

  const setCurrentUserId = useCallback((id) => {
    setCurrentUserIdState(id);
    if (id === null) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, String(id));
    }
  }, []);

  return [currentUserId, setCurrentUserId];
}
