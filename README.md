# BillingHub 💳

O **BillingHub** é um sistema monorepo para gestão de assinaturas SaaS e conciliação assíncrona de faturas. A aplicação é composta por uma API REST isolada e um painel web que consome os dados financeiros em tempo real.

O foco do projeto está na divisão clara de responsabilidades, integridade de dados durante transações financeiras e no tratamento de fluxos assíncronos comuns em gateways de pagamento.

---

## 🛠️ Tecnologias Utilizadas

### Backend
- **Ambiente:** Node.js com TypeScript 6 (Strict mode).
- **Framework:** Express.
- **Banco de Dados:** PostgreSQL 17 rodando via Docker Compose.
- **Acesso a Dados:** Prisma ORM com `@prisma/adapter-pg` para reutilização de instâncias e gerenciamento de conexões.

### Frontend
- **Framework:** Next.js 15 (App Router / Client Components).
- **Estilização:** Tailwind CSS v4 utilizando a especificação de importação única.
- **Compilador:** Turbopack para otimização do ambiente de desenvolvimento.

---

## 🏗️ Funcionamento Técnico e Regras de Negócio

### 1. Transações Atômicas no Banco de Dados
O fluxo de contratação de planos utiliza o conceito de transação (`prisma.$transaction`). Quando um novo cliente realiza o checkout, o sistema garante que o cadastro do usuário, o vínculo com o contrato (`Subscription`) e a emissão da primeira cobrança (`Invoice`) ocorram em uma única operação. Se houver qualquer falha de rede ou de infraestrutura, um rollback automático é executado, impedindo a criação de registros incompletos ou faturas sem usuário.

### 2. Conciliação por Webhook
A API disponibiliza o endpoint `POST /api/webhooks/payment` para simular as notificações enviadas por gateways de pagamento (como Stripe ou Asaas). Quando o webhook recebe a confirmação de sucesso, o sistema localiza a cobrança correspondente, atualiza o status para `PAID`, injeta a forma de pagamento (`PIX`) e registra o carimbo de data e hora da liquidação.

### 3. Prevenção contra Cobranças Duplicadas
O serviço de checkout realiza uma validação defensiva antes de criar novos contratos. Se o e-mail informado já possuir uma assinatura ativa (`ACTIVE`) ou em atraso (`PAST_DUE`), a API bloqueia a operação e retorna o status HTTP `409 Conflict`, evitando faturamentos repetidos na mesma conta.

### 4. Sincronização de Painel e Persistência
Para contornar a perda de estado do React ao atualizar a página (`F5`), o frontend sincroniza o e-mail do cliente no `localStorage` após a identificação ou checkout. O ciclo de vida do componente (`useEffect`) detecta esse dado ao recarregar a tela, dispara uma consulta automática na API e reconstrói o painel com o histórico financeiro atualizado.

---

## 🚀 Como Executar o Projeto Localmente

### 1. Subir a Infraestrutura
```bash
# Clone o repositório
git clone https://github.com/OliveiraPauloC/billing-hub.git
cd billing-hub

# Inicie o PostgreSQL no Docker
docker-compose up -d
```

### 2. Configurar o Backend
```bash
cd backend
npm install

# Aplique as tabelas no banco de dados
npx prisma migrate dev

# Popule o banco com os planos padrão (Seed)
npx prisma db seed

# Inicie o servidor
npm run dev
```
*A API estará ativa em `http://localhost:3001`.*

### 3. Configurar o Frontend
```bash
cd ../frontend
npm install

# Inicie o Next.js com Turbopack
npm run dev
```
*O painel web estará ativo em `http://localhost:3000`.*

---

## 📡 Arquivo de Testes de Integração

Na raiz do diretório `backend/` há o arquivo `api.http`. Caso possua a extensão **REST Client** instalada no VS Code, você pode usá-lo para disparar as requisições de teste em sequência:

1. `GET /api/health` -> Valida a comunicação da API com o banco de dados.
2. `POST /api/subscriptions/checkout` -> Simula a contratação do plano.
3. `POST /api/webhooks/payment` -> Simula a liquidação da fatura via gateway.
4. `GET /api/users/:email/dashboard` -> Recupera todo o payload do usuário para o painel.
