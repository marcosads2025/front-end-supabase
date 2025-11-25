import * as admin from 'firebase-admin';
import { getFirebaseConfig } from '../utils/firebaseConfig';

// Inicializa as variáveis que serão exportadas
let authInstance: admin.auth.Auth | null = null;
let firestoreInstance: admin.firestore.Firestore | null = null;

const firebaseConfig = getFirebaseConfig();

if (!admin.apps.length && firebaseConfig) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: firebaseConfig.projectId,
        clientEmail: firebaseConfig.clientEmail,
        privateKey: firebaseConfig.privateKey,
      } as admin.ServiceAccount),
      databaseURL: firebaseConfig.databaseURL
    });
    
    console.log('Firebase Admin inicializado com sucesso!');
    
    // Inicializa as instâncias dos serviços
    try {
      authInstance = admin.auth();
      firestoreInstance = admin.firestore();
    } catch (serviceError) {
      console.warn('Erro ao inicializar serviços do Firebase:', serviceError);
    }
  } catch (error) {
    console.error('Erro ao inicializar o Firebase Admin:', error);
  }
} else if (!firebaseConfig) {
  console.warn('Configuração do Firebase não encontrada. Certifique-se de configurar as variáveis de ambiente corretamente.');
}

// Exporta as instâncias do Firebase Admin
export const firebaseAdmin = admin;
export const auth = authInstance;
export const db = firestoreInstance;
