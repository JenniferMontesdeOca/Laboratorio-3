const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 5000; // escucha 5000 por defecto
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/todo_app';

mongoose.connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
      console.log(`Conectado a MongoDB en ${MONGO_URI}`);
    });
  })
  .catch(err => console.error('❌ Error al conectar a MongoDB:', err));
