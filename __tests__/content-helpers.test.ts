import {
  modules,
  getModule,
  getLesson,
  getNextLesson,
  getPreviousLesson,
} from "../src/content";

describe("Content Registry", () => {
  describe("getModule", () => {
    it("returns module by id", () => {
      const mod = getModule("1");
      expect(mod).toBeDefined();
      expect(mod!.title).toBe("Foundation Knowledge");
    });

    it("returns undefined for non-existent module", () => {
      expect(getModule("999")).toBeUndefined();
    });

    it("returns undefined for empty string", () => {
      expect(getModule("")).toBeUndefined();
    });
  });

  describe("getLesson", () => {
    it("returns lesson within its module", () => {
      const lesson = getLesson("1", "1-1");
      expect(lesson).toBeDefined();
      expect(lesson!.title).toBe("Welcome to Home Building");
      expect(lesson!.moduleId).toBe("1");
    });

    it("returns undefined for wrong module/lesson combo", () => {
      // Lesson 2-1 exists in module 2, not module 1
      expect(getLesson("1", "2-1")).toBeUndefined();
    });

    it("returns undefined for non-existent lesson", () => {
      expect(getLesson("1", "1-99")).toBeUndefined();
    });
  });

  describe("getNextLesson — intra-module progression", () => {
    it("returns next lesson in same module", () => {
      const next = getNextLesson("1", "1-1");
      expect(next).toEqual({ moduleId: "1", lessonId: "1-2" });
    });

    it("returns null for last lesson of last module", () => {
      const lastModule = modules[modules.length - 1];
      const lastLesson = lastModule.lessons[lastModule.lessons.length - 1];
      if (lastLesson) {
        expect(getNextLesson(lastModule.id, lastLesson.id)).toBeNull();
      }
    });

    it("returns null for non-existent lesson", () => {
      expect(getNextLesson("1", "1-999")).toBeNull();
    });

    it("returns null for non-existent module", () => {
      expect(getNextLesson("999", "999-1")).toBeNull();
    });
  });

  describe("getNextLesson — cross-module progression", () => {
    it("advances to first lesson of next module after last lesson", () => {
      const mod1 = getModule("1")!;
      const lastLesson = mod1.lessons[mod1.lessons.length - 1];
      const next = getNextLesson("1", lastLesson.id);

      // Should jump to module 2
      const mod2 = getModule("2")!;
      if (mod2.lessons.length > 0) {
        expect(next).toEqual({
          moduleId: "2",
          lessonId: mod2.lessons[0].id,
        });
      } else {
        // If module 2 has no lessons, should skip to one that does or return null
        expect(next === null || next!.moduleId !== "1").toBe(true);
      }
    });

    it("skips empty modules when advancing", () => {
      // Find a module with no lessons followed by one with lessons
      for (let i = 0; i < modules.length - 1; i++) {
        const mod = modules[i];
        if (mod.lessons.length === 0) continue;

        const lastLesson = mod.lessons[mod.lessons.length - 1];
        const next = getNextLesson(mod.id, lastLesson.id);

        if (next) {
          // The next module should have lessons
          const nextMod = getModule(next.moduleId)!;
          expect(nextMod.lessons.length).toBeGreaterThan(0);
        }
      }
    });
  });

  describe("getPreviousLesson", () => {
    it("returns previous lesson in same module", () => {
      const prev = getPreviousLesson("1", "1-2");
      expect(prev).toEqual({ moduleId: "1", lessonId: "1-1" });
    });

    it("returns null for first lesson of first module", () => {
      const firstMod = modules[0];
      if (firstMod.lessons.length > 0) {
        expect(getPreviousLesson(firstMod.id, firstMod.lessons[0].id)).toBeNull();
      }
    });

    it("goes back to last lesson of previous module", () => {
      const mod2 = getModule("2")!;
      if (mod2.lessons.length > 0) {
        const prev = getPreviousLesson("2", mod2.lessons[0].id);
        const mod1 = getModule("1")!;
        expect(prev).toEqual({
          moduleId: "1",
          lessonId: mod1.lessons[mod1.lessons.length - 1].id,
        });
      }
    });

    it("returns null for non-existent module", () => {
      expect(getPreviousLesson("999", "999-1")).toBeNull();
    });
  });

  describe("bidirectional navigation consistency", () => {
    it("next then previous returns to original lesson", () => {
      const next = getNextLesson("1", "1-1");
      if (next) {
        const backAgain = getPreviousLesson(next.moduleId, next.lessonId);
        expect(backAgain).toEqual({ moduleId: "1", lessonId: "1-1" });
      }
    });

    it("previous then next returns to original lesson", () => {
      const prev = getPreviousLesson("1", "1-2");
      if (prev) {
        const forwardAgain = getNextLesson(prev.moduleId, prev.lessonId);
        expect(forwardAgain).toEqual({ moduleId: "1", lessonId: "1-2" });
      }
    });
  });
});
