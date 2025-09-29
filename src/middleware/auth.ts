import type { Request, Response, NextFunction } from "express";
import User from "../models/User";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const bearer = req.headers.authorization;

  if (!bearer) {
    const error = new Error("NO AUTORIZADO, falta el bearer token");
    res.status(401).json({ error: error.message });
    console.log("no existe el bearer en la consola");
    return;
  }

  const [, token] = bearer.split(" ");

  if (!token) {
    const error = new Error("NO AUTORIZADO, no estas pasando el token");
    res.status(401).json({ error: error.message });
    console.log("NO EXISTE EL TOKEN EN LA CONSOLA");
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    //el && significa que si tiene un decoded.id
    if (typeof decoded === "object" && decoded.id) {
      req.user = await User.findByPk(decoded.id, {
        attributes: ["id", "name", "email"],
      });

      next();
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};
