import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    reporters: process.env.CI ? ["default", "junit"] : ["default"],
    outputFile: { junit: `reports/junit-${process.env.VITEST_PROJECT ?? "testes"}.xml` },
    coverage: {
      provider: "v8",
      include: ["src/domain/**", "src/services/**", "src/repositories/**", "src/validation/**"],
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "reports/coverage",
      thresholds: { lines: 90, functions: 90, branches: 85, statements: 90 },
    },
    projects: [
      { extends: true, test: { name: "unit", include: ["tests/unit/**/*.test.ts"] } },
      { extends: true, test: { name: "integration", include: ["tests/integration/**/*.test.ts"] } },
    ],
  },
});
