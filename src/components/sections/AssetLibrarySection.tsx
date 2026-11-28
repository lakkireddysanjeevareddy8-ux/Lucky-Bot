import React, { useState } from 'react';
import { FolderKanban, Eye, Smile, Sparkles, Activity, Music, Search, Plus } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

interface AssetCategory {
  id: string;
  name: string;
  icon: React.ElementType;
}

const CATEGORIES: AssetCategory[] = [
  { id: 'expressions', name: 'Facial Expressions', icon: Eye },
  { id: 'mouths', name: 'Mouth Shapes', icon: Smile },
  { id: 'sounds', name: 'Sound Chirps', icon: Music },
  { id: 'motions', name: 'Motion Primitives', icon: Activity },
  { id: 'overlays', name: 'Accessories & FX', icon: Sparkles }
];

export const AssetLibrarySection: React.FC = () => {
  const { currentAnimation, updateAnimation } = useStudioStore();
  const [activeCategory, setActiveCategory] = useState<string>('expressions');
  const [searchQuery, setSearchQuery] = useState('');

  const ASSETS = {
    expressions: [
      { id: 'exp_happy', title: 'Happy Crescent Eyes', tag: 'Joy', desc: 'Curved smiling eyes with glowing cyan sclera' },
      { id: 'exp_heart', title: 'Love Heart Eyes', tag: 'Affection', desc: 'Pulsing neon heart glyphs' },
      { id: 'exp_spiral', title: 'Dizzy Spirals', tag: 'Confusion', desc: 'Archimedean spinning spirals' },
      { id: 'exp_surprised', title: 'Surprise Dilated', tag: 'Shock', desc: 'Expanded sclera with tiny contracted pupils' },
      { id: 'exp_squint', title: 'Skeptical Squint', tag: 'Curious', desc: 'Tight horizontal slit eyes' },
      { id: 'exp_sleepy', title: 'Sleepy Half-Droop', tag: 'Rest', desc: '80% closed top eyelid drape' }
    ],
    mouths: [
      { id: 'm_smile', title: 'Friendly Smile Arch', tag: 'Default', desc: 'Smooth curved upward arc' },
      { id: 'm_open_smile', title: 'Joyful Open Smile', tag: 'Laughter', desc: 'Filled smiling semicircle' },
      { id: 'm_cat', title: 'Kawaii Cat :3', tag: 'Cute', desc: 'Double loop feline mouth' },
      { id: 'm_o', title: 'Open "O" Surprise', tag: 'Gasp', desc: 'Hollow vertical ellipse' },
      { id: 'm_zigzag', title: 'Angry Zigzag', tag: 'Tantrum', desc: 'Sharp geometric sawtooth line' }
    ],
    sounds: [
      { id: 'snd_happy_chirp', title: 'Companion Happy Chirp', tag: 'Sine FM', desc: 'Ascending 880Hz -> 1480Hz sweep' },
      { id: 'snd_curious_blip', title: 'Inquisitive Dual Blip', tag: 'Triangle', desc: '659Hz -> 880Hz questioning blip' },
      { id: 'snd_sad_droop', title: 'Melancholic Pitch Droop', tag: 'Sine', desc: 'Slow falling 440Hz -> 220Hz hum' },
      { id: 'snd_laser', title: 'BB-8 Fast Chirp', tag: 'FM Chirp', desc: 'Rapid 1200Hz FM modulated laser burst' },
      { id: 'snd_retro', title: '8-Bit Victory Fanfare', tag: 'Square', desc: 'Retro arcade arpeggio' }
    ],
    motions: [
      { id: 'mot_flap', title: 'Enthusiastic Flap', tag: 'Arms', desc: 'Synchronized arm pumps 40° to 130°' },
      { id: 'mot_wave', title: 'Greeting Wave', tag: 'Right Arm', desc: 'High wave 130° to 165°' },
      { id: 'mot_tilt', title: 'Curiosity Head Tilt', tag: 'Head Yaw', desc: '25° smooth yaw rotation' },
      { id: 'mot_shiver', title: 'Cold / Scared Shiver', tag: 'All Servos', desc: 'Rapid micro-jitter vibration' }
    ],
    overlays: [
      { id: 'fx_blush', title: 'Glowing Cheek Blush', tag: 'Embarrassed', desc: 'Soft pink elliptical cheek glows' },
      { id: 'fx_tears', title: 'Neon Anime Tears', tag: 'Sad', desc: 'Descending cyan droplets' },
      { id: 'fx_sweat', title: 'Comical Sweat Drop', tag: 'Stressed', desc: 'Angular brow sweat bead' },
      { id: 'fx_question', title: 'Floating Query (?)', tag: 'Wonder', desc: 'Cyan glowing question symbol' }
    ]
  };

  const list = ASSETS[activeCategory as keyof typeof ASSETS] || [];
  const filtered = list.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.tag.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-cyan-400" />
            Companion Asset Library
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Pre-built facial glyphs, expressive eye shapes, mouth frames, audio clips, and kinematic gestures.
          </p>
        </div>

        <div className="relative w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search assets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0c101d] border border-robot-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-2">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-xl bg-robot-card border border-robot-border hover:border-cyan-500/40 transition space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                {item.tag}
              </span>
              <button
                className="opacity-0 group-hover:opacity-100 transition px-2 py-1 rounded bg-cyan-500 text-black font-semibold text-[11px] flex items-center gap-1"
                onClick={() => alert(`Inserted "${item.title}" into active animation sequence!`)}
              >
                <Plus className="w-3 h-3 stroke-[3]" />
                Use Asset
              </button>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-200">{item.title}</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
