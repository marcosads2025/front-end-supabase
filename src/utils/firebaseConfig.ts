interface FirebaseConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
  databaseURL: string;
}

export function getFirebaseConfig(): FirebaseConfig | null {
  const config = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'), // Importante para lidar com quebras de linha
    databaseURL: process.env.FIREBASE_DATABASE_URL
  };

  // Verifica se todas as variáveis necessárias estão definidas
  const isValid = Object.values(config).every(value => value !== undefined);
  
  return isValid ? config as FirebaseConfig : null;
}

export const firebaseConfig = getFirebaseConfig();
