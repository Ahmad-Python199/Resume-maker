import { scoreColor } from '../utils/helpers';

/**
 * SVG circular progress ring showing an ATS score.
 * @param {number} score   0–100
 * @param {number} size    Diameter in px (default 160)
 */
export default function ScoreRing({ score = 0, size = 160, label = 'ATS Score' }) {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(score, 0), 100);
  const offset = circumference - (progress / 100) * circumference;
  const color = scoreColor(score);

  return (
    <div className="score-ring-container">
      <div className="score-ring" style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Background ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--color-surface-3)"
            strokeWidth="10"
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ transition: 'stroke-dashoffset 1s ease, stroke 0.3s ease' }}
          />
        </svg>
        {/* Center value */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <span className="score-ring-value" style={{ color }}>
            {Math.round(progress)}
          </span>
          <span style={{ fontSize: '11px', color: 'var(--color-text-dim)', fontWeight: 500 }}>
            / 100
          </span>
        </div>
      </div>
      <span className="score-ring-label">{label}</span>
    </div>
  );
}
