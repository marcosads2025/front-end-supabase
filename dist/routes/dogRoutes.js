"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dogController_1 = require("../controllers/dogController");
const multer_1 = require("../config/multer"); // Importação mantida
const router = (0, express_1.Router)();
// ===================================================
// ROTAS GET (LISTAR E BUSCAR POR ID) - INALTERADAS
// ===================================================
router.get('/', dogController_1.getAllDogs);
router.get('/:id', dogController_1.getDogById);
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
router.post('/', multer_1.upload.single('foto'), dogController_1.createDog);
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
router.put('/:id', dogController_1.updateDog);
// ===================================================
// ROTA DELETE (EXCLUIR) - INALTERADA
// ===================================================
/**
 * @swagger
 * /api/dogs/{id}:
 *   delete:
    // ... documentação mantida ...
*/
router.delete('/:id', dogController_1.deleteDog);
exports.default = router;
