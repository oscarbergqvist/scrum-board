import ListView from '../views/ListView.jsx';
import BoardView from '../views/BoardView.jsx';
import ByAssigneeView from '../views/ByAssigneeView.jsx';

// Central registry of backlog views. Each view receives the same props
// (items, members, onUpdate, onRemove) and is free to group/filter/lay out
// the items however it wants — the API always returns the full item list,
// so adding a view (e.g. Calendar, By Milestone) is just a new entry here
// plus, if needed, a migration to add the underlying field (due_date,
// milestone_id, ...) to backlog_items.
export const VIEWS = [
  { id: 'list', label: 'List', component: ListView },
  { id: 'board', label: 'Board', component: BoardView },
  { id: 'assignee', label: 'By Assignee', component: ByAssigneeView },
];
