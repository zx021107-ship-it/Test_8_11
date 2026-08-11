import type { Character, GalleryItem } from "../types";

const baseCharacters = [
  {
    id: 1,
    name: "YUE",
    category: "CHARACTER 01",
    image: "/assets/characters/yue.png",
    background: "#D4DEE0",
    panel: "#B8C8CC",
    ink: "#24292A",
    accent: "#E19A6C",
    description: "A quiet observer shaped by paper, pale light and unhurried thought.",
  },
  {
    id: 2,
    name: "HANA",
    category: "CHARACTER 02",
    image: "/assets/characters/hana.png",
    background: "#B8C8B7",
    panel: "#91A991",
    ink: "#202820",
    accent: "#D67E87",
    description: "Soft-spoken and open, carrying spring details into ordinary days.",
  },
  {
    id: 3,
    name: "MIKA",
    category: "CHARACTER 03",
    image: "/assets/characters/mika.png",
    background: "#BF765B",
    panel: "#A95F45",
    ink: "#271B17",
    accent: "#F0D8B9",
    description: "A warm editorial presence with the patience of a practiced maker.",
  },
  {
    id: 4,
    name: "REI",
    category: "CHARACTER 04",
    image: "/assets/characters/rei.png",
    background: "#8FA8C2",
    panel: "#6F8EAE",
    ink: "#17212C",
    accent: "#EDE8DE",
    description: "Measured, architectural and precise, a portrait in cool structure.",
  },
  {
    id: 5,
    name: "NAGI",
    category: "CHARACTER 05",
    image: "/assets/characters/nagi.png",
    background: "#C99DAA",
    panel: "#AE7F90",
    ink: "#2D2027",
    accent: "#F2DECF",
    description: "A calm cadence of dusty rose, long lines and small gestures.",
  },
] as const;

const personalityWords = [
  ["沉静内敛", "敏锐观察", "慢热真诚", "克制温柔", "独立思考", "安静坚定"],
  ["温柔明朗", "热爱日常", "自然坦率", "细腻体贴", "好奇灵动", "真诚开放"],
  ["温暖可靠", "耐心专注", "松弛坦然", "勤勉踏实", "善于倾听", "柔韧坚定"],
  ["理性克制", "精准果断", "冷静敏锐", "秩序清晰", "独立自持", "外冷内热"],
  ["松弛自在", "浪漫细腻", "安静随和", "轻盈敏感", "温吞坚定", "自在真诚"],
] as const;

export const CHARACTERS: Character[] = baseCharacters.map((character, characterIndex) => {
  const words = personalityWords[characterIndex] ?? personalityWords[0];
  const gallery: GalleryItem[] = words.map((text, itemIndex) => {
    const palette = baseCharacters[(characterIndex + itemIndex) % baseCharacters.length] ?? character;
    return {
      text,
      kicker: "PERSONALITY",
      body: text,
      note: character.name,
      background: itemIndex % 2 === 0 ? character.background : palette.background,
      foreground: character.ink,
      accent: character.accent,
    };
  });

  return { ...character, gallery };
});
