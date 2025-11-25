// config/firebase.js
const admin = require('firebase-admin');
const path = require('path');
const serviceAccount = require(path.join(__dirname, '../serviceAccountKey.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://minhaapidog.firebaseio.com' // Substitua pela URL do seu banco de dados
});

module.exports = admin;
