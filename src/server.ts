import express from "express";
import colors from "colors";
import morgan from "morgan";
import { db } from "./config/db";
import budgetRouter from "./routes/budgetRouter";
import authRouter from "./routes/authRouter";

export async function connectDB() {
  try {
    await db.authenticate();
    await db.sync(); // o sync({ force: true }) si querés reiniciar las tablas
    console.log("🟢 Conexión a la base de datos establecida con éxito."); //TODO: habilitar para ver cuando se abre la BBDD
  } catch (error) {
    console.log(colors.red.bold("Fallo la conexion a la base de datos.")); //TODO: habilitar para ver cuando se abre la BBDD
  }
}

connectDB();
const app = express();

app.use(morgan("dev"));

app.use(express.json());

app.use("/api/budgets", budgetRouter);
app.use("/api/auth", authRouter);

export default app;
