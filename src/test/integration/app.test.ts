import request from "supertest";
import server from "../../server";
import { AuthController } from "../../controllers/AuthController";
import User from "../../models/User";
import * as authUtils from "../../utils/auth"; //de esta forma tenemos nuestro objeto y la funcion como un metodo
//es para que el autocompletado cuando se llame el objeto pueda poner entre 'ELMETODO'
import * as jwtUtils from "../../utils/jwt";
//importamos el objeto jwtUtils para poder usar el metodo generateJWT

describe("Authentication - Create Account", () => {
  it("should display validation errors when form is empty", async () => {
    const response = await request(server)
      .post("/api/auth/create-account")
      .send({});
    const createAccountMock = jest.spyOn(AuthController, "createAccount");

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("errors");
    expect(response.body.errors).toHaveLength(3);

    expect(response.status).not.toBe(201);
    expect(response.body.errors).not.toHaveLength(2);
    expect(createAccountMock).not.toHaveBeenCalled();
  });

  it("should return 400 status code when the email is invalid", async () => {
    const response = await request(server)
      .post("/api/auth/create-account")
      .send({
        name: "Jona",
        password: "12345678",
        email: "not_valid_email",
      });
    const createAccountMock = jest.spyOn(AuthController, "createAccount");

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("errors");
    expect(response.body.errors).toHaveLength(1);
    expect(response.body.errors[0].msg).toBe("E-MAIL no valido!");
    expect(response.status).not.toBe(201);
    expect(response.body.errors).not.toHaveLength(2);
    expect(createAccountMock).not.toHaveBeenCalled();
  });

  it("should return 400 status code when the password is less than 8 characters", async () => {
    const response = await request(server)
      .post("/api/auth/create-account")
      .send({
        name: "Jona",
        password: "short",
        email: "test@test.com",
      });
    const createAccountMock = jest.spyOn(AuthController, "createAccount");

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("errors");
    expect(response.body.errors).toHaveLength(1);
    expect(response.body.errors[0].msg).toBe(
      "El Password es muy corto, minimo 8 caracteres."
    );
    expect(response.status).not.toBe(201);
    expect(response.body.errors).not.toHaveLength(2);
    expect(createAccountMock).not.toHaveBeenCalled();
  });

  it("should register a new user successfully", async () => {
    const userData = {
      name: "Jona",
      password: "12345678",
      email: "test@test.com",
    };
    const response = await request(server)
      .post("/api/auth/create-account")
      .send(userData);

    expect(response.status).toBe(201);
    expect(response.status).not.toBe(400);
    expect(response.body).not.toHaveProperty("errors");
  });

  it("should return 409 status Code conflict when a user is already registered", async () => {
    const userData = {
      name: "Jona",
      password: "12345678",
      email: "test@test.com",
    };
    const response = await request(server)
      .post("/api/auth/create-account")
      .send(userData);

    expect(response.status).toBe(409);
    expect(response.body).toHaveProperty("error");
    expect(response.body.error).toBe(
      "Un Usuario con ese email ya esta registrado."
    );
    expect(response.status).not.toBe(400);
    expect(response.status).not.toBe(201);
    expect(response.body).not.toHaveProperty("errors");
  });
});
describe("Authentication - Account Confirmation with Token", () => {
  it("should display error if token is empty or token is not valid", async () => {
    const response = await request(server)
      .post("/api/auth/confirm-account")
      .send({
        token: "not_valid",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body).toHaveProperty("errors");
    expect(response.body.errors).toHaveLength(1);
    expect(response.body.errors[0].msg).toBe("Token no valido");
  });

  it("should display error if token doesnt exist", async () => {
    const response = await request(server)
      .post("/api/auth/confirm-account")
      .send({
        token: "123456",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body).toHaveProperty("error");
    expect(response.body.error).toBe("Token no Valido");
    expect(response.statusCode).not.toBe(200);
  });

  it("should confirm account with a valid token", async () => {
    const token = globalThis.cashTrackrConfirmationToken;
    const response = await request(server)
      .post("/api/auth/confirm-account")
      .send({ token });

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe("Cuenta confirmada correctamente");
    expect(response.statusCode).not.toBe(401);
  });
});
describe("Authentication - login", () => {
  beforeEach(() => {
    //ESTO VA A LIMPIAR LOS MOCKS ANTES DE CADA TEST
    jest.clearAllMocks();
  });

  it("should display validation errors when the form is empty", async () => {
    const response = await request(server).post("/api/auth/login").send({});

    const loginMock = jest.spyOn(AuthController, "login");

    expect(response.statusCode).toBe(400);
    expect(response.body).toHaveProperty("errors");
    expect(response.body.errors).toHaveLength(2);

    expect(response.body.errors).not.toHaveLength(1);
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("should return status Code 400 bad request when the email is invalid", async () => {
    const response = await request(server).post("/api/auth/login").send({
      password: "password",
      email: "not_valid",
    });

    const loginMock = jest.spyOn(AuthController, "login");

    expect(response.statusCode).toBe(400);
    expect(response.body).toHaveProperty("errors");
    expect(response.body.errors).toHaveLength(1);
    expect(response.body.errors[0].msg).toBe("email No valido!");

    expect(response.body.errors).not.toHaveLength(2);
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("should return a 400 error if the user is not found", async () => {
    const response = await request(server)
      .post("/api/auth/login")
      .send({ password: "password", email: "j.yon.farfan1@gmail.com" });

    expect(response.statusCode).toBe(404);
    expect(response.body).toHaveProperty("error");
    expect(response.body.error).toBe("Usuario no encontrado");

    expect(response.statusCode).not.toBe(200);
  });

  // ESTA VALIDACION DE LA CUENTA SE HACE CON UN MOCK DANDOLE LOS VALORES
  it("should return a 403 error if the user account is not confirmed", async () => {
    (jest.spyOn(User, "findOne") as jest.Mock).mockResolvedValue({
      id: 1,
      confirmed: false,
      password: "hashedPassword",
      email: "user_not_found@gmail.com",
    });

    const response = await request(server)
      .post("/api/auth/login")
      .send({ password: "password", email: "user_not_found@gmail.com" });

    expect(response.statusCode).toBe(403);
    expect(response.body).toHaveProperty("error");
    expect(response.body.error).toBe("La cuenta no ha sido confirmada");

    expect(response.statusCode).not.toBe(200);
    expect(response.statusCode).not.toBe(404);
  });
  // ESTA VALIDACION DE LA CUENTA SE HACE DIRECTAMENTE AL ENDPOINT
  it("should return a 403 error if the user account is not confirmed in ENDPOINT", async () => {
    const userData = {
      name: "Test",
      password: "password",
      email: "user_not_found@gmail.com",
    };
    await request(server).post("/api/auth/create-account").send(userData);

    const response = await request(server)
      .post("/api/auth/login")
      .send({ password: userData.password, email: userData.email });

    expect(response.statusCode).toBe(403);
    expect(response.body).toHaveProperty("error");
    expect(response.body.error).toBe("La cuenta no ha sido confirmada");

    expect(response.statusCode).not.toBe(200);
    expect(response.statusCode).not.toBe(404);
  });

  // ESTA VALIDACION DEl PASSWORD SE HACE CON UN MOCK DANDOLE LOS VALORES
  it("should return a 401 error if the password is incorrect", async () => {
    const findOne = (
      jest.spyOn(User, "findOne") as jest.Mock
    ).mockResolvedValue({
      id: 1,
      confirmed: true,
      password: "hashedPassword",
    });
    const checkPassword = jest
      .spyOn(authUtils, "checkPassword")
      .mockResolvedValue(false);

    const response = await request(server)
      .post("/api/auth/login")
      .send({ password: "wrongPassword", email: "test@test.com" });

    expect(response.statusCode).toBe(401);
    expect(response.body).toHaveProperty("error");
    expect(response.body.error).toBe("El Password es Incorrecto!");

    expect(response.statusCode).not.toBe(200);
    expect(response.statusCode).not.toBe(403);
    expect(response.statusCode).not.toBe(404);

    expect(findOne).toHaveBeenCalledTimes(1);
    expect(checkPassword).toHaveBeenCalledTimes(1);
  });

  it("should return a JWT", async () => {
    const findOne = (
      jest.spyOn(User, "findOne") as jest.Mock
    ).mockResolvedValue({
      id: 1,
      confirmed: true,
      password: "hashedPassword",
    });
    const checkPassword = jest
      .spyOn(authUtils, "checkPassword")
      .mockResolvedValue(true);
    const generateJWT = jest
      .spyOn(jwtUtils, "generateJWT")
      .mockReturnValue("jwt_token");

    const response = await request(server)
      .post("/api/auth/login")
      .send({ password: "correctPassword", email: "test@test.com" });

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual("jwt_token");
    expect(response.statusCode).not.toBe(400);
    expect(response.statusCode).not.toBe(403);

    expect(findOne).toHaveBeenCalled();
    expect(findOne).toHaveBeenCalledTimes(1);

    expect(checkPassword).toHaveBeenCalled();
    expect(checkPassword).toHaveBeenCalledTimes(1);
    expect(checkPassword).toHaveBeenCalledWith(
      "correctPassword",
      "hashedPassword"
    );

    expect(generateJWT).toHaveBeenCalled();
    expect(generateJWT).toHaveBeenCalledTimes(1);
    expect(generateJWT).toHaveBeenCalledWith(1); // Assuming the user ID is 1
  });
});

let jwt: string;
async function authenticateUser() {
  const response = await request(server)
    .post("/api/auth/login")
    .send({ email: "test@test.com", password: "12345678" });
  jwt = response.body; // Guardar el JWT para usarlo en las siguientes peticiones
  expect(response.status).toBe(200);
}

describe("GET /api/budgets", () => {
  beforeAll(async () => {
    jest.restoreAllMocks(); // restaurar las funciones de los jest.spy a su implementacion original
  });

  beforeAll(async () => {
    await authenticateUser(); // Autenticar al usuario antes de las pruebas
  });

  it("should reject unauthenticated access to budgets without a jwt", async () => {
    const response = await request(server).get("/api/budgets");

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("NO AUTORIZADO, falta el bearer token");
  });

  it("should reject unauthenticated access to budgets without a valid jwt", async () => {
    const response = await request(server)
      .get("/api/budgets")
      .auth("invalid_jwt", { type: "bearer" });

    expect(response.status).toBe(500);
    expect(response.body.error).toBe("jwt malformed");
  });

  it("should allow authenticated access to budgets with a valid jwt", async () => {
    const response = await request(server)
      .get("/api/budgets")
      .auth(jwt, { type: "bearer" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(0);
    expect(response.status).not.toBe(401);
    expect(response.body.error).not.toBe(
      "NO AUTORIZADO, falta el bearer token"
    );
  });
});
describe("POST /api/budgets", () => {
  beforeAll(async () => {
    await authenticateUser(); // Autenticar al usuario antes de las pruebas
  });
  it("should reject unauthenticated POST Request to budgets without a jwt", async () => {
    const response = await request(server).post("/api/budgets");

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("NO AUTORIZADO, falta el bearer token");
  });

  it("should create a budget if the user is authenticated with a 200 code success", async () => {
    const response = await request(server)
      .post("/api/budgets")
      .auth(jwt, { type: "bearer" })
      .send({ name: "Enero 2025", amount: 100000 });

    expect(response.status).toBe(201);
    expect(response.body).toEqual("Presupuesto creado Correctamente");
  });
  it("should display validation when the form is submitted with invalid data", async () => {
    const response = await request(server)
      .post("/api/budgets")
      .auth(jwt, { type: "bearer" })
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveLength(4);
  });
});

describe("GET /api/budgets/:id", () => {
  beforeAll(async () => {
    await authenticateUser(); // Autenticar al usuario antes de las pruebas
  });

  it("should reject unauthenticated access to a specific budget without a jwt", async () => {
    const response = await request(server).get("/api/budgets/1");

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("NO AUTORIZADO, falta el bearer token");
  });

  it("should reject unauthenticated access to a specific budget with an invalid jwt", async () => {
    const response = await request(server)
      .get("/api/budgets/1")
      .auth("invalid_jwt", { type: "bearer" });

    expect(response.status).toBe(500);
    expect(response.body.error).toBe("jwt malformed");
  });

  it("should allow authenticated access to a specific budget with a valid jwt", async () => {
    const response = await request(server)
      .get("/api/budgets/1")
      .auth(jwt, { type: "bearer" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("id");
    expect(response.body.id).toBe(1);
  });
});
