import { setDefaultTimeout, setWorldConstructor, World } from "@cucumber/cucumber";

setDefaultTimeout(15_000);

export const BASE_URL = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

class RotaCertaWorld extends World {
  async chamar(metodo, caminho, corpo) {
    const resposta = await fetch(`${BASE_URL}${caminho}`, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
    const tipo = resposta.headers.get("content-type") ?? "";
    const dados = tipo.includes("json") ? await resposta.json() : await resposta.text();
    this.ultima = { status: resposta.status, dados, tipo };
    return this.ultima;
  }

  sufixo() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }
}

setWorldConstructor(RotaCertaWorld);
