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
const PORT = process.env.PORT || 3000;
const app = (0, express_1.default)();
// =====================================================
// 🔓 MIDDLEWARES (CORS LIBERADO)
// =====================================================
app.use((0, cors_1.default)({ origin: '*' })); // Libera acesso para seu Front (3001/3002)
app.use(express_1.default.json());
// 🟢 SUPABASE
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_KEY || '';
const supabase = (0, supabase_js_1.createClient)(SUPABASE_URL, SUPABASE_KEY);
const BUCKET_NAME = 'fotos-dogs';
const TABLE_NAME = 'dog-api';
// 📷 MULTER (Upload)
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
});
// =====================================================
// 📘 SWAGGER
// =====================================================
const swaggerDefinition = {
    openapi: '3.0.0',
    info: {
        title: 'API de Cães (Supabase)',
        version: '1.0.0',
        description: 'API para gerenciar cachorros',
    },
    servers: [{ url: `http://localhost:${PORT}`, description: 'Local' }],
    components: {
        schemas: {
            Dog: {
                type: 'object',
                properties: {
                    nome: { type: 'string' },
                    raca: { type: 'string' },
                    peso: { type: 'number' },
                    idade: { type: 'number' },
                    proprietario: { type: 'string' },
                    fotoUrl: { type: 'string' }
                }
            }
        }
    },
    paths: {
        '/api/dogs': {
            get: {
                summary: 'Lista todos os cachorros',
                responses: {
                    200: { description: 'Sucesso' }
                }
            }
        }
    }
};
const swaggerOptions = {
    definition: swaggerDefinition,
    apis: [],
};
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup((0, swagger_jsdoc_1.default)(swaggerOptions)));
// =====================================================
// 🚀 ROTAS
// =====================================================
// ROTA POST: CADASTRAR CACHORRO
app.post('/api/dogs', upload.single('image'), async (req, res) => {
    try {
        // Lê do corpo da requisição (aceita inglês ou português para garantir)
        const body = req.body;
        const name = body.name || body.nome;
        const breed = body.breed || body.raca;
        const weight = body.weight || body.peso;
        const age = body.age || body.idade;
        const owner = body.owner || body.proprietario;
        const file = req.file;
        let publicUrl = null;
        // Upload da Imagem
        if (file) {
            // Cria um nome único para o arquivo para não substituir existentes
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
                peso: Number(weight),
                idade: Number(age),
                proprietario: owner,
                imagem_url: publicUrl
            }]).select();
        if (error)
            throw new Error(error.message);
        res.status(201).json({ message: 'Sucesso!', dog: data ? data[0] : null });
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
        // Mapeamento IMPORTANTE: Transforma os dados do banco para o formato que o Home.js espera
        const dogsFormatados = data === null || data === void 0 ? void 0 : data.map((dog) => ({
            _id: dog.id,
            id: dog.id,
            nome: dog.nome, // Frontend espera .nome
            raca: dog.raca, // Frontend espera .raca
            peso: dog.peso,
            idade: dog.idade,
            proprietario: dog.proprietario,
            fotoUrl: dog.imagem_url // Frontend espera .fotoUrl
        }));
        res.json(dogsFormatados);
    }
    catch (error) {
        console.error("Erro no GET:", error);
        res.status(500).json({ error: error.message });
    }
});
// Inicialização
app.listen(PORT, () => console.log(`🚀 Servidor rodando na porta ${PORT}`));
