# iara-git-flow

Skill do Claude Code que organiza as modificações pendentes em uma branch (`feat/…`, `fix/…`), em commits no padrão Conventional Commits agrupados por intenção e, quando a mudança pede, num bump de versão com tag anotada (`vX.Y` / `vX.Y.Z`). Ela dispara quando você pede algo como "commita essas mudanças e cria a tag" e também pode ser chamada pelo nome com `/iara-git-flow`. Ela nunca faz push: só mostra os comandos para você rodar.

**Como usar em outro projeto:** copie esta pasta para o `.claude/skills/` do seu projeto e reinicie o Claude Code. Os exemplos e os arquivos proibidos do `reference.md` são os da iara_api: troque-os pelos do seu histórico (`git log --oneline`, `git tag -n`).

## Arquivos

- `SKILL.md`: quando disparar, os passos e as regras de segurança.
- `reference.md`: tipos de commit, nomes de branch, formato de mensagem, tabela de versão e tags, arquivos que nunca entram e exemplos tirados do histórico.
