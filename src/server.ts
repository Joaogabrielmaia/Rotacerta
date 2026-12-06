import { criarApp } from "./app.js";
import { carregarConfig } from "./config.js";
import { criarContainer } from "./container.js";
import { carregarDadosExemplo } from "./seed.js";

const config = carregarConfig();
const container = criarContainer();
if (config.carregarDadosExemplo) carregarDadosExemplo(container);

const server = criarApp(container, config).listen(config.porta, () => {
  console.log(`RotaCerta ${config.versao} ouvindo na porta ${config.porta}`);
});

for (const sinal of ["SIGINT", "SIGTERM"] as const) {
  process.on(sinal, () => server.close(() => process.exit(0)));
}
