# Ecommerce Admin – MongoDB + Redis

Aplicação desenvolvida para fins acadêmicos, simulando o **painel administrativo** de um e-commerce de roupas.

Ela demonstra o uso conjunto de:

- **MongoDB** – banco de dados principal (dados persistentes de produtos)
- **Redis** – armazenamento em memória para:
  - **sessão de trabalho do admin** (lista de produtos recentemente manipulados)
  - **controle de estoque em tempo real**

A aplicação é dividida em:

- `backend/` – API Node.js (Express) com MongoDB + Redis
- `frontend/` – Painel React (Vite) consumindo a API

---

## 🧱 Arquitetura geral

### Backend (Node + Express)

- Expõe a API REST em `http://localhost:4000/api`
- Usa **MongoDB Atlas**
- Usa **Redis** para:
  - sessão
  - controle de estoque em tempo real

### Frontend (React + Vite)

- Dashboard com dois painéis:
  - **Cadastro & movimentação**
  - **Consulta de estoque**
- Interface moderna profissional
- Filtros dinâmicos e busca avançada

---

## ⚙️ Como rodar o Backend

### 1. Acessar a pasta

```bash
cd backend
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Criar arquivo `.env`

```env
PORT=4000
MONGODB_URI=mongodb+srv://vinicius_ecommerce:<db_password>@ecommercedb.g73j5uj.mongodb.net/?appName=ecommercedb
REDIS_URL=redis://localhost:6379
```

Troque `<db_password>` pela sua senha do MongoDB.

### 4. Iniciar servidor

```bash
npm run dev
```

A API ficará disponível em:

```
http://localhost:4000/api
```

---

## 🎨 Como rodar o Frontend

### 1. Acessar a pasta

```bash
cd frontend
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Verificar arquivo `src/api.js`

```js
baseURL: "http://localhost:4000/api"
```

### 4. Rodar o frontend

```bash
npm run dev
```

A aplicação abrirá em:

```
http://localhost:5173
```

---

## 🔧 Tecnologias utilizadas

- **MongoDB Atlas** – banco principal
- **Redis** – sessão + controle de estoque
- **Node.js + Express**
- **React + Vite**
- **Axios**
- **Zod** (validação)
- **Tailwind-like CSS (custom)**

---

## 🧪 Testando a aplicação

### 1. Criar produto
- Vá em **Cadastro & movimentação**
- Preencha os campos: nome, categoria, tamanho, cor, SKU, preço, estoque etc.
- Clique em **Cadastrar**

### 2. Sessão (Redis)
- Após criar/editar/decrementar:
  - produto aparece automaticamente na lista “Produtos da sessão”
  - lista é apagada depois de **30 segundos**
  - Redis mantém por **60s**

### 3. Consulta de estoque
- Vá para **Consulta de estoque**
- Use filtros:
  - nome
  - categoria
  - tamanho
  - cor
  - gênero
  - SKU
  - ativo/inativo
- A cada mudança, o frontend chama:
  ```
  GET /products/no-cache?...filtros...
  ```

### 4. Diminuir estoque
- Clicar no botão “-1”
- Redis atualiza primeiro (operação atômica)
- Mongo é sincronizado logo após

---

## 📦 Estrutura geral do projeto

```
ecommerce-admin/
  backend/
    src/
      routes/
      models/
      config/
  frontend/
    src/
      components/
      api.js
      App.jsx
  README.md
```

---

## 📚 Explicação para trabalho acadêmico

### MongoDB → Fonte de verdade
- Armazena todos os produtos de forma permanente
- Ideal para catálogo de roupas (campos opcionais, flexíveis)

### Redis → Sessão + Estoque
- Extremamente rápido (armazenamento em memória)
- Usado para:
  - operações frequentes e rápidas
  - decremento de estoque seguro
  - visão temporária da sessão (produtos recentes)

### Divisão de painéis
- **Cadastro & movimentação** → trabalho rápido, sessão temporária
- **Consulta de estoque** → visão completa e definitiva (Mongo)

---

## ✔ Sistema completo e funcional!

Seu projeto agora demonstra claramente:
- integração MongoDB + Redis
- cache + persistência
- visão rápida + visão analítica
- uma interface profissional e intuitiva

Pronto para apresentação, documentação ou publicação.

---