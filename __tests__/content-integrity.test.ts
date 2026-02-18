import { modules } from "../src/content";
import type { Module, Lesson, QuizQuestion } from "../src/content/types";

/**
 * Content integrity tests — catch data bugs that silently break the UI.
 * These validate every module/lesson/quiz against the type contract
 * the UI components assume at runtime.
 */
describe("Content Integrity", () => {
  it("has exactly 7 modules", () => {
    expect(modules).toHaveLength(7);
  });

  it("all modules have unique ids", () => {
    const ids = modules.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("module ids are sequential strings from 1 to 7", () => {
    expect(modules.map((m) => m.id)).toEqual(["1", "2", "3", "4", "5", "6", "7"]);
  });

  describe.each(modules.map((m) => [m.id, m.title, m]))(
    "Module %s: %s",
    (_id, _title, mod) => {
      const m = mod as Module;

      it("has required fields", () => {
        expect(m.id).toBeTruthy();
        expect(m.title).toBeTruthy();
        expect(m.description).toBeTruthy();
        expect(Array.isArray(m.lessons)).toBe(true);
      });

      it("totalLessons matches actual lesson count", () => {
        expect(m.totalLessons).toBe(m.lessons.length);
      });

      it("lesson ids are unique within module", () => {
        const lessonIds = m.lessons.map((l) => l.id);
        expect(new Set(lessonIds).size).toBe(lessonIds.length);
      });

      it("lessons reference correct moduleId", () => {
        m.lessons.forEach((lesson) => {
          expect(lesson.moduleId).toBe(m.id);
        });
      });

      it("lessons have sequential order starting at 1", () => {
        const orders = m.lessons.map((l) => l.order);
        const expected = m.lessons.map((_, i) => i + 1);
        expect(orders).toEqual(expected);
      });

      it("lesson ids follow moduleId-order pattern", () => {
        m.lessons.forEach((lesson) => {
          expect(lesson.id).toBe(`${m.id}-${lesson.order}`);
        });
      });

      it("every lesson has content and key takeaways", () => {
        m.lessons.forEach((lesson) => {
          expect(lesson.content.length).toBeGreaterThan(0);
          expect(lesson.keyTakeaways.length).toBeGreaterThan(0);
        });
      });
    }
  );

  describe("Quiz validation", () => {
    const lessonsWithQuizzes = modules
      .flatMap((m) => m.lessons)
      .filter((l) => l.quiz && l.quiz.length > 0);

    it("at least some lessons have quizzes", () => {
      expect(lessonsWithQuizzes.length).toBeGreaterThan(0);
    });

    it.each(lessonsWithQuizzes.map((l) => [l.id, l]))(
      "lesson %s quiz has valid structure",
      (_id, lesson) => {
        const l = lesson as Lesson;
        l.quiz!.forEach((q: QuizQuestion, qIdx: number) => {
          // Must have question text
          expect(q.question).toBeTruthy();

          // Must have at least 2 options
          expect(q.options.length).toBeGreaterThanOrEqual(2);

          // correctIndex must be in bounds
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThan(q.options.length);

          // Must have explanation
          expect(q.explanation).toBeTruthy();

          // No empty options
          q.options.forEach((opt, optIdx) => {
            expect(opt.trim().length).toBeGreaterThan(0);
          });
        });
      }
    );

    it("no quiz has duplicate correct answers pointing to same index pattern", () => {
      lessonsWithQuizzes.forEach((lesson) => {
        // Ensure not all answers are the same index (lazy authoring)
        if (lesson.quiz!.length >= 3) {
          const indices = lesson.quiz!.map((q) => q.correctIndex);
          const unique = new Set(indices).size;
          // At least 2 different correct indices in a quiz with 3+ questions
          expect(unique).toBeGreaterThanOrEqual(2);
        }
      });
    });
  });
});
