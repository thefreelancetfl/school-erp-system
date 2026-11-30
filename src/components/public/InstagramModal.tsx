import React from 'react';
import { X, Heart, Play, ExternalLink } from 'lucide-react';
import { Instagram } from '../common/InstagramIcon';
import { InstagramPost } from '../../types';

interface InstagramModalProps {
  post: InstagramPost | null;
  onClose: () => void;
}

export const InstagramModal: React.FC<InstagramModalProps> = ({ post, onClose }) => {
  if (!post) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] w-screen h-screen bg-slate-950/80 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="apple-card-dark overflow-hidden max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 p-0.5">
              <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center">
                <Instagram className="w-3.5 h-3.5 text-pink-400" />
              </div>
            </div>
            <div>
              <span className="text-xs font-bold text-white block">svm_school_official</span>
              <span className="text-[10px] text-slate-400">{post.timestamp}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="aspect-video bg-black flex items-center justify-center overflow-hidden relative group">
          <img
            src={post.media_url}
            alt={post.caption}
            className="w-full h-full object-contain"
          />
          {post.media_type === 'VIDEO' && (
            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 text-white">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform cursor-pointer">
                <Play className="w-8 h-8 fill-white translate-x-0.5" />
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-black/60 backdrop-blur-md">
                Playing Campus Video Reel
              </span>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-pink-400 font-bold">
              <Heart className="w-4 h-4 fill-pink-500 text-pink-500" />
              <span>{post.likes} likes</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-300 border border-white/10">
              {post.category}
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {post.caption}
          </p>

          <div className="pt-2 border-t border-white/10 flex justify-between items-center text-[11px] text-slate-400">
            <span>Official Instagram Handle</span>
            <a
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-400 hover:text-pink-300 font-semibold flex items-center gap-1"
            >
              <span>View on Instagram</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
