import { Request, Response, NextFunction } from "express";

interface AuthConfig {
  apiKeys?: string[];
  headerName?: string;
}

export function authMiddleware(config: AuthConfig = {}) {
  const { apiKeys = [], headerName = "authorization" } = config;

  return (req: Request, res: Response, next: NextFunction) => {
    if (apiKeys.length === 0) return next();

    const authHeader = req.headers[headerName];
    if (!authHeader || typeof authHeader !== "string") {
      return res.status(401).json({ error: { message: "Missing API key", type: "auth_error" } });
    }

    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    if (!apiKeys.includes(token)) {
      return res.status(403).json({ error: { message: "Invalid API key", type: "auth_error" } });
    }

    next();
  };
}
