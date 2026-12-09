# TCC Idosos

Aplicativo para registrar medidas de saúde de pessoas idosas, consultar os registros anteriores e visualizar uma estimativa baseada em uma rede Bayesiana. O projeto foi desenvolvido como trabalho acadêmico e funciona com um aplicativo Expo/React Native, uma API PHP e um banco de dados MySQL.

> **Importante:** os resultados são estimativas para fins informativos e acadêmicos. Não são diagnóstico, não substituem avaliação profissional e não devem ser usados para decidir ou adiar um atendimento. Em caso de urgência, procure um serviço de saúde.

## Para que serve

O app permite que uma pessoa idosa ou um cuidador:

- registre sinais vitais e algumas condições de saúde;
- calcule uma estimativa do estado clínico geral, vulnerabilidade clínica e necessidade de avaliação médica;
- salve cada preenchimento e consulte os registros no histórico;
- acesse a interface em um navegador ou em um celular usando o Expo Go.

As medidas e condições são opcionais: deixe sem preencher o que não foi medido ou que não souber. A análise utiliza os dados disponíveis; informações ausentes não são tratadas como normais.

## Funcionalidades

- Cadastro e login com CPF e senha.
- Dois tipos de conta: **idoso** e **cuidador**.
- O idoso pode preencher e consultar os próprios registros.
- O cuidador pode criar perfis de idosos ou vincular um idoso já cadastrado. Para vincular um perfil existente, é necessário informar o CPF e a senha do idoso.
- Formulário de medidas:
  - temperatura;
  - pressão arterial;
  - frequência cardíaca;
  - frequência respiratória;
  - saturação de oxigênio;
  - glicemia.
- Registro opcional de hipertensão arterial, insuficiência cardíaca e diabetes mellitus.
- Resultado da inferência Bayesiana e histórico dos preenchimentos.
- Tema claro e escuro e uma tela de ajuda com exemplos de preenchimento.

## Como usar

1. Abra o app e escolha **Criar conta** ou **Entrar**.
2. No cadastro, escolha se a conta será de **Idoso** ou **Cuidador**. Informe nome, CPF e senha. O CPF deve ser único.
3. Na conta de cuidador, use **Adicionar idoso**:
   - **Criar:** cria um novo perfil de idoso associado ao cuidador;
   - **Adicionar:** vincula um perfil existente; informe o CPF e a senha desse idoso.
4. Se for cuidador, selecione o idoso correto antes de preencher. Se for idoso, o formulário já usa a própria conta.
5. Informe as medidas disponíveis. Exemplos de formato:
   - temperatura: `36,8`;
   - pressão: `120/80`;
   - frequência cardíaca: `72`;
   - frequência respiratória: `18`;
   - saturação: `97`;
   - glicemia: `95`.
6. Marque **Sim** ou **Não** para cada condição clínica conhecida. Se não souber, deixe sem resposta.
7. Toque em **Enviar respostas** para calcular e salvar o registro.
8. Use **Histórico** para consultar registros anteriores. O cuidador vê o histórico do idoso selecionado.

Confira sempre se selecionou a pessoa correta antes de enviar. Os exemplos são apenas formatos; informe os valores medidos pela pessoa.

## Tecnologias e estrutura

- **Aplicativo:** React Native com Expo; navegação por React Navigation.
- **API:** PHP, com respostas JSON.
- **Banco de dados:** MySQL/MariaDB.
- **Inferência:** biblioteca `bayesjs`; as probabilidades e regras estão em `app/src/saude/inferenciaBayesiana.js`.
- **Autenticação:** CPF e senha; a API retorna um token para as chamadas autenticadas.

Principais diretórios:

```text
app/
  src/screens/       Telas de início, login, cadastro, avaliação, histórico e ajuda
  src/saude/         Cálculo da inferência Bayesiana
  src/api.js         Comunicação do app com a API
  src/config.js      Endereço base da API
backend-php/
  auth/              Cadastro, login e listagem de idosos
  saude/             Criação e consulta de respostas de saúde
  config/            Banco de dados, autenticação e utilitários
database/
  schema.sql         Estrutura completa para uma instalação nova
  migrations/        Migrações para instalações antigas
```

## Requisitos

- Windows com XAMPP (Apache, MySQL e PHP).
- Node.js LTS e npm.
- Expo Go no celular, se quiser testar no aparelho.
- Conexão com a mesma rede local para testar no celular usando a API hospedada no computador.

## Instalação em um computador novo

1. Baixe ou clone o repositório dentro da pasta `htdocs` do XAMPP. O caminho esperado neste guia é:

   ```text
   C:\xampp\htdocs\tcc-idosos
   ```

   Se a pasta tiver outro nome, ajuste também a URL da API no passo 5.

   Para clonar pelo PowerShell:

   ```powershell
   cd C:\xampp\htdocs
   git clone https://github.com/mathhzin/TCC.git tcc-idosos
   ```

2. Abra o painel do XAMPP e inicie **Apache** e **MySQL**.

3. Crie o banco de dados:
   - Acesse [http://localhost/phpmyadmin](http://localhost/phpmyadmin).
   - Selecione **Importar**, escolha `database/schema.sql` deste repositório e confirme.
   - O script cria o banco `tcc_idosos` e as tabelas necessárias para uma instalação nova.

4. Confira as credenciais do MySQL em `backend-php/config/config.php`. Por padrão, o projeto usa host `localhost`, banco `tcc_idosos`, usuário `root` e senha vazia, valores comuns do XAMPP. Se você configurou outra senha ou usuário, ajuste `DB_USER` e `DB_PASS`.

5. Confira o endereço da API em `app/src/config.js`:

   ```js
   export const API_URL = 'http://localhost/tcc-idosos/backend-php';
   ```

   Para o caminho esperado no passo 1, deixe esse valor como está. Caso tenha colocado o projeto em outra pasta dentro de `htdocs`, troque `tcc-idosos` pelo nome dessa pasta.

6. Instale as dependências e inicie o app:

   ```powershell
   cd C:\xampp\htdocs\tcc-idosos\app
   npm ci
   npx expo start
   ```

   Para abrir no navegador, pressione `w` no terminal ou execute `npx expo start --web`. Para testar no celular com Expo Go, escaneie o QR code mostrado pelo Expo.

## Testar pelo celular ou por outro computador

`localhost` sempre aponta para o próprio dispositivo. Se o app estiver no celular ou em outro computador, ele não encontrará o XAMPP usando `localhost`.

1. Deixe Apache e MySQL iniciados no computador que está hospedando o projeto.
2. Descubra o endereço IPv4 desse computador na rede local (no Windows, execute `ipconfig` e procure o endereço IPv4 da conexão ativa).
3. No arquivo `app/src/config.js`, use o IP do computador com XAMPP, por exemplo:

   ```js
   export const API_URL = 'http://192.168.1.25/tcc-idosos/backend-php';
   ```

   Substitua `192.168.1.25` pelo endereço real. O celular/computador que roda o app e o servidor devem estar na mesma rede. Se necessário, permita conexões do Apache na rede privada pelo Firewall do Windows.
4. Reinicie o Expo para carregar a alteração. O celular não deve usar `localhost` para acessar a API.

## Verificação rápida

- Abra `http://localhost/tcc-idosos/backend-php/` no computador com XAMPP. A API deve responder com um JSON contendo `"status":"ok"`.
- Se estiver usando o IP da rede, teste também `http://IP-DO-COMPUTADOR/tcc-idosos/backend-php/` no navegador do outro dispositivo.
- Se a API abrir, mas as operações de login/cadastro falharem, confira se o banco `tcc_idosos` foi criado e se as credenciais em `backend-php/config/config.php` estão corretas.

## Banco já existente

`database/schema.sql` é para criar a estrutura completa em uma instalação nova. `database/migrations/respostas_saude.sql` é uma migração para bancos antigos que ainda não têm as colunas de respostas de saúde. Faça backup antes de alterar um banco existente e não importe essa migração depois do `schema.sql`, pois as colunas já são criadas pelo esquema principal.

## Solução de problemas

- **O app não consegue acessar a API:** confirme que o Apache está iniciado, confira `API_URL` e teste o endereço da API no navegador. No celular, use o IP local do computador, não `localhost`.
- **O endereço da API não abre:** confira se o projeto está dentro de `htdocs` e se o caminho termina em `/backend-php`.
- **Erro ao conectar ao banco:** confirme que o MySQL está iniciado, que o esquema foi importado e que `DB_HOST`, `DB_NAME`, `DB_USER` e `DB_PASS` correspondem à configuração local.
- **CPF já cadastrado:** cada conta deve usar um CPF diferente. Se o idoso já possui uma conta, o cuidador deve usar a opção de vincular perfil existente em vez de criar outra conta.
- **O Expo não carrega as dependências:** execute `npm ci` dentro da pasta `app` e inicie novamente com `npx expo start`.
- **Alterou o endereço da API:** encerre e inicie novamente o Expo para carregar a configuração atualizada.

## Privacidade e segurança

O banco armazena dados de identificação, credenciais protegidas por hash e registros de saúde. Use dados de teste quando possível e limite o acesso ao computador e ao banco. O projeto é destinado a desenvolvimento e uso acadêmico local; antes de disponibilizá-lo em uma rede pública, configure uma chave JWT própria e segura, credenciais restritas do banco, HTTPS, backups e controles de acesso apropriados. Não publique senhas ou dados reais de usuários.
