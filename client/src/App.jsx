import { useState } from 'react';
import { api } from './api/client.js';
import { useCollection } from './hooks/useCollection.js';
import { useCurrentUser } from './hooks/useCurrentUser.js';
import { VIEWS } from './lib/views.js';
import Header from './components/Header.jsx';
import BacklogItemForm from './components/BacklogItemForm.jsx';
import TeamMemberManager from './components/TeamMemberManager.jsx';
import MilestoneManager from './components/MilestoneManager.jsx';
import TagManager from './components/TagManager.jsx';
import TagFilterBar from './components/TagFilterBar.jsx';

export default function App() {
  const teamMembers = useCollection(api.teamMembers);
  const backlogItems = useCollection(api.backlogItems);
  const milestones = useCollection(api.milestones);
  const tags = useCollection(api.tags);
  const [currentUserId, setCurrentUserId] = useCurrentUser();
  const [activeView, setActiveView] = useState(VIEWS[0].id);
  const [activeModal, setActiveModal] = useState(null); // 'team' | 'milestones' | 'tags' | null
  const [activeTagIds, setActiveTagIds] = useState([]);

  const ActiveViewComponent = VIEWS.find((v) => v.id === activeView)?.component ?? VIEWS[0].component;

  const getOrCreateTag = async (name) => tags.create({ name });

  const visibleItems =
    activeTagIds.length === 0
      ? backlogItems.items
      : backlogItems.items.filter((item) => activeTagIds.every((id) => item.tag_ids.includes(id)));

  return (
    <div className="app">
      <Header
        members={teamMembers.items}
        currentUserId={currentUserId}
        onChangeCurrentUser={setCurrentUserId}
        activeView={activeView}
        onChangeView={setActiveView}
        onManageTeam={() => setActiveModal('team')}
        onManageMilestones={() => setActiveModal('milestones')}
        onManageTags={() => setActiveModal('tags')}
      />

      <main className="app-main">
        <BacklogItemForm
          members={teamMembers.items}
          milestones={milestones.items}
          allTags={tags.items}
          defaultAssigneeId={currentUserId}
          onCreate={backlogItems.create}
          getOrCreateTag={getOrCreateTag}
        />

        <TagFilterBar allTags={tags.items} activeTagIds={activeTagIds} onChange={setActiveTagIds} />

        {backlogItems.error && <p className="error">{backlogItems.error}</p>}

        {!backlogItems.loading && (
          <ActiveViewComponent
            items={visibleItems}
            members={teamMembers.items}
            milestones={milestones.items}
            allTags={tags.items}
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
