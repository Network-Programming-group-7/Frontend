import React from "react";
import { MdCalendarMonth } from "react-icons/md";
import { FaArrowUp } from "react-icons/fa";

const stats = [
  {
    label: "Total Modules",
    value: "3",
    icon: <FaArrowUp className="stats-icon" />,
  },
  {
    label: "Average Mark",
    value: "85.0%",
    valueClass: "stats-green",
    icon: <FaArrowUp className="stats-icon" />,
  },
  {
    label: "Current Semester",
    value: "5",
    icon: <MdCalendarMonth className="stats-calendar" />,
  },
];

const StatsOverview: React.FC = () => (
  <section className="stats-container">
    {stats.map((stat) => (
      <div className="stats-card" key={stat.label}>
        <div className="stats-label">{stat.label}</div>
        <div className={`stats-value ${stat.valueClass || ""}`}>
          {stat.value}
        </div>
        {stat.icon}
      </div>
    ))}
  </section>
);

export default StatsOverview;