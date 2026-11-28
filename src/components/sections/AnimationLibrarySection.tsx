import React, { useState, useEffect } from 'react';
import { Sparkles, Play, Download, Trash2, Clock, Search, Heart, Upload, FolderPlus, Tag } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { AnimationSequence } from '../../types';
import { getAllAnimationsFromDB, saveAnimationToDB, deleteAnimationFromDB } from '../../engine/storage/db';

const CATEGORIES = [
  'All',
  'Greetings',
  'Happiness',
  'Sadness',
  'Anger',
  'Sleep',
  'Eating',
  'Drinking',
  'Dancing',
  'Comedy',
  'Object Interactions',
  'Touch Reactions',
  'Custom Stories'
];

export const AnimationLibrarySection: React.FC = () => {
  const { library, setCurrentAnimation, setActiveSection, addToLibrary, deleteFromLibrary } = useStudioStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);

  // Load from IndexedDB on mount
  useEffect(() => {
    getAllAnimationsFromDB().then(items => {
      if (items && items.length > 0) {
        items.forEach(anim => addToLibrary(anim));
      }
    });
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const handleExportAllJSON = () => {
    const blob = new Blob([JSON.stringify(library, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `luckybot_library_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        list.forEach((anim: AnimationSequence) => {
          addToLibrary(anim);
          saveAnimationToDB(anim);
        });
        alert(`Successfully imported ${list.length} animation routine(s)!`);
      } catch (err) {
        alert('Failed to parse animation library JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const filtered = library.filter(item => {
    const matchesCategory = selectedCategory === 'All' || 
      (item.tags && item.tags.some(t => t.toLowerCase().includes(selectedCategory.toLowerCase()))) ||
      (selectedCategory === 'Favorites' && favorites.includes(item.id)) ||
      (selectedCategory === 'Object Interactions' && item.objects && item.objects.length > 0) ||
      (selectedCategory === 'Eating' && (item.emotion === 'eating' || item.prompt.toLowerCase().includes('eat'))) ||
      (selectedCategory === 'Drinking' && (item.emotion === 'drinking' || item.prompt.toLowerCase().includes('drink'))) ||
      (selectedCategory === 'Sleep' && (item.emotion === 'sleepy' || item.prompt.toLowerCase().includes('sleep')));

    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.prompt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cyan-400" />
            Companion Animation Library ({library.length})
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse, manage, search, and export your persistent library of companion routines stored locally in IndexedDB.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer transition">
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>

          <button
            onClick={handleExportAllJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-black transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Library JSON</span>
          </button>
        </div>
      </div>

      {/* Category Pills & Search Bar */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by routine name, emotion, or story keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0c101d] border border-robot-border rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-black font-semibold shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Animation Cards Grid */}
      {filtered.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500 space-y-2 bg-robot-card rounded-2xl border border-robot-border">
          <Sparkles className="w-8 h-8 stroke-[1.5]" />
          <p className="text-xs">No animations found matching "{selectedCategory}". Generate some in AI Create!</p>
        </div>
      ) : (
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
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleFavorite(item.id)}
                      className={`p-1 transition ${favorites.includes(item.id) ? 'text-pink-400 fill-pink-400' : 'text-slate-500 hover:text-pink-400'}`}
                      title="Favorite"
                    >
                      <Heart className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.duration.toFixed(1)}s
                    </span>
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-slate-200">{item.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{item.description}</p>

                {item.objects && item.objects.length > 0 && (
                  <div className="text-[10px] font-mono text-amber-300/90 bg-amber-950/30 px-2 py-0.5 rounded border border-amber-800/40 inline-block">
                    Object: {item.objects[0].name}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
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

                <button
                  onClick={() => {
                    deleteFromLibrary(item.id);
                    deleteAnimationFromDB(item.id);
                  }}
                  className="text-slate-500 hover:text-red-400 transition p-1.5"
                  title="Delete from library"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
