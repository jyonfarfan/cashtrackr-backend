import { Router } from "express";
import { budgetController } from "../controllers/BudgetController";
import { handleInputErrors } from "../middleware/validation";
import {
  hasAccess,
  validateBudgetExist,
  validateBudgetId,
  validateBudgetInput,
} from "../middleware/budget";
import { ExpensesController } from "../controllers/ExpensesController";
import {
  validateExpenseExist,
  validateExpenseId,
  validateExpenseInput,
} from "../middleware/expense";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate); //GENERA req.user

router.param("budgetId", validateBudgetId);
router.param("budgetId", validateBudgetExist); // GENERA req.budget
router.param("budgetId", hasAccess);  // SE REQUIEREN AMBAS EN ESTA FUNCION, POR ESO VA EN ESTE ORDEN.


router.param("expenseId", validateExpenseId);
router.param("expenseId", validateExpenseExist);

router.get("/", budgetController.getAll);
router.get("/:budgetId", budgetController.getBudgetById);
router.post(
  "/",
  validateBudgetInput,
  handleInputErrors,
  budgetController.create
);
router.put(
  "/:budgetId",
  validateBudgetInput,
  handleInputErrors,
  budgetController.updateById
);
router.delete(
  "/:budgetId",
  handleInputErrors,
  budgetController.deleteBudgetById
);

// ROUTES FOR EXPENSES
router.post(
  "/:budgetId/expenses",
  validateExpenseInput,
  handleInputErrors,
  ExpensesController.create
);
router.get("/:budgetId/expenses/:expenseId", ExpensesController.getById);
router.put(
  "/:budgetId/expenses/:expenseId",
  validateExpenseInput,
  handleInputErrors,
  ExpensesController.updateById
);
router.delete("/:budgetId/expenses/:expenseId", ExpensesController.deleteById);

export default router;
