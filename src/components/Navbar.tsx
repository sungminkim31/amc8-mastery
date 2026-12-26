import {
  BookOpen,
  Calendar,
  Clock,
  Flame,
  Lock,
  RefreshCw,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppView, UserProgress } from '../types/amc8';

interface NavbarProps {
  view: AppView;
  progress: UserProgress;
  dueMistakesCount: number;
  onNavigate: (view: AppView) => void;
  onToggleSound: () => void;
  onOpenSync: () => void;
}

export function Navbar({
  view,
  progress,
  dueMistakesCount,
  onNavigate,
  onToggleSound,
  onOpenSync,
}: NavbarProps) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          id="nav-brand-home"
          className="brand-btn"
          onClick={() => onNavigate({ kind: 'home' })}
        >
          <span className="brand-mark">A8</span>
          <span className="brand-title">AMC 8 Mastery</span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          <button
            id="nav-skill-tree"
            className={`nav-pill ${view.kind === 'home' || view.kind === 'lesson' || view.kind === 'drill' ? 'active' : ''}`}
            onClick={() => onNavigate({ kind: 'home' })}
          >
            <BookOpen size={15} />
            Skill Tree
          </button>
          <button
            id="nav-daily"
            className={`nav-pill ${view.kind === 'daily' ? 'active' : ''}`}
            onClick={() => onNavigate({ kind: 'daily' })}
          >
            <Calendar size={15} />
            Daily 5
          </button>
          <button
            id="nav-mock-exams"
            className={`nav-pill ${view.kind === 'mock-hub' || view.kind === 'mock-run' ? 'active' : ''}`}
            onClick={() => onNavigate({ kind: 'mock-hub' })}
          >
            <Clock size={15} />
            Mock Exams
          </button>
          <button
            id="nav-mistakes"
            className={`nav-pill ${view.kind === 'mistakes' || view.kind === 'mistake-review' ? 'active' : ''}`}
            onClick={() => onNavigate({ kind: 'mistakes' })}
          >
            <ShieldAlert size={15} />
            Mistakes
            {dueMistakesCount > 0 && (
              <span className="nav-badge-count">{dueMistakesCount}</span>
            )}
          </button>
        </nav>

        <div className="nav-actions">
          <span className="stat-chip" title="Current practice streak">
            <Flame size={14} color="#ea580c" />
            {progress.streakDays}d
          </span>
          <span className="stat-chip" title="Total XP earned">
            {progress.xp} XP
          </span>
          <button
            id="nav-sync-btn"
            className="icon-btn"
            title="Sync progress across devices"
            onClick={onOpenSync}
          >
            <RefreshCw size={16} />
          </button>
          <button
            id="nav-sound-btn"
            className="icon-btn"
            title={progress.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            onClick={onToggleSound}
          >
            {progress.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            id="nav-parent-btn"
            className={`icon-btn ${view.kind === 'parent' ? 'active' : ''}`}
            title="Parent Dashboard (PIN-protected)"
            onClick={() => onNavigate({ kind: 'parent' })}
          >
            <Lock size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
