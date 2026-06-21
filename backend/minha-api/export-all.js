const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');

// 🔥 SUA URI DO MONGODB ATLAS
const MONGO_URI = 'mongodb+srv://brunokiarenjesus_db_user:7oTUwCeeOcCTiKus@cre.d2nrgyu.mongodb.net/crechesystemfullstack?retryWrites=true&w=majority&appName=cre';

// O nome do banco está na URI: "crechesystemfullstack"
const DB_NAME = 'crechesystemfullstack';
const OUTPUT_DIR = './backup_completo';

async function exportAllCollections() {
    // ⭐ REMOVIDAS as opções obsoletas
    const client = new MongoClient(MONGO_URI);
    
    try {
        console.log('🔄 Conectando ao MongoDB Atlas...');
        console.log('📡 Aguardando conexão...');
        
        await client.connect();
        console.log('✅ Conectado ao MongoDB Atlas com sucesso!\n');
        
        const db = client.db(DB_NAME);
        
        // Listar todas as coleções
        const collections = await db.listCollections().toArray();
        
        if (collections.length === 0) {
            console.log('⚠️ Nenhuma coleção encontrada no banco:', DB_NAME);
            console.log('📌 Verifique se o nome do banco está correto.');
            console.log('📌 Tentando listar bancos disponíveis...');
            
            // Listar bancos para diagnóstico
            const adminDb = client.db('admin');
            const dbs = await adminDb.admin().listDatabases();
            console.log('\n📊 Bancos disponíveis no Atlas:');
            dbs.databases.forEach(db => {
                console.log(`  - ${db.name}`);
            });
            return;
        }
        
        console.log(`📦 Encontradas ${collections.length} coleções:\n`);
        
        // Criar pasta de saída
        if (!fs.existsSync(OUTPUT_DIR)) {
            fs.mkdirSync(OUTPUT_DIR, { recursive: true });
        }
        
        let totalDocuments = 0;
        const stats = {};
        
        // Exportar cada coleção
        for (const collectionInfo of collections) {
            const collectionName = collectionInfo.name;
            console.log(`  📁 Exportando: ${collectionName}`);
            
            const collection = db.collection(collectionName);
            const count = await collection.countDocuments();
            
            // Exportar dados
            const data = await collection.find({}).toArray();
            
            const filePath = path.join(OUTPUT_DIR, `${collectionName}.json`);
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
            
            console.log(`    ✅ ${data.length} documentos exportados`);
            totalDocuments += data.length;
            stats[collectionName] = data.length;
        }
        
        console.log('\n' + '='.repeat(60));
        console.log(`✅ EXPORTAÇÃO CONCLUÍDA!`);
        console.log(`📊 Total: ${totalDocuments} documentos exportados`);
        console.log(`📁 Pasta: ${OUTPUT_DIR}`);
        console.log('='.repeat(60));
        
        // Criar um arquivo de resumo
        const summaryPath = path.join(OUTPUT_DIR, '_summary.txt');
        const summary = `
RESUMO DA EXPORTAÇÃO
====================
Banco de dados: ${DB_NAME}
Data: ${new Date().toLocaleString()}
Total de coleções: ${collections.length}
Total de documentos: ${totalDocuments}

Detalhes por coleção:
${Object.entries(stats).map(([name, count]) => `  - ${name}: ${count} documentos`).join('\n')}
`;
        fs.writeFileSync(summaryPath, summary);
        console.log(`\n📄 Resumo salvo em: ${summaryPath}`);
        
        // Listar os arquivos criados
        console.log('\n📋 Arquivos criados:');
        const files = fs.readdirSync(OUTPUT_DIR);
        files.forEach(file => {
            if (file !== '_summary.txt') {
                const statsFile = fs.statSync(path.join(OUTPUT_DIR, file));
                const sizeKB = (statsFile.size / 1024).toFixed(2);
                console.log(`  - ${file} (${sizeKB} KB)`);
            }
        });
        
    } catch (error) {
        console.error('\n❌ ERRO:', error.message);
        
        if (error.message.includes('Authentication failed')) {
            console.log('\n🔑 Erro de autenticação:');
            console.log('  • Verifique se o usuário e senha estão corretos');
            console.log('  • Verifique se o usuário tem permissão de leitura');
        } else if (error.message.includes('timed out')) {
            console.log('\n🌐 Erro de conexão:');
            console.log('  • Verifique sua conexão com a internet');
            console.log('  • Verifique se o IP está liberado no MongoDB Atlas');
            console.log('  • Acesse MongoDB Atlas > Network Access > Add IP Address');
        } else if (error.message.includes('not found')) {
            console.log('\n❓ Banco de dados não encontrado:');
            console.log('  • Verifique se o nome do banco está correto');
            console.log('  • O banco pode estar vazio');
        }
        
        console.log('\n🔍 Detalhes completos do erro:');
        console.log(error);
    } finally {
        await client.close();
        console.log('\n🔌 Conexão fechada.');
    }
}

// Executar
console.log('🚀 INICIANDO EXPORTAÇÃO DO MONGODB ATLAS...\n');
exportAllCollections();