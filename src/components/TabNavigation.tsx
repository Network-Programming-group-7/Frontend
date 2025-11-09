import React from 'react';

interface Tab {
  id: string;
  label: string;
  icon: string;
}

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const tabs: Tab[] = [
  { id: 'students', label: 'Students', icon: '👥' },
  { id: 'lecturers', label: 'Lecturers', icon: '👨‍🏫' },
  { id: 'batches', label: 'Batches', icon: '🎓' },
  { id: 'modules', label: 'Modules', icon: '📚' },
  { id: 'exams', label: 'Exams', icon: '📅' },
];

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav className="tab-navigation">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          <span className="tab-icon">{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  );
};

export default TabNavigation;
