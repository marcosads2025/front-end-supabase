const admin = require('firebase-admin');

const serviceAccount = {
  "type": "service_account",
  "project_id": "minhaapidog",
  "private_key_id": "63e9b052e2bdb7fdc73d1ff951df164133e80010",
  "private_key": "-----BEGIN PRIVATE KEY-----\\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDEpSd8F/FfljYJ\\nU6X5pxrRBoxhP6+uhLOWofKQPj1JGJ5/vWwgFWJCKsv6loVGIvvq9HZVnuHok0SN\\nKc4VfsYTqGbef5X3U0wOpCjDHS79LAyL7DmMnKhStgu3iLqED6zpbXJLoYpZZERh\\nWHwTRoiJetDIbfWciRUYdBgE4DeN/5T8fMvjA0EH6aVq6qlD9qGfnkO2KUMNiH/h\\n25nH216GH9KVhhxNkAeWJy7Irwm9ZXOnaDpdf17Tcxv3E6c0WIxcSLj8moNUK205\\nu++Solt09Vb2YtJj2/BVaOd3h9qRUue1VcvyE6bmN463zFe7YUJrOzXwy5kudbL0\\nFWBYeJMDAgMBAAECggEAFKOa6dDfgh9Ta5YueO37iA3OZRSYnVILQVedDFuj9gyR\\n8ilQ9GsaJYS1ZQcwVMSuOSJQWzsyTcVLMB+/pAzqwDxwE5FDjbJd7Ll5F8Vz3Zmm\\ndXclMSduGURHJYvBu8Oja9qTYPHDAg/eh3MQjrtb8EYGLMsxuKzAnJDuxnA8FHic\\nAe62NtK9dGmlLGo792iHDrvN6m6j7ZOp8yDhBKS9q2Ab/cRGKqVHqqTz76eq6+hp\\nuFtR9sW2L3t+E9SlPqtNO6sgQO+0kuP2Fx7wwXtB5W25kWFTh/JPa5hTDIUT89GK\\nkj9Sy/gdnYPc0Ej+FABMNVw6V7NP+teaurhkVtKL0QKBgQD1gteVEU0NEtz/YcPd\\nkQj7oteHyrBWZQChBSO/QoRvQm1MfkN7wcAav2fd+ed0g0IWgoFfru9vJEcmVPvV\\nBd0ZWZqJXguiL2rulkX+qzKENxXRfRuNEnmluWHVSjyiBDWXD/GHGycnpIYRWIIM\\n3ZMc3dn2G6hFW+myTOVUgU5pkQKBgQDNC91LmpNptkwQWFXEu+XfCDBG78mZMK/v\\nIkiuAguml9XnZoE/d634o7yFd2OmvC6Ug30DurBHny4iblC5QLePHFjZcKuqsN/L\\nlRy8SBJH4D9H4ACd52BEnvowPFy20K7W12Dq7hOI9yqQelX72qV6lpMwBJDaAQwC\\nWl3Nh9JJUwKBgIR9aqfIYWNnxZmQAepFBap8cv+V81l8Qj2jD2p8lAmSuHcqQHK9\\n2VTV7FCPN0faOcT6AqVHO3EoC7l07T5FXs76Wvo8pVyN6E//CqDndGiDDqlhsYeM\\n69byVwiKenQYf28ZLIdzsMqk77DWqcAVpvlSA/jbbhCYDGKquqtC6LTxAoGAZfFb\\nIYaFec5HfOzeH4SnoV5JeksnOMFrBwJNji24KyhcEcL1yV8wIGkPhm+4HKJ8qhvB\\nYMRFdiZe4oFkIuZZHI6kYd7RiniLm4TUF4vhgtirvYlR5S+uvg8oJikskzunYWsN\\nZV/eWH9CKziXXTL0iMEqBnqOpcRVeyoAbvnzA78CgYEArTB00yhb8aohizwnxjS+\\nv628BHOQ2UGvXVrjawABwyHFv3no3r8gdMTAA6ClfAKEW3v0B2DniTwvwXr2Kiez\\nRj3rLxD0CvydMkbkEt3igNocb3IC4q+bYA0O221krQf8oCazFMzk1u3Y1AwpTHqA\\noeWuWWyOlSqGGlqMFt1SySk=\\n-----END PRIVATE KEY-----\\n",
  "client_email": "firebase-adminsdk-fbsvc@minhaapidog.iam.gserviceaccount.com",
  "client_id": "100648282885624573609",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40minhaapidog.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://minhaapidog.firebaseio.com'
});

const db = admin.firestore();

async function testConnection() {
  try {
    console.log('🔄 Testando conexão com Firestore...');
    
    // Tenta listar as coleções (operação de leitura)
    const collections = await db.listCollections();
    console.log('✅ Conexão bem-sucedida!');
    console.log('📂 Coleções disponíveis:', collections.map(c => c.id));
    
    // Tenta criar um documento de teste
    const docRef = db.collection('test_connection').doc('test');
    await docRef.set({
      message: 'Teste de conexão',
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
    console.log('✏️  Documento de teste criado com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro:');
    console.error('Mensagem:', error.message);
    console.error('Código:', error.code || 'N/A');
    if (error.code === 7) {
      console.log('\\n🔑 Dica: Verifique se a conta de serviço tem permissões suficientes no Google Cloud Console');
      console.log('🔗 Acesse: https://console.cloud.google.com/iam-admin/iam?project=minhaapidog');
    }
  }
}

testConnection().then(() => process.exit(0));
