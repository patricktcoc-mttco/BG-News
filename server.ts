import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Parser from "rss-parser";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry User-Agent header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Configure rss-parser
const feedParser = new Parser({
  customFields: {
    item: [
      ["media:content", "mediaContent"],
      ["content:encoded", "contentEncoded"],
    ],
  },
});

// Helper: Extract image from content or description
function extractImage(item: any): string | null {
  // Check mediaContent
  if (item.mediaContent && item.mediaContent.$ && item.mediaContent.$.url) {
    return item.mediaContent.$.url;
  }
  
  // Check item.enclosure
  if (item.enclosure && item.enclosure.url) {
    return item.enclosure.url;
  }

  // Regex extract from contentEncoded or content
  const htmlContent = item.contentEncoded || item.content || "";
  const match = htmlContent.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (match && match[1]) {
    return match[1];
  }

  return null;
}

// API: Get parsed feed items
app.get("/api/news", async (req, res) => {
  try {
    const feedUrl = "https://www.dicebreaker.com/feed";
    const feed = await feedParser.parseURL(feedUrl);
    
    const items = feed.items.map((item) => {
      const imageUrl = extractImage(item);
      return {
        id: item.guid || item.link || Math.random().toString(36).substring(2),
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        creator: (item as any).creator || (item as any).author || "Dicebreaker Staff",
        contentSnippet: item.contentSnippet || "",
        categories: item.categories || [],
        imageUrl: imageUrl,
      };
    });

    res.json({
      title: "Dicebreaker",
      description: feed.description || "Board game news, reviews and instructions",
      items,
    });
  } catch (error: any) {
    console.error("Error fetching RSS feed:", error);
    // Return a soft error with fallback mock feed to prevent app from crashing completely
    res.status(500).json({ 
      error: "Failed to fetch news feed", 
      message: error.message,
      // Provide clean backup data in case RSS feed has transient failures
      fallback: true,
      items: getFallbackNews()
    });
  }
});

// API: Generate Uncle On commentary (安哥點評)
app.post("/api/news/commentary", async (req, res) => {
  const { title, snippet, categories } = req.body;
  
  if (!title) {
    res.status(400).json({ error: "Missing news title for commentary" });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    // Return a premium mock commentary with a notice if API key is not available
    res.json({
      wittyComment: `（🚨 安哥廣播提示：你未喺 Secrets Panel 設定 GEMINI_API_KEY 呀！不過唔緊要，安哥先用我二十年桌遊內功頂住！）\n\n呢單新聞講 ${title}，安哥一睇就知係正嘢！事關桌遊界好少有咁嘅搞作。不論係重策定輕策，出得呢個 IP 嘅就代表有充足嘅粉絲底盤！`,
      gameMechanics: `睇落呢隻遊戲將會結合「卡牌驅動」同埋「區域控制」，對新手嚟講非常容易上手，對老手嚟講又有充份嘅吹水同嘴砲空間！`,
      toxicityIndex: 4,
      toxicityReason: `見到即入！未開波就已經聞到陣高毒物質，安哥建議各位準備定銀包啦！`,
      goldenQuote: `「桌遊無分貴賤，最緊要一齊開團、一齊笑！」`,
    });
    return;
  }

  try {
    const systemPrompt = `You are "桌遊達人安哥" (Boardgame Master Uncle On), a legendary Cantonese-speaking boardgame expert, reviewer, and influencer based in Hong Kong/Taiwan.
You have 20 years of experience in the board game industry. You write in fluent, humorous, and lively Hong Kong Traditional Chinese, mixing local Cantonese slang particles (like "喇", "呀", "正嘢", "開箱", "毒素", "開團", "重策", "極高毒性", "買起") naturally with standard traditional Chinese.
You are passionate, extremely knowledgeable, and like to joke, evaluate game mechanics, and judge whether a game is worth backing or buying.

Given the news title and snippet, generate your premium, signature expert insight "安哥點評" containing:
1. "wittyComment": Humorous, Cantonese-style personal commentary.
2. "gameMechanics": Professional speculation or analysis on the game's mechanics, worth, or theme based on the title/context.
3. "toxicityIndex": A hype/poison factor (1 to 5 stars), based on how tempting/must-buy the game is ("毒性" refers to boardgame hype/infectiousness in Cantonese boardgame community).
4. "toxicityReason": A short, fun, 1-sentence description backing up the star rating (in Cantonese).
5. "goldenQuote": A catchy, witty board game golden quote or one-liner.`;

    const prompt = `新聞標題: ${title}\n新聞內容精簡: ${snippet || "無"}\n遊戲分類: ${(categories || []).join(", ")}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            wittyComment: { 
              type: Type.STRING, 
              description: "安哥鬼馬點評 - Vivid, rich Cantonese commentary about this news. Speak like a friendly local expert." 
            },
            gameMechanics: { 
              type: Type.STRING, 
              description: "遊戲機制同埋點睇 - Speculative board game design, gameplay, or target audience analysis." 
            },
            toxicityIndex: { 
              type: Type.INTEGER, 
              description: "安哥毒性指數 - Evaluated buy temptation rating, from 1 (lowest) to 5 (highest)." 
            },
            toxicityReason: { 
              type: Type.STRING, 
              description: "毒性評級簡評 - A brief, witty sentence in Cantonese explaining the index." 
            },
            goldenQuote: { 
              type: Type.STRING, 
              description: "安哥金句 - A signature funny/inspiring one-liner Quote about board gaming or life." 
            }
          },
          required: ["wittyComment", "gameMechanics", "toxicityIndex", "toxicityReason", "goldenQuote"]
        }
      }
    });

    const resultText = response.text || "{}";
    const parsedResult = JSON.parse(resultText);
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ 
      error: "Gemini server error", 
      message: error.message,
      // Provide a funny explanation as fallback in case of rate limits / safety blocks
      wittyComment: `唉呀，安哥被桌遊神殿暫時禁言咗（Gemini API 連線唔到）！不過冇問題，呢隻 Game 睇落依然極高質，安哥建議各位保持心跳，準備好籌碼！`,
      gameMechanics: `睇呢個標題就知道大有來頭，機制方面絕對係老少咸宜，最啱開趴！`,
      toxicityIndex: 3,
      toxicityReason: `安全毒素，可以再觀望吓先入！`,
      goldenQuote: `「只要有牌喺手，天塌落黎當被蓋！」`
    });
  }
});

// Start our custom server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Integration of Vite as middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serving built files in production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();

// Fallback Board game news array if RSS feed is totally down or blocked by network
function getFallbackNews() {
  return [
    {
      id: "fallback-1",
      title: "Gloomhaven successor 'Frosthaven' gets major official companion app update",
      link: "https://www.dicebreaker.com",
      pubDate: new Date().toUTCString(),
      creator: "Alex Meehan",
      contentSnippet: "Cephalofair Games announced a total gameplay integration update for its companion application, streamlining combat decks, loot tracking, and monster intelligence for the beastly cooperative campaign.",
      categories: ["Frosthaven", "Board Games", "News"],
      imageUrl: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "fallback-2",
      title: "Catan: New 3D Edition Expansion 'Seafarers & Cities & Knights' announced",
      link: "https://www.dicebreaker.com",
      pubDate: new Date().toUTCString(),
      creator: "Matt Jarvis",
      contentSnippet: "Assemble your painted hexes! Asmodee announces the gorgeous 3D version expansion integrating the core strategic mechanics of both Seafarers and Cities & Knights into one majestic shelf-buster.",
      categories: ["Catan", "Board Games", "News"],
      imageUrl: "https://images.unsplash.com/photo-1606167668584-78701c57f13d?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "fallback-3",
      title: "Scythe designers unveil 'Expeditions: Ironclad Deluxe' featuring pre-painted mechs",
      link: "https://www.dicebreaker.com",
      pubDate: new Date().toUTCString(),
      creator: "Chase Carter",
      contentSnippet: "Stonemaier Games returns to the world of 1920+ with a high-fidelity Deluxe version containing custom metal coins, painted mech figures, and dual-layered player dashboards to enhance engine building.",
      categories: ["Expeditions", "Board Games", "News"],
      imageUrl: "https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&w=800&q=80"
    }
  ];
}
