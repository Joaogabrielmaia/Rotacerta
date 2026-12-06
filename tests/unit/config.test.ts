import { describe, expect, it } from "vitest";
import { carregarConfig } from "../../src/config.js";

describe("carregarConfig", () => {
  it("usa valores padrão", () => {
    expect(carregarConfig({})).toEqual({
      porta: 3000,
      versao: "dev",
      commit: "local",
      ambiente: "development",
      carregarDadosExemplo: true,
    });
  });

  it("lê variáveis de ambiente", () => {
    const c = carregarConfig({ PORT: "8080", APP_VERSION: "1.2.3", SEED_DATA: "false", NODE_ENV: "production" });
    expect(c).toMatchObject({ porta: 8080, versao: "1.2.3", carregarDadosExemplo: false, ambiente: "production" });
  });

  it("rejeita porta inválida", () => {
    expect(() => carregarConfig({ PORT: "abc" })).toThrow(/PORT inválida/);
  });
});
