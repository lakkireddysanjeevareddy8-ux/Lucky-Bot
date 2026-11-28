import React, { useState } from 'react';
import { Sparkles, Play, Download, Trash2, Tag, Calendar, Clock, Search } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { AnimationSequence } from '../../types';

export const AnimationLibrarySection: React.FC = () => {
  const { library, currentAnimation, setCurrentAnimation, setActiveSection, deleteFromLibrary } = useStudioStore();
  const [filterEmotion, setFilterEmotion] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Default canned companion routines if user hasn't generated many yet
  const defaultRoutines: AnimationSequence[] = [
    {
      id: 'lib_happy_greet',
      name: 'Joyful Welcome & Greeting',
      description: 'Energetic greeting with excited arm flaps and cheerful chirping.',
      prompt: 'Be super happy to see user, flap arms excitedly',
      createdAt: '2026-11-20',
      duration: 3.0,
      fps: 24,
      emotion: 'happy',
      personality: 'cheerful',
      visualStyle: 'cyberpunk_cyan',
      soundStyle: 'cute_squeaks',
      motionIntensity: 'energetic',
      storyboard: [],
      facialKeyframes: [],
      servoKeyframes: [],
      audioNotes: [],
      tags: ['greeting', 'happy', 'flap']
    },
    {
      id: 'lib_curious_scan',
      name: 'Inquisitive Room Scan',
      description: 'Slow curious scanning left and right with squinting pupils and questioning whistle.',
      prompt: 'Hear strange sound, scan curious',
      createdAt: '2026-11-21',
      duration: 3.5,
      fps: 24,
      emotion: 'curious',
      personality: 'inquisitive',
      visualStyle: 'cyberpunk_cyan',
      soundStyle: 'r2_chirps',
      motionIntensity: 'balanced',
      storyboard: [],
      facialKeyframes: [],
      servoKeyframes: [],
      audioNotes: [],
      tags: ['scan', 'curious', 'head-tilt']
    },
    {
      id: 'lib_sleepy_yawn',
      name: 'Sleepy Yawn & Nap Settle',
      description: 'Slow drooping eyelids, head dropping to side, and soft fading lullaby drone.',
      prompt: 'Sleepy yawn, arms relaxing down into gentle nap',
      createdAt: '2026-11-22',
      duration: 4.0,
      fps: 24,
      emotion: 'sleepy',
      personality: 'zen',
      visualStyle: 'retro_amber',
      soundStyle: 'walle_emotive',
      motionIntensity: 'subtle',
      storyboard: [],
      facialKeyframes: [],
      servoKeyframes: [],
      audioNotes: [],
      tags: ['idle', 'sleepy', 'yawn']
    },
    {
      id: 'lib_sassy_dance',
      name: 'Sassy Victory Celebration',
      description: 'Rhythmic alternating arm pumps with playful wink and 8-bit retro fanfare.',
      prompt: 'Sassy victory dance with wink',
      createdAt: '2026-11-23',
      duration: 3.0,
      fps: 24,
      emotion: 'sassy',
      personality: 'feisty',
      visualStyle: 'emerald_synth',
      soundStyle: '8bit_arcade',
      motionIntensity: 'energetic',
      storyboard: [],
      facialKeyframes: [],
      servoKeyframes: [],
      audioNotes: [],
      tags: ['dance', 'sassy', 'victory']
    }
  ];

  const allItems = [...library, ...defaultRoutines.filter(d => !library.some(l => l.id === d.id))];

  const filtered = allItems.filter(item => {
    const matchesEmotion = filterEmotion === 'all' || item.emotion === filterEmotion;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesEmotion && matchesSearch;
  });

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cyan-400" />
            Animation Routine Library ({allItems.length})
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse, manage, and load your custom generated companion robot animations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search routines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0c101d] border border-robot-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <select
            value={filterEmotion}
            onChange={(e) => setFilterEmotion(e.target.value)}
            className="bg-[#0c101d] border border-robot-border rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 font-mono"
          >
            <option value="all">All Emotions</option>
            <option value="happy">Happy</option>
            <option value="curious">Curious</option>
            <option value="sleepy">Sleepy</option>
            <option value="sassy">Sassy</option>
            <option value="angry">Angry</option>
            <option value="surprised">Surprised</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl bg-robot-card border border-robot-border hover:border-cyan-500/40 transition shadow-xl space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 uppercase">
                  {item.emotion}
                </span>
                <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {item.duration.toFixed(1)}s
                </span>
              </div>

              <h3 className="text-sm font-semibold text-slate-200">{item.name}</h3>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{item.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setCurrentAnimation(item);
                    setActiveSection('ai_create');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-black transition flex items-center gap-1"
                >
                  <Play className="w-3 h-3 fill-black" />
                  Load & Preview
                </button>
              </div>

              {library.some(l => l.id === item.id) && (
                <button
                  onClick={() => deleteFromLibrary(item.id)}
                  className="text-slate-500 hover:text-red-400 transition p-1.5"
                  title="Delete from library"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
