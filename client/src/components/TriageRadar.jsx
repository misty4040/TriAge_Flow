import { useState } from 'react';
import { getRadarPosition } from '../utils/issueHelpers.js';

export function TriageRadar({ issues, onSelectIssue }) {
  const [hovered, setHovered] = useState(null);

  const radarIssues = issues.filter(
    (issue) =>
      issue.status !== 'resolved' &&
      (issue.priority === 'critical' || issue.priority === 'high')
  );

  return (
    <div className="radar-wrap" aria-label="Triage radar">
      <svg
        className="radar-svg"
        viewBox="0 0 360 360"
        role="img"
        aria-label={`Radar showing ${radarIssues.length} unresolved critical or high priority issues`}
      >
        <defs>
          <linearGradient id="radarSweepGrad" x1="50%" y1="50%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Amethyst concentric rings */}
        <circle cx="180" cy="180" r="46" fill="none" stroke="#7B3FE4" strokeOpacity="0.45" strokeWidth="1" />
        <circle cx="180" cy="180" r="96" fill="none" stroke="#7B3FE4" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="180" cy="180" r="148" fill="none" stroke="#7B3FE4" strokeOpacity="0.28" strokeWidth="1" />

        {/* Faint crosshairs */}
        <line x1="180" y1="16" x2="180" y2="344" stroke="#2A2340" strokeWidth="1" />
        <line x1="16" y1="180" x2="344" y2="180" stroke="#2A2340" strokeWidth="1" />

        {/* 8s Cyan sweep */}
        <g className="radar-sweep">
          <path d="M180,180 L180,32 A148,148 0 0,1 285,75 Z" fill="url(#radarSweepGrad)" />
          <line x1="180" y1="180" x2="180" y2="32" stroke="#00E5FF" strokeOpacity="0.85" strokeWidth="1.5" />
        </g>

        {/* Center anchor */}
        <circle cx="180" cy="180" r="3" fill="#00E5FF" />

        {/* Deterministic issue dots */}
        {radarIssues.map((issue) => {
          const { cx, cy } = getRadarPosition(issue);
          const isCritical = issue.priority === 'critical';
          return (
            <circle
              key={issue._id}
              cx={cx}
              cy={cy}
              r={isCritical ? 6 : 5}
              fill={isCritical ? '#FF4D6D' : '#7B3FE4'}
              stroke="#000000"
              strokeWidth="1.5"
              className="radar-dot"
              tabIndex={0}
              role="button"
              aria-label={`${issue.priority} issue: ${issue.title}`}
              onMouseEnter={() => setHovered(issue)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(issue)}
              onBlur={() => setHovered(null)}
              onClick={() => onSelectIssue(issue)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectIssue(issue);
                }
              }}
            />
          );
        })}
      </svg>

      {hovered && (
        <div className="radar-tooltip" role="status">
          {hovered.title}
        </div>
      )}
    </div>
  );
}
