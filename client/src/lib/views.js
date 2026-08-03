import ListView from '../views/ListView.jsx';
import BoardView from '../views/BoardView.jsx';
import ByAssigneeView from '../views/ByAssigneeView.jsx';
import MilestoneView from '../views/MilestoneView.jsx';
import ByTagView from '../views/ByTagView.jsx';
import CapacityView from '../views/CapacityView.jsx';

// Central registry of backlog views. Each view receives the same props
// (items, members, milestones, allTags, onUpdate, onRemove, getOrCreateTag)
// and is free to group/filter/lay out the items however it wants — the API
// always returns the full item list, so adding a view is just a new entry
// here plus, if needed, a migration to add the underlying field.
export const VIEWS = [
  { id: 'list', label: 'List', component: ListView },
  { id: 'board', label: 'Board', component: BoardView },
  { id: 'assignee', label: 'By Assignee', component: ByAssigneeView },
  { id: 'milestone', label: 'Milestones', component: MilestoneView },
  { id: 'tag', label: 'By Tag', component: ByTagView },
  { id: 'capacity', label: 'Capacity', component: CapacityView },
];
