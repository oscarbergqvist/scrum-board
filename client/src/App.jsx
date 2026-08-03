import { useState } from 'react';
import { api } from './api/client.js';
import { useCollection } from './hooks/useCollection.js';
import { useCurrentUser } from './hooks/useCurrentUser.js';
import { VIEWS } from './lib/views.js';
import Header from './components/Header.jsx';
import BacklogItemForm from './components/BacklogItemForm.jsx';
import TeamMemberManager from './components/TeamMemberManager.jsx';

export default function App() {
  const teamMembers = useCollection(api.teamMembers);
  const backlogItems = useCollection(api.backlogItems);
  const [currentUserId, setCurrentUserId] = useCurrentUser();
  const [activeView, setActiveView] = useState(VIEWS[0].id);
  const [managingTeam, setManagingTeam] = useState(false);

  const ActiveViewComponent = VIEWS.find((v) => v.id === activeView)?.component ?? VIEWS[0].component;

  return (
    <div className="app">
      <Header
        members={teamMembers.items}
        currentUserId={currentUserId}
        onChangeCurrentUser={setCurrentUserId}
        activeView={activeView}
        onChangeView={setActiveView}
        onManageTeam={() => setManagingTeam(true)}
      />

      <main className="app-main">
        <BacklogItemForm
          members={teamMembers.items}
          defaultAssigneeId={currentUserId}
          onCreate={backlogItems.create}
        />

        {backlogItems.error && <p className="error">{backlogItems.error}</p>}

        {!backlogItems.loading && (
          <ActiveViewComponent
            items={backlogItems.items}
            members={teamMembers.items}
            onUpdate={backlogItems.update}
            onRemove={backlogItems.remove}
          />
        )}
      </main>

      {managingTeam && (
        <TeamMemberManager
          members={teamMembers.items}
          onCreate={teamMembers.create}
          onRemove={teamMembers.remove}
          onClose={() => setManagingTeam(false)}
        />
      )}
    </div>
  );
}
