const admin = require('./firebase-config');

async function testFirebase() {
    try {
        console.log('🔍 Testando Firestore...');
        const db = admin.firestore();
        
        // Teste simples de leitura
        const snapshot = await db.collection('test').limit(1).get();
        console.log('✅ Conexão com Firestore bem-sucedida!');
        
        // Tenta listar as coleções (operação que não requer permissões de escrita)
        const collections = await db.listCollections();
        console.log('📂 Coleções disponíveis:', collections.map(c => c.id));
        
    } catch (error) {
        console.error('❌ Erro ao testar Firestore:');
        console.error('Mensagem:', error.message);
        if (error.code) console.error('Código:', error.code);
        if (error.stack) console.error('Stack:', error.stack.split('\n')[0]);
    }
}

testFirebase().then(() => process.exit(0)).catch(() => process.exit(1));
