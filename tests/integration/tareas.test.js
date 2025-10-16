// tests/integration/tareas.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../../src/app');
const Tarea = require('../../src/models/tarea.model');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Tarea.deleteMany();
});

// EJERCICIO 1: Implementar la prueba para crear una tarea
test('PUT /api/tareas/:id - actualizar tarea', async () => {
  // 1) Crear una tarea
  const tarea = await Tarea.create({ title: 'Tarea original', completed: false });

  // 2) Hacer PUT con datos actualizados
  const res = await request(app)
    .put(`/api/tareas/${tarea._id}`)
    .send({ title: 'Tarea actualizada', completed: true });

  // 3) Verificar respuesta y BD
  expect(res.statusCode).toBe(200);
  expect(res.body.title).toBe('Tarea actualizada');
  expect(res.body.completed).toBe(true);

  const enBD = await Tarea.findById(tarea._id);
  expect(enBD.title).toBe('Tarea actualizada');
  expect(enBD.completed).toBe(true);
});


// EJERCICIO 2: Implementar la prueba para obtener todas las tareas
test('DELETE /api/tareas/:id - eliminar tarea', async () => {
  // 1) Crear una tarea
  const tarea = await Tarea.create({ title: 'Para eliminar' });

  // 2) Hacer DELETE
  const resDel = await request(app).delete(`/api/tareas/${tarea._id}`);

  // 3) Verificar que se eliminó (404 en GET)
  expect(resDel.statusCode).toBe(200);
  expect(resDel.body.message).toMatch(/eliminada/i);

  const resGet = await request(app).get(`/api/tareas/${tarea._id}`);
  expect(resGet.statusCode).toBe(404);
});


// EJERCICIO 3: Implementar la prueba para obtener una tarea específica
test('POST /api/tareas con title vacío debe fallar', async () => {
  const res = await request(app)
    .post('/api/tareas')
    .send({ title: '' });

  expect(res.statusCode).toBe(400);
  expect(res.body.error).toMatch(/title/i);
});


// EJERCICIO 4: Implementar la prueba para un ID inexistente
test('GET /api/tareas debe devolver tareas ordenadas por fecha', async () => {
  // La API ordena DESC por createdAt
  await Tarea.create({ title: 'Primera' });
  await new Promise(r => setTimeout(r, 40));
  await Tarea.create({ title: 'Segunda' });
  await new Promise(r => setTimeout(r, 40));
  await Tarea.create({ title: 'Tercera' });

  const res = await request(app).get('/api/tareas');

  expect(res.statusCode).toBe(200);
  const titles = res.body.map(t => t.title);
  expect(titles).toEqual(['Tercera', 'Segunda', 'Primera']);
});


// EJERCICIO 5: Implementar la prueba para un campo requerido
test('GET /api/tareas/:id con ID inválido debe devolver 500', async () => {
  const res = await request(app).get('/api/tareas/123'); // no es ObjectId válido
  expect(res.statusCode).toBe(500); // tu router captura y responde 500
  expect(res.body.error).toBeDefined();
});


// EJERCICIO 6: Implementar la prueba para una lista vacía
test('GET /api/tareas devuelve un array vacío cuando no hay tareas', async () => {
  // 1️ Asegurarte de que no haya tareas (afterEach ya limpia la BD)
  const tareasEnBD = await Tarea.find();
  expect(tareasEnBD.length).toBe(0);

  // 2️ Hacer una petición GET
  const res = await request(app).get('/api/tareas');

  // 3️ Verificar status y cuerpo
  expect(res.statusCode).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
  expect(res.body).toHaveLength(0);
});
