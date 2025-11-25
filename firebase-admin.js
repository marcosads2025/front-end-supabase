const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'minhaapidog'  // Substitua pelo ID do seu projeto, se for diferente
});

module.exports = admin;
