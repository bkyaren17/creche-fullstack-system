require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// 📚 IMPORTAR SWAGGER
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const connectDB = require('./config/database');

const app = express();

/* Conectar MongoDB */
connectDB();

/* Middlewares */
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// 🚀 SERVIDOR DE ARQUIVOS ESTÁTICOS - CORRIGIDO
// ============================================

// 🔥 CAMINHO ABSOLUTO CORRETO
// Seu server.js está em: C:\Users\bruno\OneDrive\Documents\universidade\creche-fullstack-system\backend\minha-api\src\server.js
// Seu frontend está em: C:\Users\bruno\OneDrive\Documents\universidade\creche-fullstack-system\frontend\

// Usando caminho ABSOLUTO para evitar qualquer erro
const projectRoot = path.resolve(__dirname, '../../../'); // Sobe 3 níveis: src -> minha-api -> backend -> creche-fullstack-system
const frontendPath = path.join(projectRoot, 'frontend');

// OU use o caminho ABSOLUTO DIRETO (mais seguro):
// const frontendPath = 'C:/Users/bruno/OneDrive/Documents/universidade/creche-fullstack-system/frontend';

const dashboardPath = path.join(frontendPath, 'pages/admin/dashboard.html');
const loginPath = path.join(frontendPath, 'pages/auth/login.html');

// ✅ DEBUG COMPLETO
console.log('\n📁 ======================================');
console.log('📁 DEBUG DO SERVIDOR');
console.log('📁 ======================================');
console.log('📁 __dirname:', __dirname);
console.log('📁 Project Root:', projectRoot);
console.log('📁 Frontend Path:', frontendPath);
console.log('📁 Dashboard Path:', dashboardPath);
console.log('📁 Login Path:', loginPath);
console.log('📁 ======================================');
console.log('📁 Frontend existe?', fs.existsSync(frontendPath));
console.log('📁 Dashboard existe?', fs.existsSync(dashboardPath));
console.log('📁 Login existe?', fs.existsSync(loginPath));
console.log('📁 ======================================\n');

if (fs.existsSync(frontendPath)) {
    console.log('📁 Conteúdo do frontend:', fs.readdirSync(frontendPath));
    const pagesPath = path.join(frontendPath, 'pages');
    if (fs.existsSync(pagesPath)) {
        console.log('📁 Pages:', fs.readdirSync(pagesPath));
        const adminPath = path.join(pagesPath, 'admin');
        if (fs.existsSync(adminPath)) {
            console.log('📁 Admin:', fs.readdirSync(adminPath));
        }
        const authPath = path.join(pagesPath, 'auth');
        if (fs.existsSync(authPath)) {
            console.log('📁 Auth:', fs.readdirSync(authPath));
        }
    }
}
console.log('📁 ======================================\n');

// ✅ SERVIR ARQUIVOS ESTÁTICOS DO FRONTEND
app.use(express.static(frontendPath));

// ✅ ROTA PRINCIPAL - Redireciona para o login
app.get('/', (req, res) => {
    if (fs.existsSync(loginPath)) {
        res.sendFile(loginPath);
    } else if (fs.existsSync(dashboardPath)) {
        res.sendFile(dashboardPath);
    } else {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Creche System</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        background: linear-gradient(135deg, #4e73df 0%, #224abe 100%);
                        min-height: 100vh;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin: 0;
                        padding: 20px;
                    }
                    .container {
                        background: white;
                        padding: 40px;
                        border-radius: 20px;
                        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                        text-align: center;
                        max-width: 500px;
                    }
                    h1 { color: #4e73df; margin-bottom: 10px; }
                    .subtitle { color: #666; margin-bottom: 30px; }
                    .btn {
                        display: inline-block;
                        background: linear-gradient(135deg, #4e73df 0%, #224abe 100%);
                        color: white;
                        padding: 15px 40px;
                        border-radius: 12px;
                        text-decoration: none;
                        font-weight: 600;
                        transition: all 0.3s;
                        margin: 5px;
                    }
                    .btn:hover {
                        transform: translateY(-2px);
                        box-shadow: 0 10px 20px rgba(78, 115, 223, 0.3);
                    }
                    .btn-secondary {
                        background: #f0f4f8;
                        color: #333;
                    }
                    .btn-secondary:hover {
                        background: #e2e8f0;
                    }
                    .api-info {
                        margin-top: 30px;
                        padding-top: 20px;
                        border-top: 1px solid #e2e8f0;
                        font-size: 14px;
                        color: #666;
                    }
                    .api-info a {
                        color: #4e73df;
                        text-decoration: none;
                    }
                    .status {
                        display: inline-block;
                        background: #48bb78;
                        color: white;
                        padding: 4px 12px;
                        border-radius: 20px;
                        font-size: 12px;
                        font-weight: 600;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>🏫 Creche System</h1>
                    <p class="subtitle">Sistema de Gestão de Creches</p>
                    <div style="margin: 20px 0;">
                        <span class="status">✅ Servidor Ativo</span>
                    </div>
                    <a href="/pages/auth/login.html" class="btn">🔐 Fazer Login</a>
                    <br>
                    <a href="/pages/admin/dashboard.html" class="btn btn-secondary" style="margin-top:10px;">
                        📊 Dashboard Admin
                    </a>
                    <br>
                    <a href="/api-docs" class="btn btn-secondary" style="margin-top:10px;">
                        📚 Documentação API
                    </a>
                    <div class="api-info">
                        <p>
                            🔐 API: <a href="/api/auth/login">/api/auth/login</a><br>
                            📖 Swagger: <a href="/api-docs">/api-docs</a><br>
                            🔍 Debug: <a href="/debug-files">/debug-files</a>
                        </p>
                        <p style="font-size:12px;color:#999;">
                            Servidor rodando em <strong>http://localhost:5000</strong>
                        </p>
                    </div>
                </div>
            </body>
            </html>
        `);
    }
});

// ✅ ROTA PARA LOGIN
app.get('/pages/auth/login.html', (req, res) => {
    if (fs.existsSync(loginPath)) {
        res.sendFile(loginPath);
    } else {
        res.status(404).send(`
            <h1>❌ Login não encontrado</h1>
            <p>Caminho: ${loginPath}</p>
            <a href="/">Voltar</a>
        `);
    }
});

// ✅ ROTA ESPECÍFICA PARA O DASHBOARD
app.get('/pages/admin/dashboard.html', (req, res) => {
    if (fs.existsSync(dashboardPath)) {
        res.sendFile(dashboardPath);
    } else {
        res.status(404).send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Dashboard não encontrado</title>
                <style>
                    body { font-family: Arial; padding: 50px; background: #f0f4f8; }
                    .container { max-width: 700px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; }
                    h1 { color: #e74a3b; }
                    code { background: #f0f0f0; padding: 10px; display: block; border-radius: 5px; white-space: pre-wrap; }
                    .btn { display: inline-block; background: #4e73df; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; margin: 5px; }
                    .btn:hover { background: #2e59d9; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>❌ Dashboard não encontrado</h1>
                    <p><strong>Caminho procurado:</strong></p>
                    <code>${dashboardPath}</code>
                    <p style="margin-top:20px;"><strong>Estrutura esperada:</strong></p>
                    <code>
creche-fullstack-system/
├── backend/
│   └── minha-api/
│       └── src/
│           └── server.js  ← Você está aqui
└── frontend/  ← TEM QUE EXISTIR
    └── pages/
        └── admin/
            └── dashboard.html  ← DEVE ESTAR AQUI
                    </code>
                    <br>
                    <a href="/" class="btn">🏠 Voltar</a>
                    <a href="/debug-files" class="btn">🔍 Ver Debug</a>
                </div>
            </body>
            </html>
        `);
    }
});

// ✅ ROTA DE DEBUG - MOSTRA TODAS AS PASTAS
app.get('/debug-files', (req, res) => {
    try {
        const result = {
            __dirname: __dirname,
            projectRoot: projectRoot,
            frontendPath: frontendPath,
            frontendExists: fs.existsSync(frontendPath),
            dashboardExists: fs.existsSync(dashboardPath),
            loginExists: fs.existsSync(loginPath),
            dashboardPath: dashboardPath,
            loginPath: loginPath,
        };

        if (fs.existsSync(frontendPath)) {
            result.frontendFiles = fs.readdirSync(frontendPath);
            const pagesPath = path.join(frontendPath, 'pages');
            if (fs.existsSync(pagesPath)) {
                result.pages = fs.readdirSync(pagesPath);
                const adminPath = path.join(pagesPath, 'admin');
                if (fs.existsSync(adminPath)) {
                    result.adminFiles = fs.readdirSync(adminPath);
                }
                const authPath = path.join(pagesPath, 'auth');
                if (fs.existsSync(authPath)) {
                    result.authFiles = fs.readdirSync(authPath);
                }
            }
        }

        res.json(result);
    } catch (error) {
        res.json({ error: error.message });
    }
});

/* =========================
   📚 CONFIGURAÇÃO DO SWAGGER
========================= */
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Creche FullStack System',
            version: '1.0.0',
            description: 'API RESTful para gestão completa de creche/escola infantil.',
            contact: {
                name: 'Bruno Kyaren',
                email: 'seu-email@exemplo.com',
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT',
            },
        },
        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Servidor de Desenvolvimento',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Insira o token JWT obtido no login.',
                },
            },
        },
        tags: [
            { name: 'Autenticação', description: '🔐 Endpoints para login' },
            { name: 'Admin', description: '👑 Gestão administrativa' },
            { name: 'Secretário', description: '📋 Gestão administrativa diária' },
            { name: 'Educador', description: '👨‍🏫 Gestão de turmas' },
            { name: 'Responsável', description: '👨‍👩‍👦 Acompanhamento' },
            { name: 'Alunos', description: '👶 CRUD de alunos' },
            { name: 'Turmas', description: '🏫 CRUD de turmas' },
            { name: 'Frequência', description: '📋 Controle de presença' },
            { name: 'Pagamentos', description: '💰 Gestão financeira' },
            { name: 'Dashboard', description: '📊 Métricas e relatórios' },
        ],
    },
    apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'API Creche - Documentação',
    swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        tryItOutEnabled: true,
    },
}));

app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

/* =========================
   ROTAS DA API
========================= */
const authroutes = require('./routes/auth.routes');
const adminroutes = require('./routes/admin.routes');
const alunoroutes = require('./routes/aluno.routes');
const educadorroutes = require('./routes/educador.routes');
const turmaroutes = require('./routes/turma.routes');
const frequenciaroutes = require('./routes/frequencia.routes');
const pagamentoroutes = require('./routes/pagamento.routes');
const responsavelroutes = require('./routes/responsavel.routes');
const dashboardroutes = require('./routes/dashboard.routes');
const secretarioroutes = require('./routes/secretario.routes');

// 🔥 NOVA ROTA - ADMIN VISUALIZAR EDUCARDORES
const adminEducadoresroutes = require('./routes/admineducadores.routes');

app.use('/api/auth', authroutes);

// 🔥 REGISTRAR A NOVA ROTA ANTES DA ROTA /api/admin
app.use('/api/admin/educadores', adminEducadoresroutes);

// Depois a rota /api/admin (que vai pegar o que sobrar)
app.use('/api/admin', adminroutes);

app.use('/api/alunos', alunoroutes);
app.use('/api/educador', educadorroutes);
app.use('/api/turmas', turmaroutes);
app.use('/api/frequencia', frequenciaroutes);
app.use('/api/pagamentos', pagamentoroutes);
app.use('/api/responsaveis', responsavelroutes);
app.use('/api/dashboard', dashboardroutes);
app.use('/api/secretario', secretarioroutes);

/* =========================
   ROTA DE HEALTH CHECK
========================= */
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'API funcionando!',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage()
    });
});

/* =========================
   404 - ROTA NÃO ENCONTRADA
========================= */
app.use((req, res) => {
    console.log(`❌ Rota não encontrada: ${req.method} ${req.url}`);
    
    if (req.accepts('html')) {
        res.status(404).send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>404 - Página não encontrada</title>
                <style>
                    body { font-family: Arial; padding: 50px; text-align: center; background: #f0f4f8; }
                    .container { background: white; padding: 30px; border-radius: 10px; max-width: 600px; margin: 0 auto; }
                    h1 { color: #e74a3b; font-size: 72px; margin: 0; }
                    .btn { display: inline-block; background: #4e73df; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; margin: 5px; }
                    .btn:hover { background: #2e59d9; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>404</h1>
                    <p style="font-size:20px;color:#666;">❌ Página não encontrada</p>
                    <p>A URL <strong>${req.url}</strong> não existe.</p>
                    <hr>
                    <a href="/" class="btn">🏠 Voltar</a>
                    <a href="/pages/auth/login.html" class="btn">🔐 Login</a>
                    <a href="/pages/admin/dashboard.html" class="btn">📊 Dashboard</a>
                    <a href="/debug-files" class="btn">🔍 Debug</a>
                </div>
            </body>
            </html>
        `);
    } else {
        res.status(404).json({ 
            error: 'Rota não encontrada',
            message: `A rota ${req.method} ${req.url} não existe`
        });
    }
});

/* =========================
   START SERVER
========================= */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`\n🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`\n🌐 FRONTEND:`);
    console.log(`   🔐 Login: http://localhost:${PORT}/pages/auth/login.html`);
    console.log(`   📊 Dashboard: http://localhost:${PORT}/pages/admin/dashboard.html`);
    console.log(`   🔍 Debug: http://localhost:${PORT}/debug-files`);
    console.log(`   🏠 Home: http://localhost:${PORT}/`);
    console.log(`\n📚 DOCUMENTAÇÃO:`);
    console.log(`   📖 Swagger: http://localhost:${PORT}/api-docs`);
    console.log(`   💚 Health: http://localhost:${PORT}/api/health`);
    console.log(`\n📋 ROTAS DA API:`);
    console.log(`   🔐 Auth: /api/auth`);
    console.log(`   👑 Admin: /api/admin`);
    console.log(`   📋 Secretário: /api/secretario`);
    console.log(`   👨‍🏫 Educador: /api/educador`);
    console.log(`   👨‍👩‍👦 Responsável: /api/responsaveis`);
    console.log(`   👶 Alunos: /api/alunos`);
    console.log(`   🏫 Turmas: /api/turmas`);
    console.log(`   📋 Frequência: /api/frequencia`);
    console.log(`   💰 Pagamentos: /api/pagamentos`);
    console.log(`   📊 Dashboard: /api/dashboard\n`);
});