export default {
  paths: ["acceptance/features/**/*.feature"],
  import: ["acceptance/steps/**/*.mjs"],
  language: "pt",
  format: ["progress", "junit:reports/junit-acceptance.xml", "html:reports/aceitacao.html"],
};
