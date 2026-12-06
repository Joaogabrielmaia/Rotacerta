export interface Config {
  porta: number;
  versao: string;
  commit: string;
  ambiente: string;
  carregarDadosExemplo: boolean;
}

export function carregarConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const porta = Number(env.PORT ?? 3000);
  if (!Number.isInteger(porta) || porta <= 0) {
    throw new Error(`PORT inválida: ${env.PORT}`);
  }
  return {
    porta,
    versao: env.APP_VERSION ?? "dev",
    commit: env.GIT_COMMIT ?? "local",
    ambiente: env.NODE_ENV ?? "development",
    carregarDadosExemplo: env.SEED_DATA !== "false",
  };
}
