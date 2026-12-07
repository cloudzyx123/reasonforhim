export type Illustration = 'tomb' | 'footsteps' | 'altar' | 'key' | 'circle' | 'door' | 'chair' | 'letters';

interface Copy {
  title: string;
  paragraphs: string[];
  action: string;
  quote?: string;
  /** A phrase inside `quote` to mark with restrained emphasis; the quoted text itself is unchanged. */
  quoteEmphasis?: string;
  citation?: string;
  source?: string;
  closing?: string;
}

interface Variant {
  id: number;
  kicker: string;
  layout?: 'boat' | 'aporia' | 'dante' | 'garden' | 'flock';
  art?: Illustration;
  /** The way out is a plain link rather than a button, so the page itself stays quiet. */
  quiet?: boolean;
  destination?: 'archive';
  original?: string;
  originalLang?: 'la' | 'fr';
  zh: Copy;
  en: Copy;
}

/**
 * Splits a Chinese title into clauses at its own punctuation, so a line break
 * falls between clauses rather than inside a word. An optional `|` marks an
 * extra phrase boundary in a long title that has no punctuation.
 */
export function titlePhrases(title: string): string[] {
  return title.split('|').flatMap(part => part.match(/[^，、；：？！。]+[，、；：？！。]*/g) ?? [part]);
}

/** Splits a quotation around the phrase it emphasises, without altering the quoted text. */
export function quoteParts(quote: string, emphasis?: string): [string, string, string] {
  const at = emphasis ? quote.indexOf(emphasis) : -1;
  if (!emphasis || at < 0) return [quote, '', ''];
  return [quote.slice(0, at), emphasis, quote.slice(at + emphasis.length)];
}

export const variants: Variant[] = [
  {
    id: 1,
    kicker: "REASON FOR HIM · PAGE NOT FOUND",
    zh: {
      title: "这一页，暂时不在书架上。",
      paragraphs: [
        "也许链接失效了，也许文章搬了家。",
        "不过，一次走错路，不必终止一场认真的追问。"
      ],
      action: "返回书房继续探索",
      closing: "让思考，走向更深处。"
    },
    en: {
      title: "This page is not on the shelf. Yet.",
      paragraphs: [
        "The link may have expired, or the essay may have moved.",
        "A wrong turn need not end a thoughtful search."
      ],
      action: "Return to the reading room",
      closing: "Let the search lead you deeper."
    }
  },
  {
    id: 2,
    kicker: "REASON FOR HIM · PAGE NOT FOUND",
    zh: {
      title: "关于这个页面的存在，证据不足。",
      paragraphs: [
        "我们进行了审慎的调查。",
        "遗憾的是，目前没有找到足以证明它存在的证据。",
        "找不到，不等于不存在。但在本该找到的地方找不到，也算是一种证据。不妨先检查一下网址。"
      ],
      action: "返回首页 · 重新搜索证据"
    },
    en: {
      title: "Evidence for this page is lacking.",
      paragraphs: [
        "We have investigated carefully.",
        "Regrettably, we have found no sufficient evidence that this page exists.",
        "Not found does not mean nonexistent. But failing to find something where it ought to be is a kind of evidence. It may be worth checking the address first."
      ],
      action: "Return home · Search again"
    }
  },
  {
    id: 3,
    kicker: "AN UNEXPECTED ODYSSEY",
    layout: "boat",
    zh: {
      title: "看来，你还没有抵达伊萨卡。",
      paragraphs: [
        "奥德修斯花了十年才找到回家的路。",
        "幸运的是，你不需要。"
      ],
      action: "返回故乡（首页） · 继续旅程"
    },
    en: {
      title: "It seems you have not reached Ithaca.",
      paragraphs: [
        "Odysseus took ten years to find his way home.",
        "Fortunately, you do not have to."
      ],
      action: "Return home · Continue the journey"
    }
  },
  {
    id: 4,
    kicker: "REASON FOR HIM · APORIA",
    layout: "aporia",
    zh: {
      title: "我唯一知道的，就是我找不到这一页。",
      paragraphs: [
        "苏格拉底大概会赞成我们诚实地承认无知。",
        "不过，问题还没有结束。",
        "接下来，我们应该去哪里寻找？"
      ],
      action: "返回首页 · 继续追问"
    },
    en: {
      title: "All I know is that I cannot find this page.",
      paragraphs: [
        "Socrates might approve of an honest admission of ignorance.",
        "But the question is not over.",
        "Where should we look next?"
      ],
      action: "Return home · Keep asking"
    }
  },
  {
    id: 5,
    kicker: "MATTHEW 28 · THE EMPTY TOMB",
    art: "tomb",
    zh: {
      title: "他不在这里。",
      paragraphs: [
        "历史上最有名的一次「找不到」，发生在一座坟墓前。妇女们来得很早，地方也没有找错，却没有找到她们所寻找的那一位。",
        "有些「找不到」，是因为我们失去了什么。那一天的「找不到」，却是因为死亡失去了它的权势。"
      ],
      action: "去加利利（回首页）",
      quote: "他不在这里，照他所说的，已经复活了……并且在你们以先往加利利去，在那里你们要见他。",
      citation: "《马太福音》28:6–7，和合本（神版，节选）",
      source: "https://www.bible.com/bible/48/MAT.28.CUNPSS-%E7%A5%9E"
    },
    en: {
      title: "He is not here.",
      paragraphs: [
        "History’s most famous “not found” happened at a tomb. The women arrived early and came to the right place. Yet the one they were looking for was not there.",
        "Some things cannot be found because we have lost them. That day, he could not be found because death had lost its power."
      ],
      action: "Go to Galilee (Home)",
      quote: "He is not here, for he has risen, just like he said. … he goes before you into Galilee; there you will see him.",
      citation: "Matthew 28:6–7, World English Bible (excerpt)",
      source: "https://ebible.org/eng-web/MAT28.htm"
    }
  },
  {
    id: 6,
    kicker: "DANTE · THE DARK WOOD",
    layout: "dante",
    zh: {
      title: "在我们人生旅程的中途",
      paragraphs: [
        "但丁发现自己置身于一片幽暗的林中，因为正路已经迷失。",
        "你此刻或许也走到了一个陌生的路口。不过别担心，他后来遇见了向导，你也可以从这里重新找到方向。"
      ],
      action: "请维吉尔带路（回首页）"
    },
    en: {
      title: "Midway upon the journey of our life",
      paragraphs: [
        "Dante found himself in a dark wood, having lost the straight way.",
        "Perhaps you have reached an unfamiliar crossroads too. He found a guide; you can find your way from here."
      ],
      action: "Let Virgil lead the way"
    }
  },
  {
    id: 7,
    layout: "garden",
    kicker: "GENESIS · A CALL IN THE GARDEN",
    zh: {
      title: "你在哪里？",
      quote: "耶和华　神呼唤那人，对他说：“你在哪里？”",
      citation: "《创世记》3:9，和合本",
      source: "https://www.bible.com/bible/48/GEN.3.CUNPSS-%E7%A5%9E",
      paragraphs: [
        "在伊甸园的叙事里，躲藏的是人，发出呼唤的是神。",
        "这一页走失了，愿你仍听见那声寻找人的呼唤。"
      ],
      action: "回到起点"
    },
    en: {
      title: "Where are you?",
      quote: "Yahweh God called to the man, and said to him, “Where are you?”",
      citation: "Genesis 3:9, World English Bible",
      source: "https://ebible.org/eng-web/GEN03.htm",
      paragraphs: [
        "In the garden story, the human being hides, and God calls out.",
        "This page may be missing. May you still hear the voice that seeks us."
      ],
      action: "Return to the beginning"
    }
  },
  {
    id: 8,
    layout: "flock",
    kicker: "LUKE · THE ONE THAT WAS LOST",
    zh: {
      title: "九十九只都在，这一只走丢了",
      quote: "你们中间谁有一百只羊失去一只，不把这九十九只撇在旷野、去找那失去的羊，直到找着呢？",
      citation: "《路加福音》15:4，和合本",
      source: "https://www.bible.com/bible/48/LUK.15.CUNPSS-%E7%A5%9E",
      paragraphs: [
        "页面走丢了，我们还在找。",
        "至于走丢的人，牧人从不放弃。"
      ],
      action: "回到羊群（首页）"
    },
    en: {
      title: "Ninety-nine are here. One is missing.",
      quote: "“Which of you men, if you had one hundred sheep and lost one of them, wouldn’t leave the ninety-nine in the wilderness and go after the one that was lost, until he found it?”",
      citation: "Luke 15:4, World English Bible",
      source: "https://ebible.org/eng-web/LUK15.htm",
      paragraphs: [
        "We are still looking for the missing page.",
        "The shepherd does not give up on the one who is lost."
      ],
      action: "Return to the flock"
    }
  },
  {
    id: 9,
    kicker: "HEBREWS 11 · ENOCH",
    art: "footsteps",
    zh: {
      title: "这一页，也许是被接去了。",
      paragraphs: [
        "以诺与神同行，走着走着，就被神接去了。",
        "我们的页面恐怕没这么属灵，多半只是网址出了点问题。"
      ],
      action: "继续同行（回首页）",
      quote: "以诺因着信，被接去，不至于见死，人也找不着他，因为　神已经把他接去了……",
      quoteEmphasis: "人也找不着他",
      citation: "《希伯来书》11:5，和合本（神版，节选）",
      source: "https://www.bible.com/bible/48/HEB.11.CUNPSS-%E7%A5%9E"
    },
    en: {
      title: "Perhaps this page was taken away.",
      paragraphs: [
        "Enoch walked with God, until God took him away.",
        "Our missing page is probably not quite so spiritual. The address may simply be wrong."
      ],
      action: "Keep walking (Home)",
      quote: "By faith Enoch was taken away, so that he wouldn’t see death, and he was not found, because God translated him.",
      quoteEmphasis: "he was not found",
      citation: "Hebrews 11:5, World English Bible (excerpt)",
      source: "https://ebible.org/eng-web/HEB11.htm"
    }
  },
  {
    id: 10,
    kicker: "ACTS 17 · THE AREOPAGUS",
    art: "altar",
    zh: {
      title: "有些寻找，才刚刚开始。",
      paragraphs: [
        "保罗看见雅典满城都是偶像，心里着急。然而，他却从一座献给「未识之神」的坛谈起，向雅典人讲述他们所不认识的那一位。",
        "他说，神其实离我们各人不远。",
        "这一页你没有找到，但或许还有更值得寻找的东西。"
      ],
      action: "继续寻找（回首页）",
      quote: "……遇见一座坛，上面写着『未识之神』。你们所不认识而敬拜的，我现在告诉你们。",
      citation: "《使徒行传》17:23，和合本（神版，节选）",
      source: "https://www.bible.com/bible/48/ACT.17.CUNPSS-%E7%A5%9E"
    },
    en: {
      title: "Some searches are only just beginning.",
      paragraphs: [
        "Paul saw that Athens was full of idols, and he was deeply troubled. Yet he began with an altar dedicated “to an unknown god,” and spoke to the Athenians about the one they did not know.",
        "God, he said, is not far from any of us.",
        "You did not find this page. Perhaps there is something more worth seeking."
      ],
      action: "Keep seeking (Home)",
      quote: "…I also found an altar with this inscription: ‘TO AN UNKNOWN GOD.’ What therefore you worship in ignorance, I announce to you.",
      citation: "Acts 17:23, World English Bible (excerpt)",
      source: "https://ebible.org/eng-web/ACT17.htm"
    }
  },
  {
    id: 11,
    kicker: "THE PILGRIM'S PROGRESS · DOUBTING CASTLE",
    art: "key",
    zh: {
      title: "钥匙一直在你怀里。",
      paragraphs: [
        "班扬笔下的基督徒与盼望走了一条看似好走的岔路，结果被关进疑惑寨，一关就是好几天。他们祷告到天快亮时，基督徒才想起怀中那把名叫「应许」的钥匙。",
        "这里不是疑惑寨。钥匙就在下面。"
      ],
      action: "开门（回首页）",
      quote: "我怀中有一把钥匙，名叫「应许」……",
      citation: "班扬《天路历程》第一部，疑惑寨（本站自译）",
      source: "https://www.gutenberg.org/files/131/131-h/131-h.htm"
    },
    en: {
      title: "The key was in your bosom all along.",
      paragraphs: [
        "In Bunyan’s story, Christian and Hopeful take an easier-looking path and end up imprisoned in Doubting Castle for several days. They pray until almost break of day; only then does Christian remember the key in his bosom, called Promise.",
        "This is not Doubting Castle. The key is just below."
      ],
      action: "Open the door (Home)",
      quote: "I have a Key in my bosom called Promise…",
      citation: "John Bunyan, The Pilgrim’s Progress, Part I",
      source: "https://www.gutenberg.org/files/131/131-h/131-h.htm"
    }
  },
  {
    id: 12,
    kicker: "LEIBNIZ · THE PRINCIPLE OF SUFFICIENT REASON",
    art: "circle",
    original: "Pourquoi il y a plutôt quelque chose que rien ?",
    originalLang: "fr",
    zh: {
      title: "为什么是无，而不是有？",
      paragraphs: [
        "莱布尼茨问过一个更大的问题：为什么有，而不是无？",
        "这一页为什么没有，或许很容易解释。",
        "至于为什么有这个世界，有这个网站，还有正在读这行字的你，那就是另一个问题了。"
      ],
      action: "去看看存在的东西（回首页）",
      quote: "为什么有，而不是无？",
      citation: "莱布尼茨《以理性为基础的自然与神恩的原则》，§7（1714，本站自译）",
      source: "https://fr.wikisource.org/wiki/Page:Œuvres_philosophiques_de_Leibniz,_Alcan,_1900,_tome_1.djvu/755"
    },
    en: {
      title: "Why is there nothing rather than something?",
      paragraphs: [
        "Leibniz asked a much bigger question: why is there something rather than nothing?",
        "The absence of this page may be easy enough to explain.",
        "Why there is a world, a website, and a reader of these words at all—that is another question."
      ],
      action: "See what does exist (Home)",
      quote: "Why is there something rather than nothing?",
      citation: "Leibniz, Principles of Nature and Grace, §7 (1714, site translation)",
      source: "https://fr.wikisource.org/wiki/Page:Œuvres_philosophiques_de_Leibniz,_Alcan,_1900,_tome_1.djvu/755"
    }
  },
  {
    id: 13,
    kicker: "AUGUSTINE · CONFESSIONS X.27.38",
    art: "door",
    original: "et ecce intus eras et ego foris, et ibi te quaerebam…",
    originalLang: "la",
    zh: {
      title: "我们在外面找了很久。",
      paragraphs: [
        "奥古斯丁年轻时四处寻找真理，后来才发现，他所寻找的那一位，比他最深的内在更内在，又比他最高之处更高（参《忏悔录》III.6.11）。",
        "这一页我们没有找到。但你真正寻找的，也许本来就不在任何一个网址里。"
      ],
      action: "重新寻找（回首页）",
      quote: "看哪，你在我里面，我却在外面，在那里寻找你。",
      citation: "奥古斯丁《忏悔录》X.27.38（本站自译）",
      source: "https://www.ub.uni-freiburg.de/fileadmin/ub/referate/04/augustinus/august01.htm"
    },
    en: {
      title: "We have been looking outside for a long time.",
      paragraphs: [
        "Augustine spent his youth searching for truth, only to discover that the one he sought was more inward than his inmost self, and higher than his highest (cf. Confessions III.6.11).",
        "We could not find this page. But perhaps what you are truly looking for cannot be found at any web address."
      ],
      action: "Begin the search again (Home)",
      quote: "And behold, you were within, and I was outside, and there I sought you.",
      citation: "Augustine, Confessions X.27.38 (site translation)",
      source: "https://www.ub.uni-freiburg.de/fileadmin/ub/referate/04/augustinus/august01.htm"
    }
  },
  {
    id: 14,
    kicker: "PASCAL · PENSÉES",
    art: "chair",
    quiet: true,
    original: "…tout le malheur des hommes vient d’une seule chose, qui est de ne savoir pas demeurer en repos dans une chambre.",
    originalLang: "fr",
    zh: {
      title: "不妨在这里坐一会儿。",
      paragraphs: [
        "帕斯卡认为，人不停地寻找消遣，是为了逃避面对自身的处境。",
        "你刚刚失去了一个可以点下去的链接。这片刻的空白，也许并不坏。",
        "等你坐够了，门在下面。"
      ],
      action: "起身，继续（回首页）",
      quote: "人的一切不幸都来自一件事：不懂得安静地待在一个房间里。",
      citation: "帕斯卡《思想录》，L136 / B139（本站自译）",
      source: "https://www.penseesdepascal.fr/Divertissement/Divertissement4-moderne.php"
    },
    en: {
      title: "Perhaps sit here for a while.",
      paragraphs: [
        "Pascal thought that we keep seeking distractions to avoid facing our own condition.",
        "You have just lost a link to click. A moment of quiet might not be such a bad thing.",
        "When you are ready, the door is below."
      ],
      action: "Get up and carry on (Home)",
      quote: "All human unhappiness comes from one thing: not knowing how to remain quietly in a room.",
      citation: "Pascal, Pensées, L136 / B139 (site translation)",
      source: "https://www.penseesdepascal.fr/Divertissement/Divertissement4-moderne.php"
    }
  },
  {
    id: 15,
    kicker: "BORGES · THE LIBRARY OF BABEL",
    art: "letters",
    destination: "archive",
    zh: {
      title: "理论上，这一页应该存在。",
      paragraphs: [
        "在博尔赫斯的巴别图书馆里，几乎一切可以写成的文字都已写成。你要找的内容，也许就藏在浩如烟海的乱码之中。",
        "可惜，拥有一切可能的文字，不等于拥有知识。",
        "我们的图书馆小得多。好处是，我们有目录。"
      ],
      action: "查目录（文章馆藏）"
    },
    en: {
      title: "In theory, this page ought to exist.",
      paragraphs: [
        "In Borges’s Library of Babel, nearly everything that can be written has already been written. What you are looking for might be hidden somewhere in an ocean of gibberish.",
        "But having every possible arrangement of words is not the same as having knowledge.",
        "Our library is much smaller. The good news is that we have a catalogue."
      ],
      action: "Consult the catalogue (Archive)"
    }
  }
];
