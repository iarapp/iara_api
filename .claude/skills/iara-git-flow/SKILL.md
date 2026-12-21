---
name: iara-git-flow
description: Organiza as modificações pendentes da iara_api em branch, commits e tag de versão seguindo o padrão do repositório — branch feat/ ou fix/ a partir da main, Conventional Commits em inglês agrupados por intenção, bump do package.json e tag vX.Y / vX.Y.Z anotada em português. Use quando pedirem para commitar, versionar, "fechar uma versão", criar branch ou tag das mudanças feitas na API do IARA. Não faz push, merge, rebase nem reset.
allowed-tools: Read, Grep, Glob, Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git show:*), Bash(git tag:*), Bash(git branch:*), Bash(git switch:*), Bash(git add:*), Bash(git commit:*), Bash(git describe:*), Bash(git rev-parse:*), Bash(git config --get:*), Bash(npm version:*), Bash(npm test), Bash(npm run build)
---

# Branch, commits e tag na iara_api

Transforma o que está pendente no working tree em uma branch com commits limpos e, quando couber, uma tag de versão. As regras de nomeação, os exemplos tirados do histórico e a tabela de decisão de versão estão em [reference.md](reference.md): leia antes de nomear qualquer coisa.

## Passos

1. **Levantar o estado.** Rode `git status --short`, `git diff`, `git diff --staged`, `git branch --show-current`, `git describe --tags --abbrev=0` e `git log --oneline -10`. Leia o diff inteiro: a mensagem do commit tem de descrever o que o código faz, não o nome dos arquivos.
2. **Barrar arquivos sensíveis.** Nunca adicione `.env`, `.env.*` (exceto `.env.example`), `*.csv`, `dist/`, `node_modules/` ou `.temp/`. Se algum deles aparecer como não rastreado, avise e sugira incluí-lo no `.gitignore`. Leia todo arquivo não rastreado antes de adicioná-lo.
3. **Agrupar por intenção.** Separe as mudanças em grupos que façam sentido sozinhos (ex.: infraestrutura Docker ≠ correção de endpoint ≠ documentação). Cada grupo vira um commit. Mostre os grupos a quem pediu antes de commitar se houver mais de um ou se a divisão não for óbvia.
4. **Branch.** Se estiver na `main`, crie a branch com `git switch -c <tipo>/<slug>` a partir dela. Se já estiver numa branch de trabalho, compatível com as mudanças, continue nela. Nunca commite direto na `main`.
5. **Identidade.** `git config --get user.email`. Se estiver vazio, pare e peça a identidade a quem pediu: não invente nem configure sozinho.
6. **Commits.** Para cada grupo: `git add <arquivos explícitos>` (nunca `git add .` ou `-A`), confira com `git diff --staged --stat` e commite com mensagem em heredoc no formato do reference.md, terminando com a linha de co-autoria do Claude.
7. **Versão e tag.** Decida o bump pela tabela do reference.md. Se houver bump: `npm version <x.y.z> --no-git-tag-version`, rode `npm test` e `npm run build`, inclua `package.json` e `package-lock.json` no último commit (ou num commit `chore: bump version to x.y.z`) e crie a tag anotada nesse commit. Se não houver bump, não crie tag.
8. **Relatório.** Mostre `git log --oneline --decorate <base>..HEAD`, a tag criada e o que ficou de fora (e por quê). Termine sugerindo os comandos de push (`git push -u origin <branch>` e `git push origin <tag>`) sem executá-los.

## Regras que não podem ser quebradas

- Não rode `git push`, `merge`, `rebase`, `reset`, `checkout -- <arquivo>`, `clean`, `stash drop`, nem `commit --amend` ou `tag -f` em algo que já esteja no remoto.
- Não altere `git config`.
- Tag já existente não é sobrescrita: escolha a próxima versão livre ou pergunte.
- Se `npm test` ou `npm run build` falhar, não crie a tag: mostre o erro e pare.
