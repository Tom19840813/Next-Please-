import { describe, it, expect } from "vitest";
import { DIFFICULTY_CONFIGS, type DifficultyLevel } from "./difficulty";

const LEVELS: DifficultyLevel[] = ["easy", "medium", "hard", "expert"];

describe("DIFFICULTY_CONFIGS", () => {
  it("defines all four difficulty levels with a label and description", () => {
    for (const level of LEVELS) {
      expect(DIFFICULTY_CONFIGS[level].label).toBeTruthy();
      expect(DIFFICULTY_CONFIGS[level].description).toBeTruthy();
    }
  });

  it("scales time down and score bonus up as difficulty rises", () => {
    const time = LEVELS.map((l) => DIFFICULTY_CONFIGS[l].timeMultiplier);
    const score = LEVELS.map((l) => DIFFICULTY_CONFIGS[l].scoreMultiplier);
    expect(time).toEqual([...time].sort((a, b) => b - a));
    expect(score).toEqual([...score].sort((a, b) => a - b));
  });
});
