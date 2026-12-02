# Roblox Audio Manager

Painel local para enviar MP3 em sequência usando a Roblox Open Cloud Assets API.

## Requisitos
- Node.js 20 ou superior
- API Key criada no Roblox Creator Hub com permissão de Assets (Read & Write)
- User ID da conta proprietária dos uploads

## Como iniciar
1. Extraia o ZIP.
2. Abra um terminal nesta pasta.
3. Execute `npm install`.
4. Execute `npm start`.
5. Abra `http://127.0.0.1:3000` no navegador.

## Segurança
- O servidor escuta somente em 127.0.0.1.
- A chave é digitada no navegador e enviada apenas ao servidor local por requisição; não é salva em arquivo nem em localStorage.
- Não exponha este servidor à internet nem compartilhe sua API Key.
- Revogue a chave no Creator Hub se suspeitar que foi exposta.

## Limites
A API oficial limita áudio a MP3/OGG/WAV/FLAC, até 20 MB e 7 minutos. A documentação atual informa cotas mensais de 100 uploads para usuários verificados e 10 para não verificados. O painel processa os arquivos em sequência usando uma única conta; não faz rotação entre contas.
A conclusão da operação de upload não significa que a moderação aprovou o áudio. Consulte o Creator Dashboard para o resultado da moderação.

Documentação:
https://create.roblox.com/docs/cloud/guides/usage-assets
