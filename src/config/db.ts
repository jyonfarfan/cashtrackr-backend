import { Sequelize } from "sequelize-typescript";
import dotenv from "dotenv";
dotenv.config();

export const db = new Sequelize({
  dialect: "postgres",
  host: "127.0.0.1",
  username: "postgres",
  password: "Ramaq10414",
  database: "cashtrackr",
  models: [__dirname + "/../models"], // importa todos los modelos automáticamente
  define: { timestamps: true },
  logging: false, // podés cambiar a true si querés ver las queries en la consola
});

// si no importa los modelos lo vamos a cambiar por esto para que llame todos los modelos de la carpeta models.
// [__dirname + '/../models/**/*']
