import { criarAplicacao } from './composition/criar-aplicacao.js';

const porta = Number(process.env.PORT ?? '3000');
const aplicacao = await criarAplicacao();
const servidor = aplicacao.app.listen(porta, '0.0.0.0', () => {
  console.log(`MeuControle API disponível na porta ${porta}`);
});

async function encerrar(): Promise<void> {
  await aplicacao.encerrarServidor(servidor);
  process.exit(0);
}

process.on('SIGINT', () => void encerrar());
process.on('SIGTERM', () => void encerrar());
