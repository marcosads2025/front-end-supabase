const admin = require('./firebase-config');

async function test() {
    try {
        console.log('Testando conexão com o Firestore...');
        const db = admin.firestore();
        
        // Cria um documento de teste
        const docRef = db.collection('test').doc('test-doc');
        await docRef.set({
            message: 'Teste de conexão',
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });
        
        console.log('✅ Documento criado com sucesso!');
        
        // Lê o documento
        const doc = await docRef.get();
        console.log('📝 Conteúdo do documento:', doc.data());
        
    } catch (error) {
        console.error('❌ Erro no teste:');
        console.error('Mensagem:', error.message);
        if (error.code) console.error('Código:', error.code);
    }
}

// Executa o teste
test();
