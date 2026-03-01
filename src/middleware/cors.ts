import { Request, Response, NextFunction } from "express";

interface CorsConfig {
  origins?: string[];
  methods?: string[];
  headers?: string[];
}

export function corsMiddleware(config: CorsConfig = {}) {
  const {
    origins = ["*"],
    methods = ["GET", "POST", "OPTIONS"],
    headers = ["Content-Type", "Authorization"],
  } = config;

  return (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin ?? "*";
    const allowed = origins.includes("*") || origins.includes(origin);

    if (allowed) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", methods.join(", "));
      res.setHeader("Access-Control-Allow-Headers", headers.join(", "));
    }

    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }

    next();
  };
}
