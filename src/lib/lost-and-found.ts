/**
 * “404：失落与寻见” exhibition. The fifteen 404 variants keep their own copy,
 * numbering and art in `not-found.ts`; this file only adds the curatorial layer:
 * the order of the rooms, a short name and a label for each exhibit.
 */
type Lang = 'zh' | 'en';
type Text = Record<Lang, string>;

export interface Room {
  id: string;
  label: Text;
  title: Text;
  intro: Text;
  /** Variant ids in curatorial order. Catalogue numbers stay the 404 ids. */
  exhibits: number[];
}

export const exhibition = {
  path: { zh: '/zh/lost-and-found/', en: '/en/lost-and-found/' },
  title: { zh: '404：失落与寻见', en: '404: Lost and Found' },
  subtitle: 'The Art of Not Finding',
  dek: {
    zh: '关于寻找、失落、存在与归家的十五则微型随笔',
    en: 'Fifteen miniature essays on seeking, losing, existence and coming home',
  },
  description: {
    zh: '本站十五个 404 页面的小型展览：关于寻找、失落、存在与归家的十五则微型随笔。',
    en: 'A small exhibition of this site’s fifteen 404 pages: miniature essays on seeking, losing, existence and coming home.',
  },
  epigraph: {
    zh: { text: '因为我这个儿子是死而复活，失而又得的。', citation: '《路加福音》15:24，和合本（神版）', source: 'https://www.bible.com/bible/48/LUK.15.CUNPSS-%E7%A5%9E' },
    en: { text: 'He was lost and is found.', citation: 'Luke 15:24, World English Bible (excerpt)', source: 'https://ebible.org/eng-web/LUK15.htm' },
  },
  foreword: {
    zh: [
      '这十五个页面，原本只在一种时候出现：有人走错了路。链接失效，网址改动，读者落进一页空白。我们在每一页空白里，各放了一段小小的文字。',
      '它们讲的都是同一件事：寻找。荷马的归途，但丁的迷林，苏格拉底的无路可走，博尔赫斯无尽的书架；也有园中那一声「你在哪里」，撇下九十九只去找的那一只，以及一座找不到人的坟墓。',
      '这里按寻找的路线，把它们排成四个展厅。每一件都可以点开，在它原本所在的地方，也就是一个找不到的页面里，观看原作。',
    ],
    en: [
      'These fifteen pages were made to appear at only one moment: when someone has lost their way. A broken link, a changed address, and a reader lands on a blank page. On each blank page we placed a small piece of writing.',
      'All of them are about the same thing: seeking. Homer’s road home, Dante’s dark wood, Socrates with no way through, Borges’s endless shelves; and also the call in the garden, “Where are you?”, the one sheep the shepherd goes after, and a tomb in which no one could be found.',
      'Here they are arranged in four rooms, along the path of a search. Each one opens where it lives: on a page that cannot be found.',
    ],
  },
  closing: {
    zh: '有时，迷路正是寻见的开始。',
    en: 'Sometimes, getting lost is the beginning of finding.',
  },
};

/** Short names for the index, by catalogue number. */
export const names: Record<number, Text> = {
  1: { zh: '不在书架上', en: 'Not on the Shelf' },
  2: { zh: '存在的证据', en: 'Evidence of Existence' },
  3: { zh: '伊萨卡', en: 'Ithaca' },
  4: { zh: '无路可走', en: 'No Way Through' },
  5: { zh: '空坟墓', en: 'The Empty Tomb' },
  6: { zh: '幽暗森林', en: 'The Dark Wood' },
  7: { zh: '你在哪里', en: 'Where Are You?' },
  8: { zh: '失落的羊', en: 'The Lost Sheep' },
  9: { zh: '以诺', en: 'Enoch' },
  10: { zh: '未识之神', en: 'The Unknown God' },
  11: { zh: '应许之钥', en: 'The Key Called Promise' },
  12: { zh: '有与无', en: 'Something and Nothing' },
  13: { zh: '内与外', en: 'Within and Without' },
  14: { zh: '安静的房间', en: 'A Quiet Room' },
  15: { zh: '巴别图书馆', en: 'The Library of Babel' },
};

/** Curator’s labels: only what the 404 page itself does not say. */
export const labels: Record<number, Text> = {
  1: {
    zh: '展览的起点。其余各页借荷马、但丁与圣经说话，这一页只说这座书房自己：走错一次路，不必终止一场认真的追问。',
    en: 'The starting point. The other pages speak through Homer, Dante and Scripture; this one speaks only of the study itself: a wrong turn need not end a serious search.',
  },
  2: {
    zh: '护教学的老问题，在这里讲成一个玩笑。在本该找到的地方找不到，确实算一点证据。这一页公平地承认了这一点，然后建议你检查网址。',
    en: 'An old question of apologetics, told as a joke. Failing to find something where it ought to be really is some evidence. The page concedes as much, then suggests you check the address.',
  },
  3: {
    zh: '特洛伊之战以后，奥德修斯又漂泊了十年才回到家。题签借了一个现代的玩笑，引文却出自《奥德赛》第九卷：他正在向费埃克斯人的国王讲述自己的故乡。',
    en: 'After Troy, Odysseus wandered ten more years before reaching home. The heading borrows a modern joke, but the quotation is from Book IX, where he tells the Phaeacian king about his homeland.',
  },
  4: {
    zh: 'ἀπορία 的字面意思是「没有通道」，用在一个找不到的页面上再贴切不过。在《美诺篇》里，苏格拉底说那个陷入困惑的少年反而更好了：知道自己无知，他才会想去补救。',
    en: 'Aporia means, literally, “no passage”: apt for a page that cannot be found. In the Meno, Socrates says the perplexed boy is better off: knowing his ignorance, he will now wish to remedy it.',
  },
  5: {
    zh: '全展的终章。在别的页面里，找不到是一种失败；在这里，找不到是好消息：「他不在这里，照他所说的，已经复活了。」',
    en: 'The last exhibit. Elsewhere, not finding is a failure; here it is good news: “He is not here, for he has risen, just like he said.”',
  },
  6: {
    zh: '《神曲》开篇的迷林。但丁登不上眼前的山，维吉尔只能领他绕远路，先穿过地狱。有时，回去的路比来时更长。',
    en: 'The dark wood at the opening of the Comedy. Dante cannot climb the hill before him; Virgil can only lead him the long way round, through Hell. Sometimes the way back is longer than the way in.',
  },
  7: {
    zh: '圣经里神向人发出的第一个问题，不是为了获取信息，而是为了寻回那个躲藏的人。从这里开始，主动寻找的一方换了。',
    en: 'The first question God asks in the Bible is not a request for information but a search for the one who is hiding. From here on, the one doing the seeking changes.',
  },
  8: {
    zh: '牧人撇下九十九只，去找那一只，「直到找着」。《路加福音》第 15 章接着讲了失钱与浪子，三个比喻都结束在同一种欢喜里。',
    en: 'The shepherd leaves the ninety-nine to look for the one “until he found it.” Luke 15 goes on to the lost coin and the lost son; all three parables end in the same joy.',
  },
  9: {
    zh: '「人也找不着他」，希腊原文 οὐχ ηὑρίσκετο，字面就是 not found。十五页之中，只有这一处是经文自己说出了 404。',
    en: '“He was not found”: in Greek, οὐχ ηὑρίσκετο. Of all fifteen, this is the one place where Scripture itself says 404.',
  },
  10: {
    zh: '雅典满城都是偶像，保罗却从一座献给「未识之神」的坛讲起。人的寻找本身，成了福音的入口。',
    en: 'In a city full of idols, Paul began with an altar “to an unknown god.” The human search itself became a doorway to the gospel.',
  },
  11: {
    zh: '疑惑寨的钥匙一直在基督徒怀里，他是在祷告到天快亮时才想起来的。困住他们的不是锁，而是忘记。',
    en: 'The key to Doubting Castle was in Christian’s bosom all along; he remembered it only after praying until almost break of day. What held them was not the lock but their forgetting.',
  },
  12: {
    zh: '莱布尼茨问「为什么有，而不是无」，这一页把问题倒过来问。他自己在同一著作第 8 节给出的回答是：万物最终的理由，就是我们所称的神。',
    en: 'Leibniz asked why there is something rather than nothing; this page asks it the other way round. His own answer, in §8 of the same work: that ultimate reason for things is what we call God.',
  },
  13: {
    zh: '《忏悔录》第十卷：「你在我里面，我却在外面。」奥古斯丁在外面找了半生，才明白所寻的那一位一直在里面。展览在这里转身。',
    en: 'Confessions X: “You were within, and I was outside.” Augustine searched outside for half a lifetime before he understood that the one he sought was within. Here the exhibition turns.',
  },
  14: {
    zh: '帕斯卡说，人的一切不幸都来自不懂得安静地待在房间里。一个找不到的页面，碰巧就是这样一个房间：没有可以再点下去的链接。',
    en: 'Pascal said all human unhappiness comes from not knowing how to remain quietly in a room. A missing page happens to be such a room: there is nothing left to click.',
  },
  15: {
    zh: '博尔赫斯的图书馆收着一切可能的书，却因此几乎读不出任何意义。这一页的字符纹理只用他设定的 25 个符号：22 个字母、空格、逗号与句点。',
    en: 'Borges’s library holds every possible book, and for that very reason yields almost no meaning. This page’s texture uses only his 25 symbols: 22 letters, the space, the comma and the period.',
  },
};

export const rooms: Room[] = [
  {
    id: 'prologue',
    label: { zh: '序厅', en: 'Prologue' },
    title: { zh: '书房', en: 'The Study' },
    intro: { zh: '一切从一座书房开始：书架上，少了一页。', en: 'It begins in a study, with one page missing from the shelf.' },
    exhibits: [1],
  },
  {
    id: 'room-1',
    label: { zh: '第一展厅', en: 'Room I' },
    title: { zh: '找不到', en: 'Not Found' },
    intro: { zh: '有些问题，理性追到尽头仍找不到答案。承认找不到，也是一种诚实。', en: 'Some questions outrun reason’s search. To admit we have not found the answer is its own kind of honesty.' },
    exhibits: [2, 4, 12, 15],
  },
  {
    id: 'room-2',
    label: { zh: '第二展厅', en: 'Room II' },
    title: { zh: '迷途与归途', en: 'Lost Ways, Ways Home' },
    intro: { zh: '人在路上：迷路，漂泊，坐立不安，直到想起怀中的应许。', en: 'People on the road: lost, wandering, restless, until they remember the promise they were carrying.' },
    exhibits: [3, 6, 14, 11],
  },
  {
    id: 'room-3',
    label: { zh: '第三展厅', en: 'Room III' },
    title: { zh: '转身', en: 'Turning' },
    intro: { zh: '寻找的方向忽然倒转：所寻的那一位，原来离我们很近。', en: 'The search turns around: the one we were seeking was near all along.' },
    exhibits: [13, 10],
  },
  {
    id: 'room-4',
    label: { zh: '第四展厅', en: 'Room IV' },
    title: { zh: '被寻找', en: 'Being Sought' },
    intro: { zh: '最后，主动的一方换了：呼唤人的是神，寻找羊的是牧人；有些「找不到」，是因为神已经做了什么。', en: 'In the end the initiative changes hands: God is the one who calls, the shepherd the one who searches; and some things cannot be found because God has already acted.' },
    exhibits: [7, 8, 9, 5],
  },
];

/** Where each exhibit lives: its own 404 page, opened on that variant. */
export const originalHref = (lang: Lang, id: number) => `/${lang}/404/?variant=${id}`;
export const anchor = (id: number) => `no-${String(id).padStart(2, '0')}`;
