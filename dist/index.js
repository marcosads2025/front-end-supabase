"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const multer_1 = __importDefault(require("multer"));
const supabase_js_1 = require("@supabase/supabase-js");
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
dotenv_1.default.config();
// 🛠️ CORREÇÃO CRÍTICA: Usar a porta 3002 que o frontend espera.
const PORT = process.env.PORT || 3002;
const app = (0, express_1.default)();
// =====================================================
// 🔓 MIDDLEWARES & SUPABASE
// =====================================================
app.use((0, cors_1.default)({ origin: '*' }));
app.use(express_1.default.json());
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_KEY || '';
const supabase = (0, supabase_js_1.createClient)(SUPABASE_URL, SUPABASE_KEY);
const BUCKET_NAME = 'fotos-dogs';
const TABLE_NAME = 'dog-api';
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
});
// =====================================================
// 📘 SWAGGER (COMPLETO)
// =====================================================
const swaggerDefinition = {
    openapi: '3.0.0',
    info: { title: 'API de Cães (Supabase)', version: '1.0.0', description: 'API para gerenciar cachorros' },
    servers: [{ url: `http://localhost:${PORT}`, description: 'Local' }],
    components: {
        schemas: { Dog: { type: 'object', properties: { nome: { type: 'string' }, raca: { type: 'string' }, peso: { type: 'number' }, idade: { type: 'number' }, proprietario: { type: 'string' }, fotoUrl: { type: 'string' } } } }
    },
    paths: {
        '/api/dogs': {
            get: { summary: 'Lista todos os cachorros', responses: { 200: { description: 'Sucesso' } } },
            post: { summary: 'Cria um novo cachorro', responses: { 201: { description: 'Criado' } } }
        },
        '/api/dogs/{id}': {
            get: { summary: 'Busca por ID', responses: { 200: { description: 'Sucesso' }, 404: { description: 'Não encontrado' } } },
            put: { summary: 'Atualiza cachorro por ID', responses: { 200: { description: 'Sucesso' } } },
            delete: { summary: 'Exclui cachorro por ID', responses: { 204: { description: 'Excluído' } } }
        }
    }
};
const swaggerOptions = { definition: swaggerDefinition, apis: [] };
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup((0, swagger_jsdoc_1.default)(swaggerOptions)));
// =====================================================
// 🚀 ROTAS (CRUD)
// =====================================================
// ROTA POST: CADASTRAR CACHORRO
app.post('/api/dogs', upload.single('image'), async (req, res) => {
    try {
        const body = req.body;
        const name = body.name || body.nome;
        const breed = body.breed || body.raca;
        const owner = body.owner || body.proprietario;
        // 🛠️ CORREÇÃO: Conversão segura para número (ou null)
        const weight = body.weight || body.peso;
        const age = body.age || body.idade;
        const parsedWeight = weight ? Number(weight) : null;
        const parsedAge = age ? Number(age) : null;
        const file = req.file;
        let publicUrl = null;
        // Upload da Imagem
        if (file) {
            const fileName = `${Date.now()}_${file.originalname.replace(/[^a-zA-Z0-9.]/g, '')}`;
            const { error: uploadError } = await supabase.storage
                .from(BUCKET_NAME)
                .upload(fileName, file.buffer, { contentType: file.mimetype });
            if (uploadError)
                throw new Error('Erro Upload Supabase: ' + uploadError.message);
            const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
            publicUrl = data.publicUrl;
        }
        // Insere no Banco de Dados
        const { data, error } = await supabase.from(TABLE_NAME).insert([{
                nome: name,
                raca: breed,
                peso: parsedWeight, // Usando valor seguro
                idade: parsedAge, // Usando valor seguro
                proprietario: owner,
                imagem_url: publicUrl
            }]).select();
        if (error)
            throw new Error(error.message);
        const newDog = data[0];
        const formattedDog = {
            _id: newDog.id, id: newDog.id, nome: newDog.nome, raca: newDog.raca, peso: newDog.peso, idade: newDog.idade, proprietario: newDog.proprietario, fotoUrl: newDog.imagem_url, vacinado: newDog.vacinado, ultimaVacina: newDog.ultimaVacina
        };
        res.status(201).json(formattedDog);
    }
    catch (error) {
        console.error("Erro no POST:", error);
        res.status(500).json({ error: error.message });
    }
});
// ROTA GET: LISTAR CACHORROS
app.get('/api/dogs', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from(TABLE_NAME)
            .select('*')
            .order('created_at', { ascending: false });
        if (error)
            throw new Error(error.message);
        // Mapeamento IMPORTANTE: (A lista está correta)
        const dogsFormatados = data === null || data === void 0 ? void 0 : data.map((dog) => ({
            _id: dog.id,
            id: dog.id,
            nome: dog.nome,
            raca: dog.raca,
            peso: dog.peso,
            idade: dog.idade,
            proprietario: dog.proprietario,
            fotoUrl: dog.imagem_url,
            vacinado: dog.vacinado,
            ultimaVacina: dog.ultimaVacina
        }));
        res.json(dogsFormatados);
    }
    catch (error) {
        console.error("Erro no GET:", error);
        res.status(500).json({ error: error.message });
    }
});
// ROTA PUT: ATUALIZAR CACHORRO
app.put('/api/dogs/:id', upload.single('image'), async (req, res) => {
    try {
        // 🛠️ CORREÇÃO CRÍTICA: ID convertido para Int8
        const dogId = parseInt(req.params.id, 10);
        const body = req.body;
        const file = req.file;
        let publicUrl = body.fotoUrl;
        const updateData = {
            nome: body.nome,
            raca: body.raca,
            proprietario: body.proprietario,
            vacinado: body.vacinado,
            ultimaVacina: body.vacinado === true ? new Date().toISOString() : body.ultimaVacina,
            peso: (body.peso) ? Number(body.peso) : null,
            idade: (body.idade) ? Number(body.idade) : null,
        };
        if (file) {
            const fileName = `${Date.now()}_${file.originalname.replace(/[^a-zA-Z0-9.]/g, '')}`;
            const { error: uploadError } = await supabase.storage.from(BUCKET_NAME).upload(fileName, file.buffer, { contentType: file.mimetype });
            if (uploadError)
                throw new Error('Erro Upload Supabase: ' + uploadError.message);
            const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
            updateData.imagem_url = data.publicUrl;
        }
        else if (body.fotoUrl === '') {
            updateData.imagem_url = null;
        }
        else {
            updateData.imagem_url = publicUrl;
        }
        Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);
        const { data, error } = await supabase.from(TABLE_NAME).update(updateData).eq('id', dogId).select();
        if (error)
            throw new Error(error.message);
        const updatedDog = data[0];
        const formattedDog = {
            _id: updatedDog.id, id: updatedDog.id, nome: updatedDog.nome, raca: updatedDog.raca, peso: updatedDog.peso, idade: updatedDog.idade, proprietario: updatedDog.proprietario, fotoUrl: updatedDog.imagem_url, vacinado: updatedDog.vacinado, ultimaVacina: updatedDog.ultimaVacina
        };
        res.json(formattedDog);
    }
    catch (error) {
        console.error("Erro no PUT:", error);
        res.status(500).json({ error: error.message });
    }
});
// ROTA DELETE: EXCLUIR CACHORRO
app.delete('/api/dogs/:id', async (req, res) => {
    try {
        // 🛠️ CORREÇÃO CRÍTICA: ID convertido para Int8
        const dogId = parseInt(req.params.id, 10);
        // Buscar URL da imagem para deletar do Storage
        const { data: dogData } = await supabase.from(TABLE_NAME).select('imagem_url').eq('id', dogId).single();
        if (dogData === null || dogData === void 0 ? void 0 : dogData.imagem_url) {
            try {
                // Lógica de String split (necessária por causa do erro de URL do ts-node)
                const urlString = dogData.imagem_url;
                const pathParts = urlString.split(BUCKET_NAME + '/');
                if (pathParts.length > 1) {
                    const fileName = pathParts[1].split('?')[0];
                    if (fileName) {
                        await supabase.storage.from(BUCKET_NAME).remove([fileName]);
                    }
                }
            }
            catch (e) {
                console.warn("Não foi possível remover a imagem do Storage.", e);
            }
        }
        // Deleta o registro do DB
        const { error } = await supabase.from(TABLE_NAME).delete().eq('id', dogId);
        if (error)
            throw new Error(error.message);
        res.status(204).send();
    }
    catch (error) {
        console.error("Erro no DELETE:", error);
        res.status(500).json({ error: error.message });
    }
});
// Inicialização
app.listen(PORT, () => console.log(`🚀 Servidor rodando na porta ${PORT}`));
