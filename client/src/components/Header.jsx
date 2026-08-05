import { TABS } from '../lib/tabs.js';

export default function Header({ activeTab, onChangeTab, onManageTeam, onManageMilestones, onManageTags }) {
  return (
    <header className="app-header">
      <h1>Scrum Board</h1>
      <nav className="view-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={tab.id === activeTab ? 'active' : ''}
            onClick={() => onChangeTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <div className="header-right">
        <button onClick={onManageTeam}>Team</button>
        <button onClick={onManageMilestones}>Milestones</button>
        <button onClick={onManageTags}>Tags</button>
      </div>
    </header>
  );
}
