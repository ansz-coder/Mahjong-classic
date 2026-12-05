const NUM_ZH = ["一", "二", "三", "四", "五", "六", "七", "八", "九"];
const NUM_PY = ["Yi", "Er", "San", "Si", "Wu", "Liu", "Qi", "Ba", "Jiu"];
const WIND_ZH = ["東", "南", "西", "北"];
const WIND_PY = ["Dong Feng", "Nan Feng", "Xi Feng", "Bei Feng"];
const WIND_SPEAK = ["东风", "南风", "西风", "北风"];
const DRAGON_ZH = ["中", "發", "白"];
const DRAGON_PY = ["Hong Zhong", "Fa Cai", "Bai Ban"];
const DRAGON_SPEAK = ["红中", "发财", "白板"];
const FLOWER_ZH = ["梅", "蘭", "菊", "竹", "春", "夏", "秋", "冬"];
const FLOWER_PY = ["Mei", "Lan", "Ju", "Zhu", "Chun", "Xia", "Qiu", "Dong"];
const SUIT_PY = ["Wan", "Tong", "Tiao"];
const SUIT_SPEAK = ["万", "筒", "条"];

const NAMES = {
  en: { suit: ["Character", "Dot", "Bamboo"], wind: ["East Wind", "South Wind", "West Wind", "North Wind"],
    dragon: ["Red Dragon", "Green Dragon", "White Dragon"], flower: ["Plum", "Orchid", "Chrysanthemum", "Bamboo", "Spring", "Summer", "Autumn", "Winter"] },
  id: { suit: ["Karakter", "Bulat", "Bambu"], wind: ["Angin Timur", "Angin Selatan", "Angin Barat", "Angin Utara"],
    dragon: ["Naga Merah", "Naga Hijau", "Naga Putih"], flower: ["Bunga Plum", "Anggrek", "Krisan", "Bambu", "Musim Semi", "Musim Panas", "Musim Gugur", "Musim Dingin"] },
  zh: { suit: ["万", "筒", "条"], wind: ["东风", "南风", "西风", "北风"], dragon: ["红中", "发财", "白板"],
    flower: ["梅", "兰", "菊", "竹", "春", "夏", "秋", "冬"] },
};

export const tileType = (id) => (id < 136 ? Math.floor(id / 4) : 34 + (id - 136));
export const WIND_CHARS = WIND_ZH;
export { NUM_ZH, WIND_ZH, DRAGON_ZH, FLOWER_ZH };

export const tileName = (t, lang = "en") => {
  const n = NAMES[lang] || NAMES.en;
  if (t < 27) {
    const s = Math.floor(t / 9), k = t % 9;
    return lang === "zh" ? `${NUM_ZH[k]}${n.suit[s]}` : `${k + 1} ${n.suit[s]}`;
  }
  if (t < 31) return n.wind[t - 27];
  if (t < 34) return n.dragon[t - 31];
  return n.flower[t - 34];
};

export const tilePinyin = (t) => {
  if (t < 27) return `${NUM_PY[t % 9]} ${SUIT_PY[Math.floor(t / 9)]}`;
  if (t < 31) return WIND_PY[t - 27];
  if (t < 34) return DRAGON_PY[t - 31];
  return FLOWER_PY[t - 34];
};

export const tileSpeech = (t) => {
  if (t < 27) return `${NUM_ZH[t % 9]}${SUIT_SPEAK[Math.floor(t / 9)]}`;
  if (t < 31) return WIND_SPEAK[t - 27];
  if (t < 34) return DRAGON_SPEAK[t - 31];
  return FLOWER_ZH[t - 34];
};

export const ACTION_SPEECH = { chi: "吃！", pong: "碰！", kong: "杠！", hu: "胡了！", zimo: "自摸！" };
