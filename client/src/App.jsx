import { useState } from 'react';
import { api } from './api/client.js';
import { useCollection } from './hooks/useCollection.js';
import { TABS } from './lib/tabs.js';
import { EMPTY_FILTERS, itemMatchesFilters } from './lib/filters.js';
import Header from './components/Header.jsx';
import BacklogItemForm from './components/BacklogItemForm.jsx';
import TeamMemberManager from './components/TeamMemberManager.jsx';
import MilestoneManager from './components/MilestoneManager.jsx';
import TagManager from './components/TagManager.jsx';
import FilterBar from './components/FilterBar.jsx';
import FieldVisibilityToggle from './components/FieldVisibilityToggle.jsx';

const ALL_FIELDS = ['status', 'assignees', 'milestone', 'tags'];

export default function App() {
  const teamMembers = useCollection(api.teamMembers);
  const backlogItems = useCollection(api.backlogItems);
  const milestones = useCollection(api.milestones);
  const tags = useCollection(api.tags);
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [groupMode, setGroupMode] = useState('none');
  const [activeModal, setActiveModal] = useState(null); // 'team' | 'milestones' | 'tags' | null
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  // Items are collapsed by default; this tracks which ones are expanded.
  const [expandedItemIds, setExpandedItemIds] = useState(new Set());
  const [visibleFields, setVisibleFields] = useState(ALL_FIELDS);

  const ActiveTabComponent = TABS.find((t) => t.id === activeTab)?.component ?? TABS[0].component;

  const getOrCreateTag = async (name) => tags.create({ name });

  const toggleItemCollapse = (id) => {
    setExpandedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const collapseAll = () => setExpandedItemIds(new Set());
  const expandAll = () => setExpandedItemIds(new Set(backlogItems.items.map((item) => item.id)));

  // Filters only apply to the Board tab — Dashboard always reflects the
  // whole team's current in-progress capacity, not a filtered slice of it.
  const visibleItems =
    activeTab === 'board'
      ? backlogItems.items.filter((item) => itemMatchesFilters(item, filters))
      : backlogItems.items;

  return (
    <div className="app">
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onManageTeam={() => setActiveModal('team')}
        onManageMilestones={() => setActiveModal('milestones')}
        onManageTags={() => setActiveModal('tags')}
      />

      <main className="app-main">
        {activeTab === 'board' && (
          <BacklogItemForm
            members={teamMembers.items}
            milestones={milestones.items}
            allTags={tags.items}
            onCreate={backlogItems.create}
            getOrCreateTag={getOrCreateTag}
          />
        )}

        {activeTab === 'board' && (
          <div className="view-toolbar">
            <FilterBar
              members={teamMembers.items}
              milestones={milestones.items}
              allTags={tags.items}
              filters={filters}
              onChange={setFilters}
            />
            <select
              className="toolbar-select"
              value={groupMode}
              onChange={(e) => setGroupMode(e.target.value)}
            >
              <option value="none">No grouping (List)</option>
              <option value="status">Group by Status</option>
              <option value="assignee">Group by Assignee</option>
              <option value="milestone">Group by Milestone</option>
              <option value="tag">Group by Tag</option>
            </select>
            <FieldVisibilityToggle visibleFields={visibleFields} onChange={setVisibleFields} />
            <div className="collapse-controls">
              <button type="button" className="link-button" onClick={collapseAll}>
                Collapse all
              </button>
              <button type="button" className="link-button" onClick={expandAll}>
                Expand all
              </button>
            </div>
          </div>
        )}

        {backlogItems.error && <p className="error">{backlogItems.error}</p>}

        {!backlogItems.loading && (
          <ActiveTabComponent
            items={visibleItems}
            members={teamMembers.items}
            milestones={milestones.items}
            allTags={tags.items}
            groupMode={groupMode}
            expandedItemIds={expandedItemIds}
            onToggleCollapse={toggleItemCollapse}
            visibleFields={visibleFields}
            onUpdate={backlogItems.update}
            onRemove={backlogItems.remove}
            getOrCreateTag={getOrCreateTag}
          />
        )}
      </main>

      {activeModal === 'team' && (
        <TeamMemberManager
          members={teamMembers.items}
          onCreate={teamMembers.create}
          onRemove={teamMembers.remove}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'milestones' && (
        <MilestoneManager
          milestones={milestones.items}
          onCreate={milestones.create}
          onRemove={milestones.remove}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'tags' && (
        <TagManager
          tags={tags.items}
          onCreate={tags.create}
          onRemove={tags.remove}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}
