import { Router } from "express";
import type { Config } from "../config.js";

export function rotaHealth(config: Config): Router {
  const router = Router();
  const iniciadoEm = Date.now();

  router.get("/", (_req, res) => {
    res.json({
      status: "UP",
      versao: config.versao,
      commit: config.commit,
      ambiente: config.ambiente,
      uptimeSegundos: Math.floor((Date.now() - iniciadoEm) / 1000),
    });
  });

  return router;
}
