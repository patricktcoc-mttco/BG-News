import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, MessageSquare, ShieldAlert, Award, Star, Dices, Layers } from "lucide-react";
import { NewsItem, UncleOnCommentary } from "../types";
// @ts-expect-error - image asset import for avatar
import uncleOnAvatar from "../assets/images/uncle_on_avatar_1781008752747.png";

interface CommentaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  newsItem: NewsItem | null;
  commentary: UncleOnCommentary | null;
  isLoading: boolean;
  error: string | null;
}

const LOADING_FUN_PHRASES = [
  "安哥洗緊牌，等等先！🎲",
  "安哥戴緊老花鏡，睇緊說明書...👓",
  "安哥點算緊呢隻 game 既收納盒數量...📦",
  "等等，安哥準備套緊牌套（100個牌套套完就開工！）💤",
  "正在呼吸眾籌之神既新鮮毒氣...🚬",
  "安哥計緊呢隻重策野到底有幾多 KSD...📊",
  "計緊買完會比老婆鬧幾耐...😱",
  "安哥同緊桌遊鋪老細吹水等情報..."
];

export const CommentaryModal: React.FC<CommentaryModalProps> = ({
  isOpen,
  onClose,
  newsItem,
  commentary,
  isLoading,
  error,
}) => {
  const [loadingPhraseIdx, setLoadingPhraseIdx] = useState(0);

  // Rotate funny loading phrases every 2 seconds
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingPhraseIdx((prev) => (prev + 1) % LOADING_FUN_PHRASES.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  if (!isOpen || !newsItem) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="relative w-full max-w-2xl bg-[#FCFAF7] border-4 border-stone-900 rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col max-h-[85vh]"
        >
          {/* Wooden Top Texture Bar */}
          <div className="h-4 bg-amber-800 border-b-4 border-stone-900 w-full" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-8 right-6 z-20 p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-full cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Scrollable Container */}
          <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1">
            {/* Associated News Reference */}
            <div>
              <span className="inline-block bg-amber-100 text-amber-900 text-xs font-bold px-2.5 py-1 rounded-md mb-2">
                📢 點評新聞來源
              </span>
              <h2 className="text-lg font-bold text-stone-800 leading-tight">
                {newsItem.title}
              </h2>
            </div>

            {/* Main Content Area */}
            {isLoading ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-6">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  className="p-3 bg-amber-500 rounded-2xl border-2 border-stone-900 inline-block text-stone-950"
                >
                  <Dices className="w-10 h-10" />
                </motion.div>
                <div className="space-y-2">
                  <h3 className="font-extrabold text-lg text-stone-900">
                    安哥正在施展桌遊内功...
                  </h3>
                  <motion.p
                    key={loadingPhraseIdx}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-amber-800 text-sm font-semibold max-w-sm mx-auto"
                  >
                    {LOADING_FUN_PHRASES[loadingPhraseIdx]}
                  </motion.p>
                </div>
              </div>
            ) : error ? (
              <div className="py-8 text-center space-y-4">
                <div className="p-3 bg-red-100 text-red-700 rounded-full inline-block">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-stone-900">點評載入失敗</h3>
                <p className="text-stone-600 text-sm max-w-md mx-auto">
                  {error}
                </p>
                <button
                  onClick={onClose}
                  className="px-5 py-2 bg-stone-900 text-white rounded-xl text-sm font-bold hover:bg-stone-800 cursor-pointer"
                >
                  返去睇新聞
                </button>
              </div>
            ) : commentary ? (
              <div className="space-y-6">
                {/* On-Gor Chat bubble */}
                <div className="flex gap-4 items-start border-b-2 border-dashed border-stone-200 pb-6">
                  <img
                    src={uncleOnAvatar}
                    alt="Uncle On Avatar"
                    className="w-14 h-14 md:w-16 md:h-16 rounded-full border-2 border-stone-900 bg-amber-100 object-cover shrink-0 shadow-sm"
                  />
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-stone-900 text-base">
                        桌遊達人 安哥
                      </span>
                      <span className="bg-stone-900 text-amber-400 text-[10px] uppercase font-black px-1.5 py-0.5 rounded">
                        PRO MASTER
                      </span>
                    </div>
                    {/* Witty Chat bubble layout */}
                    <div className="relative bg-amber-500/10 border-2 border-amber-500/30 rounded-2xl p-4 text-stone-800 text-sm leading-relaxed whitespace-pre-line">
                      <div className="absolute top-3 right-3 text-amber-500/20">
                        <MessageSquare className="w-12 h-12 stroke-[3]" />
                      </div>
                      {commentary.wittyComment}
                    </div>
                  </div>
                </div>

                {/* Mechanics Spec Detail Card */}
                <div className="bg-white rounded-2xl border-2 border-stone-200 p-5 space-y-3 shadow-xs">
                  <h4 className="font-extrabold text-stone-900 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-amber-700" />
                    遊戲機制、亮點與安哥點評亮眼位：
                  </h4>
                  <p className="text-stone-700 text-sm leading-relaxed whitespace-pre-line">
                    {commentary.gameMechanics}
                  </p>
                </div>

                {/* Star rating (Toxicity / Poison Index / 毒性指數) */}
                <div className="bg-orange-50 rounded-2xl border-2 border-orange-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-stone-900 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-orange-600" />
                      安哥桌遊「毒性指數」評級：
                    </h4>
                    <p className="text-stone-600 text-xs md:text-sm">
                      {commentary.toxicityReason}
                    </p>
                  </div>
                  {/* Visual Star-like Dice Hype Indicator */}
                  <div className="flex items-center gap-1 shrink-0 bg-white px-4 py-2 rounded-xl border border-orange-200 shadow-xs">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-5 h-5 ${
                          idx < commentary.toxicityIndex
                            ? "fill-amber-500 text-amber-500"
                            : "text-stone-300"
                        }`}
                      />
                    ))}
                    <span className="font-black text-stone-800 ml-2">
                      {commentary.toxicityIndex}/5 星
                    </span>
                  </div>
                </div>

                {/* Chalkboard Golden Quote */}
                <div className="bg-stone-900 rounded-2xl p-5 border-2 border-stone-900 text-stone-100 flex flex-col items-center justify-center text-center space-y-2 shadow-inner relative overflow-hidden">
                  <span className="text-3xl absolute top-1 left-2 select-none opacity-20 font-serif text-amber-400">
                    “
                  </span>
                  <p className="font-mono text-sm tracking-wide text-amber-400 font-bold whitespace-pre-line px-4 select-all">
                    {commentary.goldenQuote}
                  </p>
                  <span className="text-xs uppercase tracking-widest font-bold text-stone-500">
                    — 安哥每日金句
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
