import React, { useState } from 'react';
import { 
  Heart, 
  Play, 
  X, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { Instagram } from '../../components/common/InstagramIcon';
import { InstagramPost, SchoolSettings } from '../../types';

interface GalleryPageProps {
  settings: SchoolSettings;
  posts: InstagramPost[];
  selectedPost: InstagramPost | null;
  onSelectPost: (post: InstagramPost | null) => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({
  settings,
  posts,
  selectedPost,
  onSelectPost
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories = ['All', 'Academic', 'Sports', 'Cultural', 'Campus', 'Awards'];

  const filteredPosts = selectedCategory === 'All'
    ? posts
    : posts.filter(p => p.category === selectedCategory);

  return (
    <div className="relative overflow-hidden space-y-10 pb-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* Apple Keynote Ambient Flares */}
      <div className="apple-flare-purple -top-20 right-1/3 w-[450px] h-[450px] opacity-60" />
      <div className="apple-flare-blue top-80 left-1/4 w-[400px] h-[400px] opacity-50" />

      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-50/80 text-pink-700 text-xs font-semibold border border-pink-200/50">
          <Instagram className="w-3.5 h-3.5" />
          <span>Official Social Feed</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Media Gallery
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          Relive our vibrant celebrations, sports victories, science fairs, and daily student milestones.
        </p>
      </div>

      {/* Apple macOS Segmented Pill Control */}
      <div className="flex overflow-x-auto p-1.5 bg-slate-100/80 backdrop-blur-md rounded-full max-w-md mx-auto border border-slate-200/60 text-xs shadow-inner">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`flex-1 py-1.5 px-3.5 rounded-full font-semibold transition-all whitespace-nowrap text-center ${
              selectedCategory === cat
                ? 'bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.08)] font-bold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Apple Squircle Photos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPosts.map(post => (
          <div
            key={post.id}
            onClick={() => onSelectPost(post)}
            className="apple-card overflow-hidden cursor-pointer group flex flex-col justify-between"
          >
            <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
              <img
                src={post.media_url}
                alt={post.caption}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {post.media_type === 'VIDEO' && (
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <Play className="w-3 h-3 fill-white" />
                  <span>Video</span>
                </div>
              )}
              <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md text-slate-900 px-3 py-0.5 rounded-full text-[11px] font-semibold shadow-sm">
                {post.category}
              </div>
            </div>

            <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
              <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                {post.caption}
              </p>
              <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100">
                <span className="flex items-center gap-1 text-pink-600 font-bold">
                  <Heart className="w-3.5 h-3.5 fill-pink-600" />
                  <span>{post.likes}</span>
                </span>
                <span className="text-[10px]">{post.timestamp}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Apple macOS Full Lightbox Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-[100] w-screen h-screen bg-slate-950/80 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="apple-card-dark overflow-hidden max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 p-0.5">
                  <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center">
                    <Instagram className="w-3.5 h-3.5 text-pink-400" />
                  </div>
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">svm_school_official</span>
                  <span className="text-[10px] text-slate-400">{selectedPost.timestamp}</span>
                </div>
              </div>
              <button
                onClick={() => onSelectPost(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-video bg-black flex items-center justify-center overflow-hidden">
              <img
                src={selectedPost.media_url}
                alt={selectedPost.caption}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="p-5 space-y-3 bg-slate-900/90 text-white">
              <p className="text-xs text-slate-200 leading-relaxed">
                {selectedPost.caption}
              </p>
              <div className="flex justify-between items-center text-xs pt-2 border-t border-white/10">
                <span className="text-pink-400 font-bold flex items-center gap-1.5">
                  <Heart className="w-4 h-4 fill-pink-400" />
                  <span>{selectedPost.likes} Likes</span>
                </span>
                <a
                  href={selectedPost.permalink}
                  target="_blank"
                  rel="noreferrer"
                  className="apple-btn-primary flex items-center gap-1.5 px-3.5 py-1.5 text-white font-semibold text-xs"
                >
                  <span>Instagram</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
