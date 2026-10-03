import { hashPassword } from '../src/auth/password';

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];

  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer);
  }

  return Buffer.concat(chunks).toString('utf8').replace(/\r?\n$/, '');
}

async function main() {
  if (process.stdin.isTTY) {
    console.error('Digite a senha e pressione Ctrl+D:');
  }

  const password = await readStdin();

  if (password.length < 12) {
    console.error('A senha precisa ter pelo menos 12 caracteres.');
    process.exit(1);
  }

  console.log(await hashPassword(password));
}

void main();
