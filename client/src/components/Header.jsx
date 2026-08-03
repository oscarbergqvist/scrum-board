import WhoAmI from './WhoAmI.jsx';
import { VIEWS } from '../lib/views.js';

export default function Header({
  members,
  currentUserId,
  onChangeCurrentUser,
  activeView,
  onChangeView,
  onManageTeam,
}) {
  return (
    <header className="app-header">
      <h1>Scrum Board</h1>
      <nav className="view-tabs">
        {VIEWS.map((view) => (
          <button
            key={view.id}
            className={view.id === activeView ? 'active' : ''}
            onClick={() => onChangeView(view.id)}
          >
            {view.label}
          </button>
        ))}
      </nav>
      <div className="header-right">
        <WhoAmI members={members} currentUserId={currentUserId} onChange={onChangeCurrentUser} />
        <button onClick={onManageTeam}>Manage team</button>
      </div>
    </header>
  );
}
