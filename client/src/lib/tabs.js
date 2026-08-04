import BoardView from '../views/BoardView.jsx';
import DashboardView from '../views/DashboardView.jsx';

// Two top-level tabs. Board covers every way of looking at the backlog
// (flat list or grouped by status/assignee/milestone/tag) via its groupMode
// prop — see BoardView.jsx. Dashboard is the one view that's graphical
// rather than a list of items, so it stays a separate tab.
export const TABS = [
  { id: 'board', label: 'Board', component: BoardView },
  { id: 'dashboard', label: 'Dashboard', component: DashboardView },
];
