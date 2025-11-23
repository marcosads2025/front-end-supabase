import { Router } from 'express';
import { 
  getAllDogs, 
  getDogById, 
  createDog, 
  updateDog, 
  deleteDog 
} from '../controllers/dogController';
import { upload } from '../config/multer'; // Importação mantida

const router = Router();

// ===================================================
// ROTAS GET (LISTAR E BUSCAR POR ID) - INALTERADAS
// ===================================================
router.get('/', getAllDogs);
router.get('/:id', getDogById);

// ===================================================
// ROTA POST (CRIAR)
// * Permite upload de foto inicial *
// ===================================================
/**
 * @swagger
 * /api/dogs:
 *   post:
    // ... documentação mantida ...
*/
router.post('/', upload.single('foto'), createDog);


// ===================================================
// ROTA PUT (ATUALIZAR)
// * Removido o Multer para aceitar JSON do frontend *
// ===================================================
/**
 * @swagger
 * /api/dogs/{id}:
 *   put:
    // ... documentação mantida ...
*/
// 🛑 CORREÇÃO: Removido 'upload.single('foto')'. A atualização de texto usa JSON.
router.put('/:id', updateDog);


// ===================================================
// ROTA DELETE (EXCLUIR) - INALTERADA
// ===================================================
/**
 * @swagger
 * /api/dogs/{id}:
 *   delete:
    // ... documentação mantida ...
*/
router.delete('/:id', deleteDog);

export default router;