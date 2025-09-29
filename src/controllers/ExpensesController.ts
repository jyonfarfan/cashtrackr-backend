import type { Request, Response } from "express";
import Expense from "../models/Expense";

export class ExpensesController {
  static create = async (req: Request, res: Response) => {
    try {
      const expense = await Expense.create(req.body); //LE PONE CREATE AL EXPENSE PARA PODER LLAMAR EL METODO DESDE JEST PARA LAS PRUEBAS
      expense.budgetId = req.budget.id;
      await expense.save();
      res.status(201).json("Gasto agregado correctamente!");
    } catch (error) {
      // console.log(error)
      res.status(500).json({ error: "Hubo un error" });
    }
  };

  static getById = async (req: Request, res: Response) => {
    res.json(req.expense);
  };

  static updateById = async (req: Request, res: Response) => {
    await req.expense.update(req.body);
    res.json("Gasto actualizado Correctamente.");
  };

  static deleteById = async (req: Request, res: Response) => {
    await req.expense.destroy(req.body);
    res.json("Gasto Eliminado");
  };
}
