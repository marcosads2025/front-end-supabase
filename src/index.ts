import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
// Importação necessária para manipular URLs no DELETE (Mesmo que não use a classe URL, é bom para o TS)
// Se houver erro de MODULE_NOT_FOUND, use const { URL } = require('url');
import { URL } from 'url'; 

dotenv.config();

// 🛠️ CORREÇÃO CRÍTICA: Usar a porta 3002 que o frontend espera.
const PORT = process.env.PORT || 3002; 
const app = express();

// =====================================================
// 🔓 MIDDLEWARES & SUPABASE
// =====================================================
app.use(cors({ origin: '*' })); 
app.use(express.json());

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_KEY || '';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const BUCKET_NAME = 'fotos-dogs'; 
const TABLE_NAME = 'dog-api';    

const upload = multer({
  storage: multer.memoryStorage(),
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
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerJsDoc(swaggerOptions)));

// =====================================================
// 🚀 ROTAS (CRUD)
// =====================================================

// ROTA POST: CADASTRAR CACHORRO
app.post('/api/dogs', upload.single('image'), async (req: Request, res: Response): Promise<void> => {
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
      
      if (uploadError) throw new Error('Erro Upload Supabase: ' + uploadError.message);
      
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

    if (error) throw new Error(error.message);

    const newDog = data[0];
    const formattedDog = {
        _id: newDog.id, id: newDog.id, nome: newDog.nome, raca: newDog.raca, peso: newDog.peso, idade: newDog.idade, proprietario: newDog.proprietario, fotoUrl: newDog.imagem_url, vacinado: newDog.vacinado, ultimaVacina: newDog.ultimaVacina
    };

    res.status(201).json(formattedDog);

  } catch (error: any) {
    console.error("Erro no POST:", error);
    res.status(500).json({ error: error.message });
  }
});

// ROTA GET: LISTAR CACHORROS
app.get('/api/dogs', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    
    // Mapeamento IMPORTANTE: (A lista está correta)
    const dogsFormatados = data?.map((dog: any) => ({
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

  } catch (error: any) {
    console.error("Erro no GET:", error);
    res.status(500).json({ error: error.message });
  }
});

// ROTA PUT: ATUALIZAR CACHORRO
app.put('/api/dogs/:id', upload.single('image'), async (req: Request, res: Response): Promise<void> => {
    try {
        // 🛠️ CORREÇÃO CRÍTICA: ID convertido para Int8
        const dogId = parseInt(req.params.id, 10); 
        const body = req.body;
        const file = req.file;
        let publicUrl = body.fotoUrl;
        
        const updateData: { [key: string]: any } = {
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
            if (uploadError) throw new Error('Erro Upload Supabase: ' + uploadError.message);
            const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
            updateData.imagem_url = data.publicUrl;
        } else if (body.fotoUrl === '') {
            updateData.imagem_url = null;
        } else {
            updateData.imagem_url = publicUrl;
        }

        Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

        const { data, error } = await supabase.from(TABLE_NAME).update(updateData).eq('id', dogId).select();

        if (error) throw new Error(error.message);
        
        const updatedDog = data[0];
        const formattedDog = {
            _id: updatedDog.id, id: updatedDog.id, nome: updatedDog.nome, raca: updatedDog.raca, peso: updatedDog.peso, idade: updatedDog.idade, proprietario: updatedDog.proprietario, fotoUrl: updatedDog.imagem_url, vacinado: updatedDog.vacinado, ultimaVacina: updatedDog.ultimaVacina
        };

        res.json(formattedDog);

    } catch (error: any) {
        console.error("Erro no PUT:", error);
        res.status(500).json({ error: error.message });
    }
});

// ROTA DELETE: EXCLUIR CACHORRO
app.delete('/api/dogs/:id', async (req: Request, res: Response) => {
    try {
        // 🛠️ CORREÇÃO CRÍTICA: ID convertido para Int8
        const dogId = parseInt(req.params.id, 10); 

        // Buscar URL da imagem para deletar do Storage
        const { data: dogData } = await supabase.from(TABLE_NAME).select('imagem_url').eq('id', dogId).single();
        
        if (dogData?.imagem_url) {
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
            } catch (e) {
                console.warn("Não foi possível remover a imagem do Storage.", e);
            }
        }
        
        // Deleta o registro do DB
        const { error } = await supabase.from(TABLE_NAME).delete().eq('id', dogId);
        if (error) throw new Error(error.message);

        res.status(204).send();

    } catch (error: any) {
        console.error("Erro no DELETE:", error);
        res.status(500).json({ error: error.message });
    }
});

// Inicialização
app.listen(PORT, () => console.log(`🚀 Servidor rodando na porta ${PORT}`));