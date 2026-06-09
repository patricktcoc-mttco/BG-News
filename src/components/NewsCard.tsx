import React from "react";
import { motion } from "motion/react";
import { Calendar, User, ExternalLink, Sparkles } from "lucide-react";
import { NewsItem } from "../types";

interface NewsCardProps {
  item: NewsItem;
  onCommentaryRequest: (item: NewsItem) => void;
  hasCommentary: boolean;
  isFeatured?: boolean;
}

export const NewsCard: React.FC<NewsCardProps> = ({
  item,
  onCommentaryRequest,
  hasCommentary,
  isFeatured = false,
}) => {
  // Format Date to a friendly locale
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("zh-TW", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  // Safe category rendering
  const displayedCategories = Array.isArray(item.categories)
    ? item.categories.slice(0, 3)
    : [];

  if (isFeatured) {
    return (
      <motion.div
        id={`news-${item.id}`}
        layout
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        whileHover={{ y: -6, transition: { duration: 0.2 } }}
        className={`relative col-span-1 md:col-span-2 lg:col-span-2 row-span-1 md:row-span-2 min-h-[380px] md:min-h-[440px] rounded-3xl overflow-hidden border border-stone-200 shadow-sm flex flex-col justify-end transition-all duration-300 group ${
          hasCommentary
            ? "ring-4 ring-orange-500/80 shadow-orange-100 shadow-lg"
            : "hover:border-stone-300 shadow-sm"
        }`}
      >
        {/* Immersive background image with gradients */}
        {item.imageUrl ? (
          <img
            id={`img-featured-${item.id}`}
            src={item.imageUrl}
            alt={item.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-amber-650 via-orange-600 to-amber-850" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-transparent z-10" />

        {/* Badges / Header overlay */}
        <div className="absolute top-5 left-5 z-20 flex flex-wrap gap-2">
          <span className="bg-orange-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-orange-500/20 shadow-sm">
            焦點推介 Top Story
          </span>
          {displayedCategories.map((cat, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 text-[10px] font-extrabold bg-stone-950/40 text-stone-100 rounded-full backdrop-blur-md border border-white/10"
            >
              #{cat}
            </span>
          ))}
        </div>

        {/* Details content */}
        <div className="relative z-20 p-6 md:p-8 space-y-3.5 text-white">
          <div className="flex items-center gap-4 text-xs font-semibold text-stone-300">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-orange-400" />
              {formatDate(item.pubDate)}
            </span>
            <span className="flex items-center gap-1 max-w-[150px] truncate">
              <User className="w-3.5 h-3.5 text-orange-400" />
              {item.creator}
            </span>
          </div>

          <h2 className="text-xl md:text-3xl font-black text-white leading-tight hover:text-orange-200 transition-colors tracking-tight">
            <a href={item.link} target="_blank" rel="noopener noreferrer">
              {item.title}
            </a>
          </h2>

          <p className="text-sm text-stone-200 line-clamp-2 leading-relaxed">
            {item.contentSnippet}
          </p>

          <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-4">
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-stone-300 hover:text-white flex items-center gap-1"
            >
              原文連結
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <motion.button
              id={`btn-comment-${item.id}`}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onCommentaryRequest(item);
              }}
              className={`cursor-pointer px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-all ${
                hasCommentary
                  ? "bg-orange-500 text-stone-950 hover:bg-orange-400 ring-2 ring-offset-2 ring-orange-500"
                  : "bg-white text-stone-900 hover:bg-orange-50"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              {hasCommentary ? "查看安哥點評" : "召喚安哥點評"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  }

  // Standard Bento Styled Item
  return (
    <motion.div
      id={`news-${item.id}`}
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`relative flex flex-col h-full bg-white rounded-3xl overflow-hidden border transition-all duration-300 ${
        hasCommentary
          ? "border-orange-500 ring-4 ring-orange-100 shadow-lg"
          : "border-stone-200 hover:border-stone-300 shadow-xs"
      }`}
    >
      {/* Article Image or Boardgame Fallback Banner */}
      <div className="relative aspect-video w-full bg-stone-100 overflow-hidden group">
        {item.imageUrl ? (
          <img
            id={`img-${item.id}`}
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-amber-100 flex items-center justify-center p-4 text-center">
            <span className="font-mono text-[10px] text-amber-800 font-extrabold tracking-wider uppercase">
              🎲 Boardgame Special
            </span>
          </div>
        )}
        
        {/* Category tags */}
        {displayedCategories.length > 0 && (
          <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 z-10">
            {displayedCategories.map((cat, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 text-[10px] font-black bg-stone-900/80 text-stone-100 rounded-full backdrop-blur-xs"
              >
                {cat}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 p-5.5 flex flex-col justify-between">
        <div className="space-y-2.5">
          {/* Metadata */}
          <div className="flex items-center gap-4 text-[11px] font-bold text-stone-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              {formatDate(item.pubDate)}
            </span>
            <span className="flex items-center gap-1 truncate max-w-[120px]">
              <User className="w-3.5 h-3.5 text-stone-400" />
              {item.creator}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-base font-extrabold text-stone-900 line-clamp-2 leading-snug hover:text-orange-600 transition-colors">
            <a href={item.link} target="_blank" rel="noopener noreferrer">
              {item.title}
            </a>
          </h3>

          {/* Snippet */}
          <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">
            {item.contentSnippet}
          </p>
        </div>

        {/* CTA section */}
        <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between gap-2.5">
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-stone-500 hover:text-orange-700 flex items-center gap-1"
          >
            原文連結
            <ExternalLink className="w-3 h-3" />
          </a>

          <motion.button
            id={`btn-comment-${item.id}`}
            whileTap={{ scale: 0.95 }}
            onClick={() => onCommentaryRequest(item)}
            className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-all ${
              hasCommentary
                ? "bg-orange-500 text-stone-950 hover:bg-orange-405 ring-2 ring-offset-2 ring-orange-400"
                : "bg-amber-50/50 text-orange-950 hover:bg-orange-100 border border-orange-550/20"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            {hasCommentary ? "查看點評" : "召喚點評"}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
