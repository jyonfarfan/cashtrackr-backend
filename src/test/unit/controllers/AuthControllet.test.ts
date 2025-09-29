import { createRequest, createResponse } from "node-mocks-http";
import { AuthController } from "../../../controllers/AuthController";
import User from "../../../models/User";
import { checkPassword, hashPassword } from "../../../utils/auth";
import { generateToken } from "../../../utils/token";
import { AuthEmail } from "../../../emails/AuthEmail";
import { generateJWT } from "../../../utils/jwt";

jest.mock("../../../models/User");
jest.mock("../../../utils/auth");
jest.mock("../../../utils/token");
jest.mock("../../../utils/jwt");

describe("AuthController.createAccount", () => {
  //PARA NO REESCRIBIR LOS MOCKS PARA CADA PRUEBA PODEMOS HACER UN BEFOREEACH PARA REINICIARLO.
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("should return a 409 status and an error message if the email is already registered", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(true); //ESTO DECLARA COMO TRUE DE FORMA GLOBAL EN TODAS LAS PRUEBAS SIGUIENTES
    const req = createRequest({
      method: "POST",
      url: "/api/auth/create-account",
      body: {
        email: "test@test.com",
        password: "testpassword",
      },
    });
    const res = createResponse();
    await AuthController.createAccount(req, res);

    const data = res._getJSONData();
    expect(res.statusCode).toBe(409);
    expect(data).toHaveProperty(
      "error",
      "Un Usuario con ese email ya esta registrado."
    );
    expect(User.findOne).toHaveBeenCalled();
    expect(User.findOne).toHaveBeenCalledTimes(1);
  });

  it("should register a new user and return a success message", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(null); //PARA QUE NO DE TRUE POR LA PRUEBA ANTERIOR LO DEJAMOS NULL Y LO REESCRIBIMOS
    //PUEDO PONERLO O NO EL NULL YA QUE CON EL BEFOREEACH YA NO LO NECESITO
    const req = createRequest({
      method: "POST",
      url: "/api/auth/create-account",
      body: {
        email: "test@test.com",
        password: "testpassword",
        name: "testname",
      },
    });
    const res = createResponse();
    const mockUser = { ...req.body, save: jest.fn() };

    (User.create as jest.Mock).mockResolvedValue(mockUser); //MOCKRESOLVEDVALUE ES PARA FUNCIONES ASYNCRONAS
    (hashPassword as jest.Mock).mockResolvedValue("hashedpassword");
    (generateToken as jest.Mock).mockReturnValue("123456"); //mockReturnValue es para funciones Sincronas.
    jest
      .spyOn(AuthEmail, "sendConfirmationEmail")
      .mockImplementation(() => Promise.resolve()); //es muy similar a resolvedvalue pero se  puede definir el comportamiento.

    await AuthController.createAccount(req, res);

    expect(User.create).toHaveBeenCalledWith(req.body);
    expect(User.create).toHaveBeenCalledTimes(1);
    expect(mockUser.save).toHaveBeenCalled();
    expect(mockUser.password).toBe("hashedpassword");
    expect(mockUser.token).toBe("123456");
    expect(AuthEmail.sendConfirmationEmail).toHaveBeenCalledWith({
      name: req.body.name,
      email: req.body.email,
      token: "123456",
    });
    expect(AuthEmail.sendConfirmationEmail).toHaveBeenCalled();
    expect(res.statusCode).toBe(201);
  });
});

describe("AuthController.login", () => {
  it("should return 404 if user is not found", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(null); //ESTO DECLARA COMO TRUE DE FORMA GLOBAL EN TODAS LAS PRUEBAS SIGUIENTES
    const req = createRequest({
      method: "POST",
      url: "/api/auth/login",
      body: {
        email: "test@test.com",
        password: "testpassword",
      },
    });
    const res = createResponse();
    await AuthController.login(req, res);

    const data = res._getJSONData();
    expect(res.statusCode).toBe(404);
    expect(data).toEqual({ error: "Usuario no encontrado" }); // es lo mismo que poner tohaveproperty pero sin las llaves y se pasa como string
    expect(data).toHaveProperty("error", "Usuario no encontrado");
  });

  it("should return 403 if the account has not been confirmed", async () => {
    (User.findOne as jest.Mock).mockResolvedValue({
      id: 1,
      email: "test@test.com",
      password: "password",
      confirmed: false,
    });
    const req = createRequest({
      method: "POST",
      url: "/api/auth/login",
      body: {
        email: "test@test.com",
        password: "testpassword",
      },
    });
    const res = createResponse();
    await AuthController.login(req, res);

    const data = res._getJSONData();
    expect(res.statusCode).toBe(403);
    expect(data).toHaveProperty("error", "La cuenta no ha sido confirmada");
  });

  it("should return 401 if the password is incorrect", async () => {
    const userMock = {
      id: 1,
      email: "test@test.com",
      password: "password",
      confirmed: true,
    };
    (User.findOne as jest.Mock).mockResolvedValue(userMock);
    const req = createRequest({
      method: "POST",
      url: "/api/auth/login",
      body: {
        email: "test@test.com",
        password: "testpassword",
      },
    });
    const res = createResponse();
    (checkPassword as jest.Mock).mockResolvedValue(false);
    await AuthController.login(req, res);

    const data = res._getJSONData();
    expect(res.statusCode).toBe(401);
    expect(data).toHaveProperty("error", "El Password es Incorrecto!");
    expect(checkPassword).toHaveBeenCalledWith(
      req.body.password,
      userMock.password
    );
    expect(checkPassword).toHaveBeenCalledTimes(1);
  });

  it("should return a JWT if authentication is successful", async () => {
    const userMock = {
      id: 1,
      email: "test@test.com",
      password: "hashed_password",
      confirmed: true,
    };

    const req = createRequest({
      method: "POST",
      url: "/api/auth/login",
      body: {
        email: "test@test.com",
        password: "password",
      },
    });
    const res = createResponse();
    const fakejwt = "fake_jwt";

    (User.findOne as jest.Mock).mockResolvedValue(userMock);
    (checkPassword as jest.Mock).mockResolvedValue(true);
    (generateJWT as jest.Mock).mockReturnValue(fakejwt);

    await AuthController.login(req, res);

    const data = res._getJSONData();
    expect(res.statusCode).toBe(200);
    expect(data).toEqual(fakejwt);
    expect(generateJWT).toHaveBeenCalledTimes(1)
    expect(generateJWT).toHaveBeenCalledWith(userMock.id)
  });
});
