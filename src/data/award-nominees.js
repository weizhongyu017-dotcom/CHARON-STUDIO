/**
 * Sonic Luminous Award — nominated entries by category.
 * Sort key = artist Latin initial for A–Z display order.
 */
export const AWARD_NOMINEES = {
  "best-music-cover": {
    id: "best-music-cover",
    index: 30,
    zh: "最佳音乐封面",
    en: "Best Music Cover",
    status: "NOMINATED",
    year: 2026,
    nominees: [
      {
        artist: "Ariana Grande",
        work: "petal",
        kind: "album",
        kindZh: "专辑",
        sortKey: "Ariana Grande",
        cover: "./src/media/best-music-cover/ariana-grande-petal.jpg",
      },
      {
        artist: "Charli xcx",
        work: "Music, Fashion, Film",
        kind: "album",
        kindZh: "专辑",
        sortKey: "Charli xcx",
        cover: "./src/media/best-music-cover/charli-xcx-music-fashion-film.jpg",
      },
      {
        artist: "Gracie Abrams",
        work: "Daughter from Hell (Deluxe)",
        kind: "album",
        kindZh: "专辑",
        sortKey: "Gracie Abrams",
        cover: "./src/media/best-music-cover/gracie-abrams-dfh-deluxe.jpg",
      },
      {
        artist: "Lana Del Rey",
        work: "White Feather Hawk Tail Deer Hunter",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Lana Del Rey",
        cover: "./src/media/best-music-cover/lana-del-rey-white-feather.jpg",
      },
      {
        artist: "林忆莲",
        work: "幻觉动物",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Lin Yilian",
        cover: "./src/media/best-music-cover/sandy-lam-huanjue-dongwu.jpg",
      },
      {
        artist: "Olivia Rodrigo",
        work: "you seem pretty sad for a girl so in love",
        kind: "album",
        kindZh: "专辑",
        sortKey: "Olivia Rodrigo",
        cover: "./src/media/best-music-cover/olivia-rodrigo-you-seem-pretty-sad.jpg",
      },
      {
        artist: "RAYE",
        work: "Nightingale Lane.",
        kind: "album",
        kindZh: "专辑",
        sortKey: "RAYE",
        cover: "./src/media/best-music-cover/raye-nightingale-lane.jpg",
      },
      {
        artist: "Ravyn Lenae",
        work: "Blue Island",
        kind: "album",
        kindZh: "专辑",
        sortKey: "Ravyn Lenae",
        cover: "./src/media/best-music-cover/ravyn-lenae-blue-island.jpg",
      },
      {
        artist: "徐佳莹",
        work: "心里学",
        kind: "album",
        kindZh: "专辑",
        sortKey: "Xu Jiaying",
        cover: "./src/media/best-music-cover/lala-hsu-xinlixue.jpg",
      },
      {
        artist: "Zach Bryan",
        work: "Young Manhood and Other Donatable Organs",
        kind: "album",
        kindZh: "专辑",
        sortKey: "Zach Bryan",
        cover: "./src/media/best-music-cover/zach-bryan-young-manhood.jpg",
      },
    ],
  },

  "best-vocal-single": {
    id: "best-vocal-single",
    index: 20,
    zh: "最佳歌唱单曲",
    en: "Best Vocal Single",
    status: "NOMINATED",
    year: 2026,
    nominees: [
      {
        artist: "Adele",
        work: "To Be Loved",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Adele",
        cover: "./src/media/best-vocal-single/adele-to-be-loved.jpg",
      },
      {
        artist: "Charlie Puth / 宇多田光",
        work: "Home (feat. Hikaru Utada)",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Charlie Puth",
        cover: "./src/media/best-vocal-single/charlie-puth-home.jpg",
      },
      {
        artist: "丁世光",
        work: "凌月",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Ding Shiguang",
        cover: "./src/media/best-vocal-single/ding-shiguang-lingyue.jpg",
      },
      {
        artist: "窦靖童",
        work: "电台情歌 (Live)",
        kind: "live",
        kindZh: "现场",
        sortKey: "Dou Jingtong",
        cover: "./src/media/best-vocal-single/dou-jingtong-diantai-qingge.jpg",
      },
      {
        artist: "Harry Styles",
        work: "Coming Up Roses",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Harry Styles",
        cover: "./src/media/best-vocal-single/harry-styles-coming-up-roses.jpg",
      },
      {
        artist: "Miley Cyrus",
        work: "Orbit",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Miley Cyrus",
        cover: "./src/media/best-vocal-single/miley-cyrus-orbit.jpg",
      },
      {
        artist: "Olivia Rodrigo",
        work: "stupid song",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Olivia Rodrigo",
        cover: "./src/media/best-vocal-single/olivia-rodrigo-stupid-song.jpg",
      },
      {
        artist: "秦昊Jeff",
        work: "西窗的雨",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Qin Hao",
        cover: "./src/media/best-vocal-single/qin-hao-xichuang-de-yu.jpg",
      },
      {
        artist: "RAYE / Hans Zimmer",
        work: "Click Clack Symphony (feat. Hans Zimmer)",
        kind: "single",
        kindZh: "单曲",
        sortKey: "RAYE",
        cover: "./src/media/best-vocal-single/raye-click-clack-symphony.jpg",
      },
      {
        artist: "单依纯",
        work: "多少的光阴",
        kind: "single",
        kindZh: "单曲",
        sortKey: "Shan Yichun",
        cover: "./src/media/best-vocal-single/shan-yichun-duoshao-de-guangyin.jpg",
      },
    ],
  },
};

export function getAwardNominees(id) {
  const pack = AWARD_NOMINEES[id];
  if (!pack) return null;
  const nominees = [...pack.nominees].sort((a, b) =>
    String(a.sortKey).localeCompare(String(b.sortKey), "en", { sensitivity: "base" })
  );
  return { ...pack, nominees };
}
