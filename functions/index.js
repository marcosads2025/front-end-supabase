const functions = require('firebase-functions');
const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json');

// Inicializa o Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://minhaapidog.firebaseio.com'
});

// Exemplo de função HTTP
exports.olaMundo = functions.https.onRequest((req, res) => {
  res.json({ mensagem: 'Olá, mundo! Esta é uma função do Firebase.' });
});

// Exemplo de função do Firestore
exports.adicionarCachorro = functions.firestore
  .document('cachorros/{cachorroId}')
  .onCreate((snap, context) => {
    const novoCachorro = snap.data();
    console.log('Novo cachorro adicionado:', novoCachorro.nome);
    return null;
  });
