import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Dices, 
  Search, 
  RefreshCw, 
  Info, 
  BookOpen, 
  Flame, 
  HelpCircle, 
  Sparkles,
  Award,
  Gamepad2
} from "lucide-react";
import { NewsItem, UncleOnCommentary, FeedResponse } from "./types";
import { NewsCard } from "./components/NewsCard";
import { CommentaryModal } from "./components/CommentaryModal";
// @ts-expect-error - image asset import for avatar
import uncleOnAvatar from "./assets/images/uncle_on_avatar_1781008752747.png";

export default function App() {
  const [feedTitle, setFeedTitle] = useState<string>("Dicebreaker");
  const [feedDescription, setFeedDescription] = useState<string>("桌遊、角色扮演遊戲及卡牌遊戲最新情報");
  const [news, setNews] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState<boolean>(false);

  // About Uncle On card toggle state
  const [showAbout, setShowAbout] = useState<boolean>(true);

  // Commentary states
  const [activeItem, setActiveItem] = useState<NewsItem | null>(null);
  const [commentaries, setCommentaries] = useState<Record<string, UncleOnCommentary>>({});
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [commentaryLoading, setCommentaryLoading] = useState<boolean>(false);
  const [commentaryError, setCommentaryError] = useState<string | null>(null);

  // Fetch boarding news on mount
  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/news");
      if (!response.ok) {
        throw new Error(`HTTP 錯誤! 狀態碼: ${response.status}`);
      }
      const data: FeedResponse = await response.json();
      
      setNews(data.items || []);
      setFeedTitle(data.title || "Dicebreaker");
      setFeedDescription(data.description || "桌遊最新情報");
      setIsFallback(!!data.fallback);

      // Extract unique categories for filter pills
      const uniqCats = new Set<string>();
      data.items.forEach((item) => {
        if (Array.isArray(item.categories)) {
          item.categories.forEach((cat) => {
            if (cat && cat.trim()) {
              uniqCats.add(cat.trim());
            }
          });
        }
      });
      // Limit to top 10 dynamic categories for visual cleanliness
      setCategories(["All", ...Array.from(uniqCats).slice(0, 10)]);
    } catch (err: any) {
      console.error("Error fetching news:", err);
      setError("攞唔到最新嘅 RSS 桌遊新聞，可能係網絡有啲慢，或者 RSS 伺服器忙碌緊。請撳「重新整理」掣試多次！");
    } finally {
      setIsLoading(false);
    }
  };

  // Request/Show commentary
  const handleCommentaryRequest = async (item: NewsItem) => {
    setActiveItem(item);
    setModalOpen(true);

    // If already generated and cached, use it immediately!
    if (commentaries[item.id]) {
      setCommentaryError(null);
      setCommentaryLoading(false);
      return;
    }

    // Otherwise fetch from server-side Gemini Proxy
    setCommentaryLoading(true);
    setCommentaryError(null);
    try {
      const response = await fetch("/api/news/commentary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: item.title,
          snippet: item.contentSnippet,
          categories: item.categories,
        }),
      });

      if (!response.ok) {
        throw new Error("安哥腦袋斷路中（伺服器回應錯誤），請等陣再試！");
      }

      const commentaryData: UncleOnCommentary = await response.json();
      
      // Update local commentary cache
      setCommentaries((prev) => ({
        ...prev,
        [item.id]: commentaryData,
      }));
    } catch (err: any) {
      console.error("Error generating commentary:", err);
      setCommentaryError(err.message || "安哥去左開箱最新桌遊，暫時未能連線，請稍後重試！");
    } finally {
      setCommentaryLoading(false);
    }
  };

  // Filter logic: text query + category pill
  const filteredNews = news.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.contentSnippet.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      (Array.isArray(item.categories) &&
        item.categories.some(
          (cat) => cat.toLowerCase() === selectedCategory.toLowerCase()
        ));

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2] font-sans pb-16 flex flex-col justify-between">
      {/* Visual Header Wooden Border Accent */}
      <div className="h-2.5 bg-amber-800" />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 w-full">
        {/* Upper Heading Section */}
        <header className="flex flex-col md:flex-row justify-between items-center md:items-end border-b-2 border-stone-200 pb-6 gap-6 shrink-0">
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-orange-600 leading-none">
              桌遊達人安哥 <span className="text-stone-850">每日新聞</span>
            </h1>
            <p className="text-stone-500 font-medium mt-2 text-sm sm:text-base">
              Latest from Dicebreaker & Tabletop World • {new Date().toLocaleDateString("zh-TW", { year: "numeric", month: "2-digit", day: "2-digit" }).replace(/\//g, ".")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 justify-center md:justify-end">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={fetchNews}
              disabled={isLoading}
              className="p-3 px-4.5 bg-white hover:bg-stone-50 border border-stone-200 cursor-pointer rounded-2xl flex items-center justify-center text-stone-700 disabled:opacity-50 transition-all font-bold gap-2 text-xs shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              重新整理
            </motion.button>

            <div className="flex items-center gap-3 bg-white border border-stone-200 rounded-full px-4.5 py-2 shadow-sm">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold overflow-hidden border border-stone-900 shadow-xs">
                <img src={uncleOnAvatar} alt="Ango Avatar" className="w-full h-full object-cover" />
              </div>
              <span className="font-extrabold text-xs text-stone-800">安哥 Ango</span>
            </div>
          </div>
        </header>

        {/* Dynamic Warning Alert for Fallback Data */}
        {isFallback && (
          <div className="mt-4 p-4 bg-orange-50 border border-orange-100 rounded-2xl text-orange-950 text-sm flex items-center gap-3">
            <Info className="w-5 h-5 shrink-0 text-orange-600" />
            <p className="font-semibold">
              提示：由於 Dicebreaker RSS 伺服器暫時無法連線，安哥已為您載入備份桌遊資訊！
            </p>
          </div>
        )}

        {/* On-Gor (Uncle On) Interactive Persona Intro */}
        <AnimatePresence>
          {showAbout && (
            <motion.section
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-6 overflow-hidden"
            >
              <div className="p-5 md:p-6 bg-[#FCFAF7] border border-stone-200 rounded-3xl flex flex-col md:flex-row items-center gap-5 relative bg-[radial-gradient(#f0ebe1_1px,transparent_1px)] [background-size:16px_16px] shadow-xs">
                {/* Close Intro card banner */}
                <button
                  onClick={() => setShowAbout(false)}
                  className="absolute top-4 right-4 text-xs font-semibold text-stone-400 hover:text-stone-900 cursor-pointer"
                >
                  隱藏
                </button>

                {/* Avatar */}
                <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 rounded-full border-4 border-stone-900 bg-amber-50 shadow-md overflow-hidden relative">
                  <img
                    src={uncleOnAvatar}
                    alt="Uncle On Profile Avatar"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Speech Bubble / Quote */}
                <div className="space-y-2 flex-1 text-center md:text-left">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                    <h2 className="text-lg font-black text-stone-900 flex items-center gap-1.5">
                      <Gamepad2 className="w-4 h-4 text-amber-700" />
                      邊個係「桌遊達人安哥」？
                    </h2>
                    <span className="px-2 py-0.5 text-[10px] bg-stone-900 text-amber-400 font-extrabold rounded">
                      20年桌遊骨灰級玩家
                    </span>
                  </div>
                  <p className="text-sm md:text-base text-stone-700 leading-relaxed max-w-4xl">
                    「哈佬！我係安哥。呢個網站會同各位讀取最新嘅歐美 Dicebreaker 桌遊情報。最緊要嘅係：安哥會幫大家進行
                    <strong className="text-amber-800 font-extrabold">『安哥特製點評』</strong>
                    ！用最地道嘅廣東話，點評各款新作機制、毒性同性價比，等大家免受劣作荼毒，買得開心、開團開得更爽！撳入新聞卡入面嘅<strong>『召喚安哥點評』</strong>試吓啦！」
                  </p>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* News Filters & Search Bar */}
        <section className="mt-8 space-y-4">
          <div className="flex flex-col md:flex-row items-stretch justify-between gap-4">
            {/* Search Box */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
              <input
                id="search-input"
                type="text"
                placeholder="搜尋桌遊、規則、最新眾籌情報標題..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200 rounded-2xl text-stone-900 placeholder-stone-400 text-sm focus:outline-none focus:border-orange-500 transition-colors shadow-xs"
                autoComplete="off"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400 hover:text-stone-900"
                >
                  清除
                </button>
              )}
            </div>

            {/* Total count display */}
            <div className="flex items-center gap-1.5 self-end md:self-auto text-xs font-mono font-bold text-stone-400 uppercase tracking-wider whitespace-nowrap">
              <span>已載入 {filteredNews.length} 條情報</span>
              <span>/</span>
              <span>共 {news.length} 條</span>
            </div>
          </div>

          {/* Interactive Dynamic Category filter pills */}
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-1.5 items-center pt-1 scrollbar-none overflow-x-auto pb-1">
              <span className="text-xs font-semibold text-stone-500 mr-2 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" />
                分類過濾:
              </span>
              {categories.map((cat, idx) => {
                const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer px-4.5 py-1.5 rounded-full text-xs font-extrabold transition-all outline-none ${
                      isActive
                        ? "bg-stone-900 text-amber-400 shadow-sm border border-stone-950"
                        : "bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700"
                    }`}
                  >
                    {cat === "All" ? "全部" : cat}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Main Grid display area */}
        {isLoading ? (
          <div className="mt-16 py-24 flex flex-col items-center justify-center space-y-4">
            <motion.div
              animate={{ rotate: [0, 180, 360] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="p-4 bg-stone-900 text-amber-400 rounded-2xl border-4 border-stone-900 inline-block"
            >
              <Dices className="w-10 h-10" />
            </motion.div>
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-stone-900">正在與 Dicebreaker 通信中...</h3>
              <p className="text-stone-500 text-sm">正在開箱最新的桌遊新聞，請等陣！</p>
            </div>
          </div>
        ) : error ? (
          <div className="mt-12 p-8 max-w-xl mx-auto bg-red-50 border-2 border-red-200 rounded-3xl text-center space-y-4">
            <h3 className="text-xl font-bold text-red-950">唉呀！資料同步有啲問題</h3>
            <p className="text-red-900 text-sm leading-relaxed">{error}</p>
            <button
              onClick={fetchNews}
              className="cursor-pointer px-5 py-2.5 bg-red-800 text-white rounded-xl text-xs font-bold hover:bg-red-700 shadow-sm transition-all inline-block"
            >
              重試重新整理
            </button>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="mt-12 py-16 text-center border-2 border-dashed border-stone-300 rounded-3xl bg-white max-w-lg mx-auto p-8 space-y-3">
            <HelpCircle className="w-12 h-12 text-stone-300 mx-auto" />
            <h3 className="text-lg font-extrabold text-stone-900">搵唔到相關文章</h3>
            <p className="text-stone-500 text-sm">
              對唔住，安哥手頭上嘅情報庫，暫時搵唔到符合「{searchQuery}」或者「{selectedCategory}」分類嘅最新新聞。
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="px-4 py-2 bg-stone-900 text-white text-xs font-bold rounded-xl hover:bg-stone-800 transition-colors"
            >
              重置過濾條件
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6.5 auto-rows-auto"
          >
            {/* Cell 1: Featured Card (Top Story) */}
            {filteredNews[0] && (
              <NewsCard
                item={filteredNews[0]}
                onCommentaryRequest={handleCommentaryRequest}
                hasCommentary={!!commentaries[filteredNews[0].id]}
                isFeatured={true}
              />
            )}

            {/* Cell 2: Market Watch Widget */}
            <div className="col-span-1 bg-slate-900 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300 border border-slate-800">
              <div className="flex justify-between items-start gap-2">
                <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
                  桌遊眾籌熱度 Market Watch
                </span>
              </div>
              <div className="space-y-1.5 my-5">
                <div className="text-3.5xl font-black text-orange-500 font-mono tracking-tight">$2.4M+</div>
                <p className="text-xs text-slate-300 font-bold leading-relaxed">
                  Catan 30th Anniversary Kickstarter 累計支持！
                </p>
              </div>
              <div className="space-y-2">
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500 rounded-full w-[85%]" />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                  <span>目標 $100K</span>
                  <span className="text-orange-400 font-extrabold">已達 2400%</span>
                </div>
              </div>
            </div>

            {/* Cell 3: Quick Bytes (安哥點評經典金句) */}
            <div className="col-span-1 bg-orange-50 rounded-3xl p-6 border border-orange-100 flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300">
              <div className="w-8 h-8 bg-orange-600 rounded-xl flex items-center justify-center text-white border border-stone-900 shadow-sm">
                <Dices className="w-4.5 h-4.5" />
              </div>
              <div className="my-3">
                <h4 className="text-xs font-black text-orange-950 uppercase tracking-widest font-sans">安哥開箱名言</h4>
                <p className="text-xs text-orange-900 italic mt-2 font-black leading-relaxed">
                  "唔買一定後悔，買咗最多悔三日！見到正嘢即入，未開波就已經聞到陣極高毒素！"
                </p>
              </div>
              <span className="text-[10px] text-orange-600 font-black uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                安哥特選毒素指南
              </span>
            </div>

            {/* Cell 4 etc: Remaining news items */}
            {filteredNews.slice(1).map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                onCommentaryRequest={handleCommentaryRequest}
                hasCommentary={!!commentaries[item.id]}
              />
            ))}

            {/* Cell 5: Dynamic Upcoming Releases Grid */}
            <div className="col-span-1 md:col-span-2 lg:col-span-4 bg-white rounded-3xl p-6 border border-stone-200 shadow-sm flex flex-col">
              <h4 className="text-xs font-black text-stone-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-orange-600" />
                期待榜神仙打架 Upcoming Releases (安哥非官方推介)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 grow">
                <div className="bg-[#FAF7F2] rounded-2xl p-4 flex flex-col justify-between border border-stone-150 hover:bg-stone-105 transition-colors">
                  <div>
                    <p className="text-xs font-extrabold text-stone-800">Cyberpunk 2077: The Board Game</p>
                    <p className="text-[10px] text-stone-500 mt-1 leading-relaxed">CD PROJEKTRED 授權巨作，極細緻模型與代入感遊戲版圖。</p>
                  </div>
                  <span className="text-[10px] text-orange-600 font-bold mt-2">預定 Q4 2026 交付</span>
                </div>
                <div className="bg-[#FAF7F2] rounded-2xl p-4 flex flex-col justify-between border border-stone-150 hover:bg-stone-105 transition-colors">
                  <div>
                    <p className="text-xs font-extrabold text-stone-800">Arkham Horror: Final Hour 2E</p>
                    <p className="text-[10px] text-stone-500 mt-1 leading-relaxed">克蘇魯神話驚悚冒險合作桌遊第二代！大幅優化戰鬥節奏。</p>
                  </div>
                  <span className="text-[10px] text-orange-600 font-bold mt-2">預定 Jan 2027 交付</span>
                </div>
                <div className="bg-[#FAF7F2] rounded-2xl p-4 flex flex-col justify-between border border-stone-150 hover:bg-stone-105 transition-colors">
                  <div>
                    <p className="text-xs font-extrabold text-stone-800">Wingspan: Asia (Digital Port)</p>
                    <p className="text-[10px] text-stone-500 mt-1 leading-relaxed">Steam 及手機平台上線！隨時隨地同安哥遠程網上對決！</p>
                  </div>
                  <span className="text-[10px] text-emerald-600 font-bold mt-2">現已全平台上線</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Commentary Sliding Panel/Modal overlay */}
      <CommentaryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        newsItem={activeItem}
        commentary={activeItem ? commentaries[activeItem.id] || null : null}
        isLoading={commentaryLoading}
        error={commentaryError}
      />

      {/* Footer disclaimer */}
      <footer className="mt-20 border-t-2 border-stone-200/80 pt-8 max-w-7xl mx-auto px-4 w-full">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium text-stone-500 text-center md:text-left">
          <div className="space-y-1">
            <p>© 2026 桌遊達人安哥 每日新聞站 Feed Broker.</p>
            <p>
              所有英文桌遊資訊版權均歸原作者及{" "}
              <a
                href="https://www.dicebreaker.com"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-amber-800"
              >
                Dicebreaker
              </a>{" "}
              網站所有。
            </p>
          </div>
          <div className="flex items-center gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-stone-200 flex-wrap justify-center">
            <span className="flex items-center gap-1 text-stone-500">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              安哥點評技術由 Google Gemini API 提供支援（3.5-flash 引擎）
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
