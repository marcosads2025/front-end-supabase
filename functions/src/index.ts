import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

export const api = functions.https.onRequest((request, response) => {
    response.json({ 
        status: 'online',
        message: 'API funcionando!',
        timestamp: new Date().toISOString()
    });
});
