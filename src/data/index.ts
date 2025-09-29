import { db } from "../config/db";
import { exit } from "node:process";

const clearData = async () => {
  try {
    await db.sync({ force: true }); //me fuerza a eliminar todo y dejar en blanco mi bbdd cuando se llama esta funcion.
    console.log("Datos eliminados correctamente");
    exit(0);
  } catch (error) {
    // console.log(error)
    exit(1);
  }
};

if (process.argv[2] === "--ClearBBDD") {
  clearData();
}
