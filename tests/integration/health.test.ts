import { describe, expect, it } from "vitest";
import { novaApi } from "./helpers.js";

describe("infraestrutura HTTP", () => {
  it("GET /health expõe versão e commit do build", async () => {
    const res = await novaApi().get("/health").expect(200);
    expect(res.body).toMatchObject({ status: "UP", versao: "9.9.9-test", commit: "abc123" });
  });

  it("serve o painel web na raiz", async () => {
    const res = await novaApi().get("/").expect(200);
    expect(res.headers["content-type"]).toContain("text/html");
    expect(res.text).toContain("RotaCerta");
  });

  it("responde 404 em JSON para rota inexistente", async () => {
    const res = await novaApi().get("/api/nada").expect(404);
    expect(res.body.erro).toBe("NAO_ENCONTRADO");
  });

  it("recusa JSON malformado com 400", async () => {
    const res = await novaApi()
      .post("/api/clientes")
      .set("Content-Type", "application/json")
      .send("{nome:")
      .expect(400);
    expect(res.body.erro).toBe("JSON_INVALIDO");
  });

  it("não expõe o header x-powered-by", async () => {
    const res = await novaApi().get("/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
