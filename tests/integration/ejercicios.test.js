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

describe(' EJERCICIOS PARA ESTUDIANTES', () => {

  //  EJERCICIO 1: PUT /api/tareas/:id - actualizar tarea
  test('PUT /api/tareas/:id - actualizar tarea', async () => {
    // 1️ Crear tarea original
    const tarea = await Tarea.create({ title: 'Tarea original', completed: false });

    // 2️ Actualizar tarea mediante PUT
    const res = await request(app)
      .put(`/api/tareas/${tarea._id}`)
      .send({ title: 'Tarea actualizada', completed: true });

    // 3️ Verificar respuesta HTTP
    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe('Tarea actualizada');
    expect(res.body.completed).toBe(true);

    // 4️ Verificar en la base de datos
    const tareaActualizada = await Tarea.findById(tarea._id);
    expect(tareaActualizada.title).toBe('Tarea actualizada');
    expect(tareaActualizada.completed).toBe(true);
  });

  //  EJERCICIO 2: DELETE /api/tareas/:id - eliminar tarea
  test('DELETE /api/tareas/:id - eliminar tarea', async () => {
    // 1️ Crear tarea
    const tarea = await Tarea.create({ title: 'Tarea para eliminar' });

    // 2️ Hacer DELETE
    const res = await request(app).delete(`/api/tareas/${tarea._id}`);

    // 3️ Verificar respuesta
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toMatch(/eliminada/i);
    // 4️ Verificar que ya no existe
    const encontrada = await Tarea.findById(tarea._id);
    expect(encontrada).toBeNull();

    // 5️ Intentar obtenerla debe devolver 404
    const resGet = await request(app).get(`/api/tareas/${tarea._id}`);
    expect(resGet.statusCode).toBe(404);
  });

  //  EJERCICIO 3: POST /api/tareas con title vacío debe fallar
  test('POST /api/tareas con title vacío debe fallar', async () => {
    const res = await request(app)
      .post('/api/tareas')
      .send({ title: '' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message || res.body.error).toBeDefined();
  });

  // EJERCICIO 4: GET /api/tareas debe devolver tareas ordenadas por fecha
  test('GET /api/tareas debe devolver tareas ordenadas por fecha', async () => {
    // 1️ Crear varias tareas en distintos tiempos
    const tarea1 = await Tarea.create({ title: 'Primera' });
    await new Promise(r => setTimeout(r, 50));
    const tarea2 = await Tarea.create({ title: 'Segunda' });
    await new Promise(r => setTimeout(r, 50));
    const tarea3 = await Tarea.create({ title: 'Tercera' });
    await new Promise(r => setTimeout(r, 50));
    const tarea4 = await Tarea.create({title : 'Cuarta'});
    // 2️ Consultar tareas
    const res = await request(app).get('/api/tareas');

    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(4);

    // 3️ Verificar orden descendente por fecha (más reciente primero)
    const titles = res.body.map(t => t.title);
    expect(titles).toEqual(['Cuarta','Tercera', 'Segunda', 'Primera']);
  });



  //  EJERCICIO 5: GET /api/tareas/:id con ID inválido debe devolver 500
  test('GET /api/tareas/:id con ID inválido debe devolver 500', async () => {
    const res = await request(app).get('/api/tareas/123');

    expect([400, 500]).toContain(res.statusCode); // depende de tu manejador de errores
    expect(res.body.message || res.body.error).toBeDefined();
  });
});
