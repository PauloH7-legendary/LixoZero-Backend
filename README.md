# LixoZero – Backend

## 1. Sobre o projeto

O **LixoZero** é um sistema desenvolvido com o objetivo de auxiliar a Secretaria Municipal de Agricultura e Meio Ambiente de Sítio Novo do Tocantins – TO no gerenciamento de informações relacionadas à coleta de resíduos sólidos e à preservação ambiental.

O backend disponibiliza uma API REST responsável pelo gerenciamento de usuários, denúncias ambientais, contêineres de resíduos e rotas de coleta. Também oferece funcionalidades de autenticação, controle de acesso e recuperação de senha.

## 2. Tecnologias utilizadas

- Node.js
- Express.js
- Prisma ORM 7
- SQLite
- JSON Web Token (JWT)
- bcryptjs
- Postman

## 3. Funcionalidades

- Cadastro e autenticação de usuários.
- Login com geração de token JWT.
- Recuperação e redefinição de senha.
- Controle de acesso por autenticação e perfil de administrador.
- CRUD de usuários.
- CRUD de denúncias ambientais.
- CRUD de contêineres de resíduos.
- CRUD de rotas de coleta.
- Validação de dados e tratamento de erros HTTP.
- Arquivamento de denúncias, preservando seu histórico.

## 4. Pré-requisitos

Para executar o projeto, é necessário ter instalado:

- Node.js.
- npm.
- Visual Studio Code ou outro editor de código.
- Postman para testar os endpoints.

## 5. Instalação e configuração

### 5.1. Clonar o repositório

```bash
git clone https://github.com/PauloH7-legendary/LixoZero-Backend.git
```

Entre na pasta do projeto:

```bash
cd LixoZero-Backend
```

### 5.2. Instalar as dependências

Execute:

```bash
npm install
```

### 5.3. Configurar as variáveis de ambiente

Crie uma cópia do arquivo `.env.example` com o nome `.env`.

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Abra o arquivo `.env` e configure as variáveis:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="sua-chave-secreta-forte"
JWT_EXPIRES_IN="1d"
PASSWORD_RESET_TOKEN_TTL_MINUTES="15"
```

**Importante:** substitua o valor de `JWT_SECRET` por uma chave secreta forte. O arquivo `.env` não deve ser enviado ao GitHub.

## 6. Configuração do banco de dados

O projeto utiliza SQLite como banco de dados, com o gerenciamento das tabelas realizado pelo Prisma ORM.

Para aplicar as migrations em um banco de dados novo, execute:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

Em seguida, gere o Prisma Client:

```bash
npx prisma generate --config prisma7.config.ts
```

As migrations ficam armazenadas em:

```text
prisma/migrations/
```

## 7. Executar a aplicação

Para iniciar o servidor em modo de desenvolvimento:

```bash
