/**
 * Cadastra os membros do laboratório a partir das respostas do formulário
 * "Cadastro - Laboratório IARA++" (CSV exportado do Google Forms).
 *
 *   npm run db:seed                      usa o CSV padrão na raiz do projeto
 *   npm run db:seed -- caminho/outro.csv usa outro arquivo
 *
 * Idempotente: rodar de novo atualiza os registros em vez de duplicar
 * (membros são casados pelo nome, pesquisas pelo título).
 *
 * O que vai para o banco, por coluna do CSV:
 *   Nome               → Member.name (espaços aparados; nome TODO EM MAIÚSCULAS vira "Nome Próprio")
 *   Tipo de Orientação → Member.academicLevel (IC/PDPD e PGC → Graduação; Mestrado; Doutorado)
 *   RA/CPF             → Member.entryYear, só o ano de ingresso embutido no RA da UFABC
 *                        (ex.: 11202621127 → 2026). O RA e o CPF em si NÃO são gravados.
 *   Link Lattes        → Member.lattes, quando for uma URL http(s) válida
 *   Tema de pesquisa   → Research (uma por tema distinto) + vínculo MemberResearch
 *   Orientador         → Member + Coordinator (position "Orientador")
 * "Carimbo de data/hora" e "Tarefa" não têm campo no banco e são ignorados.
 */
import 'dotenv/config';

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../src/generated/prisma/client';

const DEFAULT_CSV = 'Cadastro - Laboratório IARA++ (respostas) - Respostas ao formulário 1.csv';

const COL = {
  nome: 'Nome',
  ra: 'RA/CPF',
  orientador: 'Orientador',
  tipo: 'Tipo de Orientação',
  tema: 'Tema de pesquisa',
  lattes: 'Link Lattes',
} as const;

/* mesmos valores do select do painel administrativo (admin/admin.js) */
const NIVEL_POR_TIPO: Record<string, string> = {
  'ic/pdpd': 'Graduação',
  pgc: 'Graduação',
  mestrado: 'Mestrado',
  doutorado: 'Doutorado',
};

/* temas que não identificam uma pesquisa */
const TEMAS_VAZIOS = new Set(['', '?', 'ainda nao decidido', 'a definir']);

// ---------- CSV (RFC 4180: aspas, vírgulas e quebras de linha dentro de campos) ----------

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }

  return rows.filter((r) => r.some((v) => v.trim()));
}

function readRows(path: string): Record<string, string>[] {
  const [header, ...lines] = parseCsv(readFileSync(path, 'utf8').replace(/^﻿/, ''));
  const missing = Object.values(COL).filter((c) => !header.includes(c));
  if (missing.length) {
    throw new Error(`Colunas ausentes no CSV: ${missing.join(', ')}`);
  }
  return lines.map((cells) => Object.fromEntries(header.map((h, i) => [h, (cells[i] ?? '').trim()])));
}

// ---------- normalização ----------

const espacos = (s: string) => s.replace(/\s+/g, ' ').trim();
const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const PARTICULAS = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
function normalizarNome(nome: string): string {
  const n = espacos(nome);
  if (n !== n.toUpperCase()) return n;
  return n
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && PARTICULAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function normalizarLattes(link: string): string | null {
  const v = link.trim().replace(/#$/, '');
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null;
  } catch {
    return null; // "Não tenho", vazio etc.
  }
}

/* RA da UFABC: 2 dígitos do curso + ano de ingresso + ... (ex.: 11 2026 21127).
   O campo também traz CPFs; só aceitamos o ano se ele for plausível. */
function anoDoRa(raCpf: string): number | null {
  const ano = Number(/^\d{2}(20\d{2})\d{3,}/.exec(raCpf.trim())?.[1]);
  return ano >= 2006 && ano <= new Date().getFullYear() + 1 ? ano : null;
}

function normalizarTema(tema: string): string | null {
  const t = espacos(tema).replace(/\.+$/, '');
  return TEMAS_VAZIOS.has(semAcento(t)) ? null : t.charAt(0).toUpperCase() + t.slice(1);
}

// ---------- seed ----------

async function main() {
  const csvPath = resolve(process.argv[2] ?? DEFAULT_CSV);
  const rows = readRows(csvPath);

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    /* títulos agrupados sem diferenciar maiúsculas e acentos ("IA aplicada" = "IA Aplicada") */
    const pesquisaPorChave = new Map<string, number>();
    async function pesquisaId(titulo: string): Promise<number> {
      const chave = semAcento(titulo);
      const cached = pesquisaPorChave.get(chave);
      if (cached) return cached;
      const existentes = await prisma.research.findMany();
      const achada = existentes.find((r) => semAcento(r.title) === chave);
      const id = achada?.id ?? (await prisma.research.create({ data: { title: titulo } })).id;
      pesquisaPorChave.set(chave, id);
      return id;
    }

    async function upsertMembro(data: {
      name: string;
      academicLevel?: string | null;
      entryYear?: number | null;
      lattes?: string | null;
    }) {
      const existente = await prisma.member.findFirst({ where: { name: data.name } });
      return existente
        ? prisma.member.update({ where: { id: existente.id }, data })
        : prisma.member.create({ data });
    }

    const orientandos = new Map<string, number>();
    let membros = 0;
    const ignorados: string[] = [];

    for (const r of rows) {
      const name = normalizarNome(r[COL.nome]);
      if (!name) { ignorados.push('(linha sem nome)'); continue; }

      const academicLevel = NIVEL_POR_TIPO[r[COL.tipo].toLowerCase()] ?? (r[COL.tipo] || null);
      const membro = await upsertMembro({
        name,
        academicLevel,
        entryYear: anoDoRa(r[COL.ra]),
        lattes: normalizarLattes(r[COL.lattes]),
      });
      membros++;

      /* o tema do formulário substitui os vínculos de pesquisa do membro */
      const tema = normalizarTema(r[COL.tema]);
      await prisma.memberResearch.deleteMany({ where: { memberId: membro.id } });
      if (tema) {
        await prisma.memberResearch.create({
          data: { memberId: membro.id, researchId: await pesquisaId(tema) },
        });
      }

      const orientador = normalizarNome(r[COL.orientador]);
      if (orientador) orientandos.set(orientador, (orientandos.get(orientador) ?? 0) + 1);
    }

    for (const [name, total] of orientandos) {
      const membro = await upsertMembro({ name });
      const description = `Orienta ${total} ${total === 1 ? 'membro' : 'membros'} do laboratório.`;
      await prisma.coordinator.upsert({
        where: { memberId: membro.id },
        create: { memberId: membro.id, position: 'Orientador', description },
        update: { description },
      });
    }

    const [m, c, p] = await Promise.all([
      prisma.member.count(),
      prisma.coordinator.count(),
      prisma.research.count(),
    ]);
    console.log(`✅ Seed concluído a partir de ${csvPath}`);
    console.log(`   ${membros} linhas do CSV processadas${ignorados.length ? `, ${ignorados.length} ignoradas` : ''}`);
    console.log(`   No banco: ${m} membros, ${c} orientadores (coordenação), ${p} pesquisas`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('❌ Falha no seed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
