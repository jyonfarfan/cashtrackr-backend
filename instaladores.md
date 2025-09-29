npm init

package name: (backend) cashtrackr_backend
description: Proyecto CashTrackr React TypeScript y Node.js
author: Jonathan Yon
type: (commonjs)

npm i express colors morgan

npm i -D @types/express nodemon ts-node typescript

npm i --save-dev @types/morgan

npm i dotenv sequelize-typescript pg pg-hstore

npm i express-validator

_LAS VALIDACIONES SIEMPRE VAN EN EL ROUTER PARA TENER LOS CONTROLADORES MAS LIMPIOS_

_PARA PASAR INFORMACION ENTRE MIDDLEWARES_

router.get(
"/:id",
validateBudgetId,
validateBudgetExist,
budgetController.getBudgetById
);

_siempre son por orden de lectura de arriba hacia abajo_
y para hacer esto hay que declarar globalmente para pasarle el valor dentro del Request de 1 validacion a otra.

para esto:
en BudgetController.ts en la funcion que necesitamos pasar el value, agregamos:

res.json(req.budget); para que le llegue ese valor en el Require.

y en budget.ts

declare global {
namespace Express {
interface Request {
budget?: Budget;
}
}
}

con esto cuando pase el budget.ts en la funcion si es que existe, se la va a pasar al controlador a traves del Request.

npm i bcrypt

npm i --save-dev @types/bcrypt

HAY UN DECORADOR O FUNCION QUE SE PUEDE UTILIZAR PARA GENERAR 6 DIGITOS MEDIANTE MATEMATICAS.

Math.floor(100000 + Math.random() \* 900000).toString()

DESPUES DE GENERAR ESTE TOKEN INSTALAREMOS 2 EXTENSIONES PARA PODER MANDAR ESTE TOKEN A UN CORREO Y MEDIANTE EL CORREO QUE CONFIRME EL TOLKEN PARA QUE SE GUARDE ESE TOKEN EN CONFIRMADO.

MAILTRAP

despues de entrar a tu inbox viendo el perfil SMTP en Node.js vemos que ocupa una libreria para poder comunicar de forma mas rapida los correos y esta es

npm install nodemailer
la cual instalaremos
y los types tambien

npm i -D @types/nodemailer

npm i express-rate-limit

npm i jsonwebtoken

npm i -D @types/jsonwebtoken

**PARA HACER EL TESTING DE DIFERENTES FORMAS OCUPAREMOS UNA LIBRERIA QUE SE LAMA JEST ESO HARA QUE PODAMOS TESTEAR FUNCIONES YA SEA INGRESANDO VALORES O HACIENDOLO DE FORMA MAS COMPLETA DESDE EL FRONTEND**
_FUE DESARROLLADO PARA JAVASCRIPT Y FUE DESARROLLADO POR FACEBOOK, AMAZON, GOOGLE_

npm i -D jest @types/jest ts-jest

_ESTO ES PARA PODER OCUPARLO TAMBIEN CON TYPESCRIPT_

LUEGO DE INSTALARLO TENEMOS QUE INSTALAR OTRO CONFIG CON ESTE COMANDO.

npx ts-jest config:init

creara un archivo de config de jest el cual agregara el entorno de node.

_jest puede leer 3 formas de archivos_

archivos:
.test.js o .test.ts
.spec.js o .spec.ts
archivos dentro de la carpeta **test**

despues de eso vamos al package.json y agregamos en los scripts
"test": "jest"

para correr el testeo podemos abrirlo:

npm run test o simplemente npm test

**terminos que existe en jest**

describe() y it() = este puede ser llamado como test()
TODAS LAS PRUEBAS TIENEN QUE IR DENTRO DE UNA FUNCION LLAMADA TEST(),
en el app.test.ts puedes tener multiples describe()
ademas en cada describe puedes tener multiples it() que seran multiples funciones.

para tambien en esto hay una funcion que hay que agregar que es expect()

ES LA FUNCION MAS COMUN QUE EVALUARA QUE LOS VALORES RECIBIDOS CUENTEN O NO CON CIERTAS CONDICIONES.
EJ: EN UNA API PODEMOS REVISAR QUE EL CODIGO HTTP ES EL ESPERADO O QUE LA RESPUESTA DE LA API ES CORRECTA.

para darle el test correcto primero se escribe el expect() que es lo que se espera, y el matcher, que es a que se va a evaluar.

SE CREA UNA CARPETA TEST PARA PONER LOS TEST AHI DENTRO, CON OTRAS 2 CARPETAS:

UNIT donde agregaremos BudgetController.test.ts
mocks donde agregaremos budget.ts donde crearemos una copia de datos para no tocar la base de datos ya que "NUNCA SE DEBE TOCAR CON LOS TEST"

PARA ESTO OCUPAREMOS OTRA LIBRERIA LLAMADA **MOCKS**
PERMITE PROBAR EL CODIGO ELIMINANDO LA IMPLEMENTACION REAL DE LA FUNCION, _CAPTURAN LAS LLAMADAS A LAS FUNCIONES_, **LOS PARAMETROS QUE SE LE PASAN**, Y _CREANDO VALORES AL MOMENTO DE REALIZAR LA PRUEBA_

sirve para hacer mocks y simular los llamados a una API.

npm i -D node-mocks-http

para hacer CODE COVERAGE jest ya lo tiene incluido solo hay que agregar en el package.json despues del test 

"test:coverage": "jest --coverage"
y se corre con 

npm run test:coverage

ahora instalaremos otra dependencia que permitira hacer las pruebas de integracion y navegar en nuestro router, controladores y mas.

npm i -D supertest

npm i -D @types/supertest

una vez que se hayan ejecutado las pruebas, "las que modifiquen la BBDD" hay una funcion que vamos a crear para poder limpiar la bbdd antes del test que la agregaremos en el pachage.json despues del test:coverage la agregamos como pretest esta llamara la funcion de clearData que creamos en index.ts de la carpeta "DATA" en SRC la cual formateara la bbdd antes del test.