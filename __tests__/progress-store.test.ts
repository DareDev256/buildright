import { useProgressStore } from "../src/stores/useProgressStore";

// Reset store before each test for isolation
beforeEach(() => {
  useProgressStore.getState().reset();
});

describe("Progress Store", () => {
  describe("initial state", () => {
    it("starts with empty completed lessons", () => {
      expect(useProgressStore.getState().completedLessons).toEqual([]);
    });

    it("defaults to module 1, lesson 1-1", () => {
      const state = useProgressStore.getState();
      expect(state.currentModuleId).toBe("1");
      expect(state.currentLessonId).toBe("1-1");
    });
  });

  describe("markLessonComplete", () => {
    it("adds lesson to completed list", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      const completed = useProgressStore.getState().completedLessons;
      expect(completed).toHaveLength(1);
      expect(completed[0]).toMatchObject({
        moduleId: "1",
        lessonId: "1-1",
      });
    });

    it("stores completedAt timestamp", () => {
      const before = new Date().toISOString();
      useProgressStore.getState().markLessonComplete("1", "1-1");
      const after = new Date().toISOString();

      const { completedAt } = useProgressStore.getState().completedLessons[0];
      expect(completedAt >= before).toBe(true);
      expect(completedAt <= after).toBe(true);
    });

    it("stores quiz score when provided", () => {
      useProgressStore.getState().markLessonComplete("1", "1-2", 80);
      expect(useProgressStore.getState().completedLessons[0].quizScore).toBe(80);
    });

    it("stores undefined quiz score when not provided", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      expect(useProgressStore.getState().completedLessons[0].quizScore).toBeUndefined();
    });

    it("is idempotent — completing same lesson twice does not duplicate", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      useProgressStore.getState().markLessonComplete("1", "1-1");
      expect(useProgressStore.getState().completedLessons).toHaveLength(1);
    });

    it("tracks multiple lessons across modules", () => {
      const store = useProgressStore.getState();
      store.markLessonComplete("1", "1-1");
      store.markLessonComplete("1", "1-2", 100);
      store.markLessonComplete("2", "2-1", 75);

      const completed = useProgressStore.getState().completedLessons;
      expect(completed).toHaveLength(3);
      expect(completed.map((l) => l.lessonId)).toEqual(["1-1", "1-2", "2-1"]);
    });
  });

  describe("isLessonComplete", () => {
    it("returns false for incomplete lesson", () => {
      expect(useProgressStore.getState().isLessonComplete("1", "1-1")).toBe(false);
    });

    it("returns true after marking complete", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      expect(useProgressStore.getState().isLessonComplete("1", "1-1")).toBe(true);
    });

    it("differentiates lessons with same order in different modules", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      // Module 2 lesson 1 should still be incomplete
      expect(useProgressStore.getState().isLessonComplete("2", "2-1")).toBe(false);
    });
  });

  describe("getModuleProgress", () => {
    it("returns 0 for module with no completions", () => {
      expect(useProgressStore.getState().getModuleProgress("1", 8)).toBe(0);
    });

    it("calculates correct percentage", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      useProgressStore.getState().markLessonComplete("1", "1-2");
      // 2 out of 8 = 25%
      expect(useProgressStore.getState().getModuleProgress("1", 8)).toBe(25);
    });

    it("returns 100 when all lessons complete", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      useProgressStore.getState().markLessonComplete("1", "1-2");
      expect(useProgressStore.getState().getModuleProgress("1", 2)).toBe(100);
    });

    it("rounds to nearest integer", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      // 1 out of 3 = 33.333...% → 33
      expect(useProgressStore.getState().getModuleProgress("1", 3)).toBe(33);
    });

    it("only counts lessons from the specified module", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      useProgressStore.getState().markLessonComplete("2", "2-1");
      expect(useProgressStore.getState().getModuleProgress("1", 8)).toBe(13); // 1/8
      expect(useProgressStore.getState().getModuleProgress("2", 6)).toBe(17); // 1/6
    });
  });

  describe("setCurrentLesson", () => {
    it("updates current module and lesson", () => {
      useProgressStore.getState().setCurrentLesson("3", "3-1");
      const state = useProgressStore.getState();
      expect(state.currentModuleId).toBe("3");
      expect(state.currentLessonId).toBe("3-1");
    });
  });

  describe("reset", () => {
    it("clears all progress", () => {
      useProgressStore.getState().markLessonComplete("1", "1-1");
      useProgressStore.getState().setCurrentLesson("3", "3-1");
      useProgressStore.getState().reset();

      const state = useProgressStore.getState();
      expect(state.completedLessons).toEqual([]);
      expect(state.currentModuleId).toBe("1");
      expect(state.currentLessonId).toBe("1-1");
    });
  });
});
