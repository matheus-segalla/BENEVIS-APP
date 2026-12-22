# Auditoria de Refatoração — Sistema Benevis (Constro Shop Manager)

> **Escopo:** Diagnóstico estático completo do repositório sem alteração, movimentação ou exclusão de nenhum arquivo de código.  
> **Base analisada:** Branch `main` (`HEAD` em `bd59f6a`), incluindo estado atual do working tree.

---

## 1. Mapeamento Real do Repositório

### 1.1 Stack Exata e Versões Principais

| Camada | Tecnologia / Biblioteca | Versão (`package.json` / `package.electron.json`) | Observações |
| :--- | :--- | :--- | :--- |
| **Core UI** | React / React DOM | `^18.3.1` | SPA client-side |
| **Linguagem** | TypeScript | `^5.5.3` | Modo estrito desativado (`strict: false`) |
| **Bundler / Dev** | Vite + `@vitejs/plugin-react-swc` | `^5.4.1` / `^3.5.0` | Porta `8080`, alias `@/* -> ./src/*` |
| **Roteamento** | `react-router-dom` | `^6.26.2` | `BrowserRouter` |
| **Estado Remoto** | `@tanstack/react-query` | `^5.75.5` | Coexiste com Context API customizado (`DataProvider`) |
| **Backend / BaaS** | `@supabase/supabase-js` | `^2.51.0` | PostgREST `12.2.3`, Auth + Postgres + RPCs |
| **Estilização / UI** | Tailwind CSS + shadcn/ui + Radix UI | `^3.4.11` | `lucide-react` `^0.462.0`, `sonner` `^1.5.0` |
| **Formulários / Validação** | `react-hook-form` + `zod` + `@hookform/resolvers` | `^7.53.0` / `^3.23.8` / `^3.9.0` | Validação parcial entre módulos |
| **Gráficos / Datas / PDF** | `recharts`, `date-fns`, `html2pdf.js` | `^2.12.7` / `^3.6.0` / `^0.10.3` | `react-to-print` (`^3.1.0`) instalada mas não usada |
| **Desktop (Electron)** | `electron` / `electron-builder` | `^36.0.1` (`package.json`) vs `^28.2.0` + `^24.9.1` (`package.electron.json`) | `electron-build.cjs` faz merge temporário em `package.json` |
| **Qualidade / Origem** | ESLint + `typescript-eslint`, `lovable-tagger` | `^9.9.0` / `^8.0.1` / `^1.1.7` | Dois lockfiles (`package-lock.json` e `bun.lockb`); **zero testes automatizados** |

**Estado atual do working tree (Git):**
- Commit `HEAD`: `bd59f6a` (*Fix budget to order conversion*).
- Arquivos modificados localmente (não commitados): `package-lock.json`, `src/hooks/useAuth.tsx`, `src/hooks/useInitialLoad.ts`, `src/hooks/accounts/useAccountsPage.ts`, `src/hooks/dashboard/useReceiptsData.ts`, `src/hooks/dashboard/useSalesData.ts`, `src/hooks/orders/useLoadOrders.ts`, `src/pages/Auth.tsx`.
- Arquivo não rastreado: `src/utils/localTestAuth.ts` (bypass de login local em modo `DEV`).
- *Nota:* No `HEAD` original, `src/hooks/useAuth.tsx` utilizava `require('@/utils/authCache')` (incompatível com bundle ESM do Vite); no working tree atual isso foi substituído por import ESM junto com a adição de `localTestAuth.ts`.

### 1.2 Arquitetura de Pastas (~457 arquivos entre `src/` e `electron/`)

```text
benevis/
├── electron/                 # main.cjs e preload.cjs (empacotamento desktop)
├── public/                   # favicon.ico, placeholder.svg, robots.txt
├── supabase/                 # Apenas config.toml (SEM pasta migrations/)
└── src/
    ├── components/
    │   ├── accounts/         # Crediário próprio (listagem, detalhes, histórico, impressão)
    │   ├── auth/             # AuthGuard, LoginForm, SignupForm, AuthTabs
    │   ├── budget/           # Orçamentos (formulários, seleção de cliente/itens, impressão/PDF)
    │   ├── customers/        # Cadastro e listagem de clientes
    │   ├── dashboard/        # Gráficos, métricas e alertas do painel inicial
    │   ├── mobile/           # Header e Grid de navegação mobile
    │   ├── orders/           # Pedidos (formulários, diálogos, impressão/PDF)
    │   ├── products/         # Cadastro, validação e listagem de produtos
    │   ├── receipts/         # Recibos (formulários, diálogos, impressão/PDF)
    │   ├── sales/            # Lançamento rápido de vendas por vendedor
    │   ├── shared/           # Componentes compartilhados (headers, paginação, SellerSelect)
    │   ├── system/           # SyncQueueStatus
    │   └── ui/               # Primitivos shadcn/ui + variantes customizadas
    ├── context/              # DataContext, DataProvider, OptimizedDataProvider, PrintContext
    ├── hooks/                # Hooks na raiz + subpastas (accounts, budget, dashboard, orders, query, receipts)
    │   └── accounts/helper.sql  # SQL avulso de RPC fora de migrations/
    ├── integrations/supabase/# client.ts e types.ts gerados
    ├── lib/                  # format.ts, supabase.ts, utils.ts
    ├── pages/                # 12 páginas (incluindo duplicatas e OptimizedIndex órfã)
    ├── schemas/              # customerSchema.ts
    ├── services/receipts/    # CRUD de recibos e itens
    ├── styles/               # print.css, color-print.css, consolidated-print.css
    ├── types/                # Tipos de domínio + supabase.ts (obsoleto/corrompido)
    └── utils/                # authCache, connectionManager, indexedDB, syncQueue, normalizers, localTestAuth
```

### 1.3 Banco de Dados (Supabase / PostgreSQL — PostgREST `12.2.3`)

Conforme `src/integrations/supabase/types.ts`:
- **Tabelas públicas:**
  - `products` (`id`, `name`, `price`, `unit`, `category`, `image_url`, `created_at`) — **não possui coluna de estoque**.
  - `customers` (`id`, `name`, `phone`, `address`, `created_at`).
  - `orders` (`id`, `customer_id`, `customer` JSONB, `order_date`, `total`, `discount`, `observation`, `seller`, `created_at`).
  - `order_items` (`id`, `order_id`, `product_id`, `quantity`, `unit_price`, `subtotal`, `observation`, `created_at`).
  - `budgets` (`id`, `customer_name`, `customer_phone`, `customer_address`, `order_date`, `validity_date`, `total`, `observations`, `seller`, `created_at`).
  - `budget_items` (`id`, `budget_id`, `product_id`, `quantity`, `unit_price`, `observation`, `created_at`).
  - `receipts` (`id`, `client_name`, `client_phone`, `client_address`, `receipt_date`, `total`, `discount`, `observation`, `seller`, `created_at`).
  - `receipt_items` (`id`, `receipt_id`, `product_id`, `quantity`, `unit_price`, `subtotal`, `observation`, `created_at`).
  - `sales` (`id`, `seller`, `amount`, `created_at`).
  - `accounts` (`id`, `customer_id` unique, `balance`, `total_abatido`, `created_at`).
  - `account_items` (`id`, `account_id`, `description`, `amount`, `type`, `product_id`, `quantity`, `unit_price`, `retirada_em`, `retirada_por`, `created_at`).
  - `account_payments` (`id`, `account_id`, `valor_pago`, `data_pagamento`).
  - `account_history` (`id`, `account_id`, `customer_id`, `items` JSONB, `payments` JSONB, `total_paid`, `balance_before`, `cleared_at`).
  - `profiles` (`id`, `username`, `created_at`).
- **Enum:** `seller` (`"matheus" | "marcos" | "vinicius" | "alexandre"`).
- **RPCs:** `add_account_item`, `add_account_payment`, `get_account_payments`, `remove_account_payment`, `remove_account_payment_by_account`, além de funções de DDL/introspecção expostas no schema `public` (`create_add_item_function`, `create_add_payment_function`, `create_get_payments_function`, `get_user_defined_functions`).
- **Ausências estruturais no banco:** Não há diretório `supabase/migrations/`, nem tabelas para estoque, entregas/fretes, formas de pagamento/parcelamento ou documentos fiscais (NF-e/NFC-e).

### 1.4 Rotas e Telas Existentes (`src/App.tsx`)

| Rota | Componente | Proteção | Observação |
| :--- | :--- | :--- | :--- |
| `/auth` | `Auth.tsx` | Pública | Login, cadastro e reenvio de verificação |
| `/` | `Index.tsx` | `AuthGuard` | Dashboard (desktop) / `MobileHomeGrid` (mobile) |
| `/home` | `Home.tsx` | `AuthGuard` | Cópia do dashboard desktop (sem fallback mobile) |
| `/produtos` | `Products.tsx` | `AuthGuard` | Catálogo de produtos |
| `/clientes` | `Customers.tsx` | `AuthGuard` | Cadastro de clientes |
| `/pedidos` | `Orders.tsx` | `AuthGuard` | Gestão de pedidos |
| `/orcamentos` | `Orcamentos.tsx` | `AuthGuard` | Orçamentos e conversão para pedido |
| `/contas` e `/contas/:id` | `Accounts.tsx` | `AuthGuard` | Crediário próprio (`:id` da URL é ignorado) |
| `/vendas` | `Sales.tsx` | `AuthGuard` | Lançamento rápido de vendas por vendedor |
| `/recibos` | `Receipts.tsx` | `AuthGuard` | Emissão de recibos não-fiscais |
| `*` | `NotFound.tsx` | Pública | Página 404 |

### 1.5 Variáveis de Ambiente Esperadas (Apenas Nomes)

- **Presentes em `.env` (rastreado no Git):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`.
  - *Alerta:* Nenhuma variável `VITE_*` é lida pelo código-fonte (`src/integrations/supabase/client.ts` usa URL e chave publishable hardcoded).
- **Usadas em Build / Electron:** `ELECTRON_NODE_APP` (`vite.config.ts`), `NODE_ENV` (`electron/main.cjs`, `src/App.tsx`).

### 1.6 Implementado Hoje vs. Incompleto / Mockado / Comentado

| Módulo / Recurso | Status Real | Evidência no Código |
| :--- | :--- | :--- |
| Autenticação Supabase | **Implementado** (com ressalvas) | `useAuth.tsx`, `AuthGuard.tsx`, `Auth.tsx` |
| CRUD Produtos e Clientes | **Implementado** (sem estoque) | `useProducts.ts`, `useCustomers.ts`, `hooks/query/products/*` |
| Pedidos, Orçamentos e Recibos | **Implementado** (não-atômico) | `hooks/orders/*`, `hooks/budget/*`, `services/receipts/*` |
| Crediário / Contas de Clientes | **Implementado** (operações sequenciais) | `useAccountsPage.ts`, `useAccountData.ts`, `useClearAccount.ts`, `ManageAccountItems.tsx` |
| Vendas Rápidas (`sales`) | **Implementado** | `SalesForm.tsx`, `SalesList.tsx` |
| Fila de Sincronização Offline | **Mockado** | `src/utils/syncQueue.ts:139-141` (`Math.random() > 0.1`, não envia nada ao Supabase) |
| Alertas de Estoque Baixo | **Mockado** | `src/hooks/dashboard/useProductMetrics.ts:34-44` (simula usando os 5 produtos menos vendidos) |
| Checagem de Conectividade | **Quebrado** | `src/utils/connectionManager.ts:68` (faz `HEAD /api/ping`, rota inexistente) |
| Exclusão de Histórico de Conta | **Placeholder** | `src/components/accounts/details/hooks/useAccountDialogs.ts:56-61` (apenas exibe toast) |
| `useAccounts.ts` no `DataProvider` | **Incompleto / In-memory** | `src/hooks/useAccounts.ts` manipula apenas estado local, desconectado de `Accounts.tsx` |
| Bloqueio por tentativas / MFA | **Incompleto / Stub** | `Auth.tsx:95,123` (só muda texto); `useAuth.tsx:359-367` (`setupMFA` não exposto) |
| Deep-link `/contas/:id` | **Incompleto** | `Accounts.tsx` não lê `useParams()` |
| Estoque, Entregas, Fiscal (NF-e/NFC-e) | **Inexistente** | Nenhuma tabela, serviço ou integração implementada |

---

## 2. Problemas Estruturais e Duplicações

### 2.1 Código Duplicado (DRY)

1. **Páginas, provedores e componentes duplicados:**
   - `src/pages/Index.tsx` vs `src/pages/Home.tsx` (~95% idênticos, ambos com 4 handlers declarados sem uso) e `src/pages/OptimizedIndex.tsx` (órfã).
   - `src/context/DataProvider.tsx` vs `src/context/OptimizedDataProvider.tsx` (órfã).
   - `src/components/Layout.tsx` vs `src/components/ModernLayout.tsx`.
   - `src/components/OfflineBanner.tsx` vs `src/components/ui/offline-banner.tsx`.
   - `src/hooks/use-mobile.ts` vs `src/hooks/use-mobile.tsx`.
   - `src/hooks/query/useProductsQuery.ts` vs `src/hooks/query/products/useProductsQuery.ts`.
   - `src/components/orders/EditOrderDialog.tsx` vs `src/components/orders/dialog/EditOrderDialog.tsx`.
   - `src/components/dashboard/DateSelector.tsx` vs `src/components/shared/DateSelector.tsx`.
   - `PaymentHistoryDialog.tsx`, `PaymentHistoryModal.tsx` e `PaymentHistoryDrawer.tsx` em `src/components/accounts/details/`.
2. **Motor de Impressão e PDF duplicado em 4 módulos:** `orders/details/print/*`, `receipts/print/*`, `budget/print/*` e `accounts/details/print/*` (+ `history/handleHistoryPrint.ts`) replicam CSS inline, geração de janela de impressão e configurações de `html2pdf.js`.
3. **Dados da loja e vendedores hardcoded em múltiplos arquivos:** Razão social (`BENEVIS MATERIAIS PARA CONSTRUÇÃO`), endereço e telefone repetidos em `BudgetCompanyHeader.tsx`, `OrderDetailsHeader.tsx`, `PrintableReceiptContent.tsx`, `ReceiptCompanyHeader.tsx`, etc. Lista de vendedores (`matheus`, `marcos`, `vinicius`, `alexandre`) duplicada em `SellerSelect.tsx`, `SalesForm.tsx`, `budgetFormSchema.ts`, `OrderDetailsHeader.tsx`, `ReceiptCompanyHeader.tsx`, `useOrderSubmit.ts` e `useLoadOrders.ts`.
4. **Seletores de produto duplicados:** `OrderItemSelector.tsx`, `BudgetItemSelector.tsx` e `ReceiptItemSelector.tsx` duplicam busca de produto, inserção direta de novo produto no Supabase e cálculo `quantity * customPrice`.
5. **Dois sistemas de toast concorrentes:** `sonner` (~58 imports divididos entre `"sonner"` e `"@/components/ui/sonner"`) vs Radix `use-toast` (7 arquivos, incluindo `useReceipts.ts`, `useReceiptsPage.ts`, `fetchReceipts.ts` e `useBudgetPrint.ts`). Como `App.tsx` monta apenas o `<Toaster />` do `sonner`, toasts disparados via `use-toast` não aparecem na tela.
6. **Tipos Supabase duplicados:** `src/types/supabase.ts` (desatualizado e com erro de parsing binário no ESLint) vs `src/integrations/supabase/types.ts`.
7. **Carregamento redundante de produtos e clientes:** `DataProvider` executa `useInitialLoad` e também instancia `useProducts` e `useCustomers`; `Products.tsx` busca `pageSize: 1000` via React Query apenas para encontrar o item em edição enquanto `ProductsList` consulta paginado.

### 2.2 Arquivos e Funções Grandes com Múltiplas Responsabilidades (SRP)

| Arquivo | Linhas | Responsabilidades Misturadas |
| :--- | :--- | :--- |
| `src/hooks/useAuth.tsx` | 389 | Sessão Supabase, cache local, bypass DEV, cadastro/login/OTP, reset de senha, limpeza de storage/IndexedDB e stub de MFA |
| `src/context/OptimizedDataProvider.tsx` | 304 | Provedor órfão replicando estado global, cache e React Query |
| `src/components/sales/SalesList.tsx` | 298 | Fetch Supabase, delete, filtragem de período, paginação e renderização de tabela/modal |
| `src/context/DataProvider.tsx` | 261 | Orquestração de estado legado, React Query, autenticação, status offline e renderização de telas de loading/erro |
| `src/utils/syncQueue.ts` | 261 | IndexedDB, listener de rede, processamento simulado de fila, toasts e hook React |
| `src/hooks/useReceipts.ts` | 258 | Estado de recibos, cache em memória, controle de concorrência por timeouts e chamadas de serviço |
| `src/components/dashboard/ProductManagement.tsx` | 245 | Cálculos de métricas, filtros e múltiplos cards/tabelas de UI |
| `src/hooks/dashboard/useMonthlyData.ts` | 230 | Agregação mensal de múltiplas fontes |
| `src/hooks/dashboard/useOptimizedDashboardData.ts` | 226 | Orquestração de métricas com chamadas inválidas de hooks |
| `src/hooks/budget/useBudgetToOrder.ts` | 217 | Busca de cliente, criação de cliente, validação de itens, criação de pedido, exclusão de orçamento e navegação |
| `src/components/receipts/dialogs/CreateReceiptDialog.tsx` | 211 | Estado de modal, formulário, desconto, itens e submissão |
| `src/hooks/orders/useOrderFormLogic.ts` | 191 | Formatação de datas, estado de desconto, validação e submissão de pedido |
| `src/components/accounts/details/ManageAccountItems.tsx` | 185 | UI de tabela/modais + mutação direta de `accounts` e `account_items` no Supabase |

### 2.3 Código Morto, Arquivos Órfãos, Dependências e Nomes Confusos

- **~57 arquivos potencialmente órfãos em `src/`:** Incluem `OptimizedIndex.tsx`, `OptimizedDataProvider.tsx`, `useOptimizedDashboardData.ts`, `useDebouncedPeriodData.ts`, `useBudgetSubmit.ts`, `useOrderSubmit.ts`, `useProductNameValidation.ts`, `use-router.tsx`, `BudgetFormContent.tsx`, `BudgetList.tsx`, `OrcamentosPageHeader.tsx`, `BudgetPrintContent.tsx`, `NewProductForm.tsx`, `OrderFooter.tsx`, `OrderHistoryToggle.tsx`, `OrdersPageHeader.tsx`, `QuantityInput.tsx`, `ReceiptsPageHeader.tsx`, `TimeperiodSelector.tsx`, `PaymentHistoryDrawer.tsx`, `AccountHistoryItem.tsx`, `PaymentsAccordion.tsx`, `RecentPaymentsCard.tsx`, `CustomerHeader.tsx`, `AddProductsTab.tsx`, `ManageProductsTab.tsx`, `styles/color-print.css` e ~20 componentes em `src/components/ui/*` sem nenhum import.
- **Dependências não usadas ou mal posicionadas (`package.json`):**
  - `react-to-print` (`^3.1.0`): sem uso em `src/`.
  - `@radix-ui/react-visually-hidden` (`^1.2.2`), `cross-env` (`^7.0.3`): sem referência direta no código.
  - `electron` (`^36.0.1`) em `dependencies` de produção (e conflitante com `^28.2.0` em `package.electron.json`).
  - `tailwindcss-animate` carregada via `require()` em `tailwind.config.ts:310`.
  - Dois lockfiles (`package-lock.json` e `bun.lockb`).
- **Nomes confusos / erros de nomenclatura:**
  - `src/components/budget/BudgetItemsList .tsx` possui um **espaço literal** antes de `.tsx` (importado com espaço em `BudgetForm.tsx` e `BudgetFormContent.tsx`).
  - `use-mobile.ts` e `use-mobile.tsx` coexistindo.
  - Função morta `filterOrdersByPeriod_legacy` em `src/hooks/useOrders.ts`.
  - `resetAppData` em `src/hooks/useAuth.tsx:340` tenta apagar bancos IndexedDB inexistentes (`offlineCache`, `syncQueue`, `customerData`), enquanto o banco real se chama `"constroShopDB"` (`src/utils/indexedDB.ts:183`).
  - Três identidades distintas no projeto: `vite_react_shadcn_ts` (`package.json`), `Constro Shop Manager` (`package.electron.json` / `electron/main.cjs`) e `BENEVIS` (UI).

### 2.4 Tipagem, Condicionais, Logs e Tratamento de Erro

- `tsconfig.json` e `tsconfig.app.json` desativam `strict`, `noImplicitAny`, `strictNullChecks`, `noUnusedLocals` e `noUnusedParameters`. Por isso `npx tsc --noEmit` passa sem erros, mas `npm run lint` acusa **255 problemas (220 erros e 35 warnings)**:
  - `204` erros de `@typescript-eslint/no-explicit-any` (187 ocorrências de `: any` / `as any` em `src/`).
  - `8` erros de `react-hooks/rules-of-hooks`.
  - `22` warnings de `react-hooks/exhaustive-deps`.
  - `1` erro de `no-dupe-else-if` (`src/hooks/useAuth.tsx:211`).
  - `1` erro de `no-require-imports` (`tailwind.config.ts:310`).
  - `1` erro de arquivo binário (`src/types/supabase.ts`).
- **435 ocorrências de `console.log/warn/error`** espalhadas pelos hooks, páginas e serviços.
- Mistura de `alert()` / `window.confirm()` (`useOrderFormLogic.ts:111`, `useOrderItems.ts:50`) com toasts e diálogos Radix.
- `DataProvider.refreshAllData()` (`src/context/DataProvider.tsx:145-171`) chama `loadOrdersWithState` e `loadBudgetsWithState`, mas ambos retornam imediatamente se `length > 0`, impedindo atualização real dos dados.
- `SalesList.tsx:136-138` chama `setCurrentPage(totalPages)` diretamente durante a renderização.
- `useOrderItems.ts:58-59` muta `existingItem.quantity` e `existingItem.subtotal` diretamente no array de estado antes de retornar.

### 2.5 Credenciais Expostas, Falhas de Validação e Bugs Latentes

1. **`.env` rastreado pelo Git:** `git ls-files .env*` confirma que `.env` está versionado porque `.gitignore` ignora apenas `*.local`.
2. **Credenciais Supabase hardcoded:** `src/integrations/supabase/client.ts:5-6` fixa a URL do projeto e a chave publishable/anon diretamente no código-fonte sem ler `import.meta.env.VITE_*`.
3. **Bypass de autenticação local em working tree:** `src/utils/localTestAuth.ts` (untracked) + hooks modificados criam sessão fake (`admin@admin`) em modo `DEV`; não deve ser commitado sem revisão.
4. **8 violações reais de React Rules of Hooks (risco de crash em runtime):**
   - `src/pages/Customers.tsx:27` (`useData()` chamado condicionalmente após `editingCustomerId ? ...`).
   - `src/components/orders/OrderForm.tsx:73` (`useOrderFormLogic()` chamado condicionalmente via ternário `!externalForm ? ...`).
   - `src/context/OptimizedDataProvider.tsx:267` (`useMemo` após `return` antecipado).
   - `src/hooks/dashboard/useOptimizedDashboardData.ts:115, 125, 155, 172, 192` (hooks chamados dentro de `useMemo`/callback).
5. **Bugs de fluxo e validação:**
   - `src/pages/Auth.tsx:69-72`: `handleSignupSubmit` não verifica `{ error }` retornado por `signUp` e sempre exibe mensagem de sucesso.
   - `src/hooks/useAuth.tsx:207-215`: condição duplicada `"Email not confirmed"` torna o `else if` morto.
   - `src/components/accounts/details/dialogs/EditItemDialog.tsx:64,75` + `ManageAccountItems.tsx:102`: permite `NaN`, quantidade zero ou valores negativos ao editar item do crediário.
   - `src/pages/Accounts.tsx:53` + `src/hooks/accounts/useAccountsPage.ts:156`: `AccountStatistics` calcula totais e "Valor Total Devido" usando apenas os 10 registros paginados da página atual, distorcendo o financeiro.
   - `src/components/accounts/details/hooks/useAccountHistory.tsx:36-38`: `totalSpent` soma apenas `balance_before`, ignorando `total_paid` (pagamentos parciais anteriores à quitação).
   - **RPCs de DDL dinâmico no schema `public`:** `create_add_item_function`, `create_add_payment_function`, `create_get_payments_function` e `get_user_defined_functions` exigem auditoria imediata de permissões (`SECURITY DEFINER` / grants) e RLS diretamente no Supabase.

---

## 3. Pontos Sensíveis de PDV de Material de Construção

### 3.1 Cálculos Monetários, Descontos, Totais e Unidades Fracionadas

- **Unidades fracionadas suportadas no cadastro (`ProductUnitField.tsx`):** `kg`, `m²`, `m³`, `m`, `litro`, além de `un`, `saco` e `barra`.
- **Risco de ponto flutuante IEEE-754:** Todos os cálculos de `subtotal = quantity * unit_price` e somatórios de totais usam `number` JavaScript sem conversão para inteiros (centavos) nem arredondamento consistente (`OrderItemSelector.tsx:48`, `BudgetItemSelector.tsx:42`, `ReceiptItemSelector.tsx:45`, `useOrderItems.ts:59,110`, `useBudgetItems.ts:11,28,47,57`, `useAccountItems.ts:40`, `ManageAccountItems.tsx:102-108`, `useBudgetToOrder.ts:157`, `useTotalMetrics.ts`). Exemplos clássicos como `0.1 + 0.2` ou `3 * 19.99` podem gerar dízimas gravadas no banco.
- **Bug e limitação no input de quantidade (`ProductQuantityPrice.tsx:48` e `BudgetItemSelector.tsx:115`):** `Number(parseFloat(e.target.value).toFixed(2))` gera `NaN` quando o campo é limpo durante a digitação e força 2 casas decimais, dificultando vendas em `m³` ou `kg` com 3 casas decimais (ex.: `0.125 kg`, `0.250 m³`).
- **Desconto inconsistente:** `useOrderFormLogic.ts:124` calcula `total - localDiscount` sem limitar a zero (`Math.max(0, ...)`), permitindo gravar pedido com total negativo; já `useDiscountLogic.ts` (recibos) e `calculateFinalTotal` (`dataUtils.ts`) aplicam piso em `0`.
- **Receita por produto com preço atual (`useProductMetrics.ts:29`):** Calcula `product.price * quantity` (preço vigente do cadastro) em vez de somar os `subtotal` históricos de `order_items`.

### 3.2 Consistência entre Orçamento, Pedido/Venda, Estoque, Faturamento, Entregas e Crediário

- **Estoque e Entregas:** Não há controle de saldo de estoque nem módulo de entregas no banco ou na UI.
- **Orçamento → Pedido (`useBudgetToOrder.ts`):**
  - Executa `addOrder` e depois `deleteBudget` sem transação: se `deleteBudget` falhar, o mesmo orçamento pode ser convertido duas vezes; além disso, deletar o orçamento remove a rastreabilidade de conversão.
  - A guarda `if (isConverting) return` dentro de `transformBudgetToOrder` lê o estado capturado na closure de `handleTransformToOrder` (sempre `false` na primeira chamada), não protegendo contra cliques duplos entre etapas.
- **Escritas não-atômicas em Pedidos, Orçamentos e Recibos:**
  - **Criação:** `useAddOrder.ts` insere `orders` e depois `order_items` (sem rollback se os itens falharem); `useAddBudget.ts` engole erro de `budget_items` e retorna sucesso; `createReceipt.ts` faz rollback manual via `delete`.
  - **Edição (`useUpdateOrder.ts`, `useUpdateBudget.ts`, `updateReceipt.ts`):** Executam `UPDATE` no cabeçalho → `DELETE` de todos os itens → `INSERT` dos novos itens. Qualquer falha de rede/validação na terceira etapa deixa o documento **sem nenhum item** no banco.
- **Faturamento fragmentado:** `useTotalMetrics.ts:29` soma `sales + orders + receipts` de forma independente, sem vínculo entre essas tabelas e sem integrar os recebimentos do crediário (`account_payments`).
- **Crediário próprio (`accounts`):**
  - `useClearAccount.ts`: Executa 5 operações sequenciais no cliente (buscar itens → buscar pagamentos → inserir `account_history` → deletar `account_items` → deletar `account_payments` → zerar `accounts.balance` e `total_abatido`). Falha parcial corrompe saldo e histórico.
  - `ManageAccountItems.tsx`: Atualiza `accounts.balance` usando o saldo em memória (`account.balance`) antes de alterar/excluir `account_items` — sujeito a condição de corrida entre dois operadores e inconsistência se a segunda query falhar.
  - `AddAccountProductForm.tsx`: Loop sequencial chamando RPC `add_account_item`; se falhar no meio da lista, os itens anteriores já foram debitados no banco, mas `resetItems()` não roda, favorecendo cobrança duplicada ao tentar novamente.
  - `useAccountsPage.ts` (`deleteAccount`): Exclui `account_payments`, `account_items` e `accounts` em 3 chamadas sem transação e sem bloquear exclusão de conta com saldo devedor ou histórico.

### 3.3 Fluxo Fiscal (NF-e / NFC-e / ACBr)

**Não há fluxo fiscal implementado no repositório.** Busca completa em `src/` e `electron/` retornou zero referências a NFC-e, SEFAZ, ACBr, XML fiscal, NCM, CFOP ou ICMS (as ocorrências de `nfe` encontradas são apenas substring em `confirm`/`config`). A tela `/recibos` gera exclusivamente recibos simples não-fiscais.

### 3.4 Regras Específicas / Possíveis Gambiarras Intencionais (**NÃO MEXER SEM CONFIRMAR**)

| Regra / Comportamento | Localização | Por que não mexer sem confirmar |
| :--- | :--- | :--- |
| Horário fixo ao meio-dia (`T12:00:00.000Z` / `12:00:00`) | `useAddOrder.ts:31`, `useOrderFormLogic.ts:134` | Contorno intencional para evitar que pedidos salvos perto da meia-noite mudem de dia no fuso UTC-3 |
| Fallback `seller: order.seller \|\| 'matheus'` | `useLoadOrders.ts:61` | Pode mascarar pedidos legados sem vendedor atribuído |
| Unicidade de itens por `(product_id + observation)` e observação vazia sempre distinta | `orderItemsValidation.ts`, `useOrderItems.ts`, `OrderItemSelector.tsx:135-138` | Regra explícita de balcão para variações do mesmo material (ex.: parafuso 6mm vs 8mm) |
| Exclusão automática do orçamento após converter em pedido | `useBudgetToOrder.ts:190` | Conflita com o histórico (`5b15194` *Remove automatic budget deletion*); confirmar se deve arquivar/marcar status em vez de apagar |
| Soma direta `sales + orders + receipts` no faturamento | `useTotalMetrics.ts:29` | Reflete a operação atual da loja (lançamento rápido vs pedido vs recibo); confirmar se há sobreposição |
| Campos `retirada_por` e `retirada_em` em `account_items` | `AddAccountProductForm.tsx`, `EditItemDialog.tsx` | Regra de crediário de obra (pedreiro/terceiro retirando material na conta do cliente) |
| Merge temporário de `package.json` no build desktop | `electron-build.cjs` | Script legado para empacotamento Electron |
| `setTimeout`s de 150ms / 300ms / 1000ms | `useAccountDialogs.ts`, `useClearAccount.ts` | Contorno para fechamento de modais Radix e renderização antes de imprimir |
| Suporte dual em `orders` (`customer_id` FK e `customer` JSONB) | `useAddOrder.ts`, `useLoadOrders.ts`, `useOrderFormLogic.ts` | Permite venda para cliente avulso sem cadastro prévio em `customers` |

---

## 4. Plano de Refatoração em Etapas (Menor para Maior Risco)

### Onda 1 — Higienização, Segurança Básica e Bugs Críticos de Runtime (Risco: Baixo)
- **Arquivos afetados:** `.gitignore`, `.env` (remoção do índice Git), `src/integrations/supabase/client.ts`, `src/utils/localTestAuth.ts` (decisão de manter fora do Git), `src/pages/Customers.tsx`, `src/components/orders/OrderForm.tsx`, `src/context/OptimizedDataProvider.tsx`, `src/hooks/dashboard/useOptimizedDashboardData.ts`, `src/hooks/useAuth.tsx`, `src/pages/Auth.tsx`, `src/components/sales/SalesList.tsx`, `src/pages/Accounts.tsx`, `src/types/supabase.ts`, `src/components/budget/BudgetItemsList .tsx`, `src/components/budget/BudgetForm.tsx`, `src/components/budget/BudgetFormContent.tsx`, `src/hooks/useReceipts.ts`, `src/hooks/useReceiptsPage.ts`, `src/services/receipts/fetchReceipts.ts`, `src/components/budget/useBudgetPrint.ts`, `package.json` e arquivos órfãos listados na Seção 2.3.
- **Alteração exata pretendida:**
  1. Remover `.env` do versionamento Git (`git rm --cached`), adicionar `.env` ao `.gitignore` e fazer `client.ts` ler `import.meta.env.VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (com falha explícita se ausentes).
  2. Corrigir as 8 violações de `react-hooks/rules-of-hooks`, o `no-dupe-else-if` em `useAuth.tsx`, o `setCurrentPage` no render de `SalesList.tsx`, a checagem de erro em `Auth.tsx` (`handleSignupSubmit`) e o cálculo de `AccountStatistics` sobre todas as contas filtradas (não apenas a página atual).
  3. Excluir `src/types/supabase.ts` (corrompido), renomear `BudgetItemsList .tsx` removendo o espaço, remover dependências não usadas (`react-to-print`, etc.) e arquivos órfãos confirmados, padronizar todos os toasts para `sonner` e limpar `console.log`s de debug.
- **Como testar e confirmar:** `npm run lint` sem erros de hooks/duplicidade/binário; `npx tsc --noEmit` verde; smoke test manual de login/cadastro, abertura de `/clientes`, `/pedidos`, `/recibos`, `/contas` (verificando exibição de toasts e totais).

### Onda 2 — Helpers Puros, Padronização e Eliminação de Duplicações (Risco: Baixo a Médio)
- **Arquivos afetados:** Novo `src/lib/money.ts`, novo `src/constants/business.ts` (`COMPANY_INFO`, `SELLERS`, `PRODUCT_UNITS`), `src/lib/format.ts`, `src/utils/dataUtils.ts`, `src/components/orders/ProductQuantityPrice.tsx`, `src/components/budget/BudgetItemSelector.tsx`, `src/components/orders/OrderItemSelector.tsx`, `src/components/receipts/ReceiptItemSelector.tsx`, `src/hooks/orders/useOrderFormLogic.ts`, `src/pages/Index.tsx`, `src/pages/Home.tsx`, `src/components/Layout.tsx`, `src/components/OfflineBanner.tsx`, `src/hooks/use-mobile.ts(x)`, módulos de impressão/PDF (`orders`, `receipts`, `budget`, `accounts`), `src/utils/connectionManager.ts`, `src/hooks/useAuth.tsx` (`resetAppData`) e `src/context/DataProvider.tsx` (`refreshAllData`).
- **Alteração exata pretendida:**
  1. Extrair helpers puros de cálculo monetário com arredondamento em centavos (`roundCurrency`, `calcSubtotal`, `calcDiscountedTotal` com piso `>= 0`) e usar nos seletores, hooks de itens e `useOrderFormLogic.ts`.
  2. Corrigir inputs de quantidade para suportar até 3 casas decimais sem gerar `NaN` ao apagar dígitos.
  3. Centralizar dados da loja, lista de vendedores e unidades; consolidar `Index.tsx`/`Home.tsx`, `OfflineBanner`, `use-mobile` e criar um componente/serviço compartilhado de seleção de itens e impressão/PDF.
  4. Corrigir `connectionManager.ts` (pingar endpoint real do Supabase ou `navigator.onLine` sem `/api/ping`), `resetAppData` para limpar `constroShopDB`, e `DataProvider.refreshAllData()` para aceitar `force: true` na recarga.
- **Como testar e confirmar:** Testes unitários (Vitest) para `money.ts` cobrindo `0.1 + 0.2`, `0.250 * 18.90`, descontos maiores que o subtotal; conferência visual de impressão/PDF em Pedidos, Orçamentos, Recibos e Contas.

### Onda 3 — Decomposição SRP, Estado Global e Remoção de Mocks Enganosos (Risco: Médio)
- **Arquivos afetados:** `src/hooks/useAuth.tsx`, `src/context/DataProvider.tsx`, `src/hooks/useAccounts.ts`, `src/pages/Products.tsx`, `src/pages/Accounts.tsx`, `src/components/sales/SalesList.tsx`, `src/hooks/useReceipts.ts`, `src/components/accounts/details/ManageAccountItems.tsx`, `src/components/accounts/details/hooks/useAccountDialogs.ts`, `src/components/accounts/details/hooks/useAccountHistory.tsx`, `src/hooks/dashboard/useProductMetrics.ts`, `src/utils/syncQueue.ts`, `tsconfig.app.json`.
- **Alteração exata pretendida:**
  1. Quebrar componentes/hooks inchados (`SalesList`, `useAuth`, `DataProvider`, `useReceipts`, `ManageAccountItems`) em serviços de API + hooks de estado + componentes de apresentação.
  2. Remover o stub in-memory `useAccounts.ts` do `DataProvider`, unificar o carregamento de produtos/clientes via React Query (eliminando o fetch de 1000 itens em `Products.tsx`) e implementar suporte real ao parâmetro `:id` em `/contas/:id`.
  3. Desativar ou sinalizar explicitamente mocks enganosos (`syncQueue` simulado e "Alertas de Estoque Baixo" falso), remover/implementar `handleDeleteHistory` e corrigir `totalSpent` em `useAccountHistory.tsx`.
  4. Reduzir gradualmente os `any` e habilitar `strictNullChecks` / `noImplicitAny` por etapas.
- **Como testar e confirmar:** `npx tsc --noEmit` e `npm run lint` verdes com tipagem estrita; validação manual de todas as rotas e filtros de dashboard/relatórios.

### Onda 4 — Fluxos Críticos Transacionais no Banco e Segurança Supabase (Risco: Alto)
- **Arquivos afetados:** Novo diretório `supabase/migrations/`, `src/hooks/orders/useAddOrder.ts`, `src/hooks/orders/useUpdateOrder.ts`, `src/hooks/orders/useDeleteOrder.ts`, `src/hooks/budget/useAddBudget.ts`, `src/hooks/budget/useUpdateBudget.ts`, `src/hooks/budget/useBudgetToOrder.ts`, `src/services/receipts/*`, `src/components/accounts/details/useClearAccount.ts`, `src/components/accounts/details/ManageAccountItems.tsx`, `src/components/accounts/details/AddAccountProductForm.tsx`, `src/hooks/accounts/useAccountsPage.ts`.
- **Alteração exata pretendida:**
  1. Versionar o schema completo em `supabase/migrations/`, auditar políticas RLS e remover as funções de DDL dinâmico (`create_*_function`) do schema público.
  2. Substituir operações multi-etapa do front-end por **RPCs transacionais no PostgreSQL** (com `BEGIN ... COMMIT` implícito da função PL/pgSQL):
     - Criação/atualização atômica de `orders + order_items`, `budgets + budget_items` e `receipts + receipt_items` (sem risco de apagar itens em falha parcial).
     - Conversão atômica de orçamento em pedido (confirmando antes com o negócio se arquiva por status ou deleta).
     - Quitação atômica de conta (`clear_account`), adição em lote de itens (`add_account_items_batch`) e edição/exclusão de item recalculando `accounts.balance` no servidor.
  3. Alinhar previamente todas as regras da Seção 3.4 ("Não mexer sem confirmar") antes de alterar qualquer regra de negócio.
- **Como testar e confirmar:** Testes de integração contra branch/ambiente de staging do Supabase simulando falhas no meio da operação (validando rollback completo) e bateria E2E cobrindo criação, edição, exclusão, conversão e quitação de crediário.

---

## 5. Recomendações de Atualização de Bibliotecas e Framework (Separada da Refatoração)

> **Regra:** Nenhuma atualização de dependência deve ser misturada às Ondas 1–4. Execute primeiro a estabilização do código e adicione uma suíte mínima de testes (Vitest + React Testing Library) antes de iniciar upgrades.

1. **Higienização de empacotamento (antes de upgrades):**
   - Escolher um único gerenciador de pacotes e remover o lockfile excedente (`package-lock.json` ou `bun.lockb`).
   - Remover `electron` (`^36.0.1`) das `dependencies` de produção em `package.json`, mantendo versão única alinhada em `devDependencies` (atualmente `package.electron.json` usa `^28.2.0`).
2. **Atualizações Minor / Patch de baixo risco:**
   - `@supabase/supabase-js` (`^2.51.0` -> último `2.x`), `eslint-plugin-react-hooks` (sair da versão `5.1.0-rc.0` para release estável), `typescript` (`5.5.x` -> `5.7+`), `lucide-react`, `date-fns` (`3.x`).
3. **Atualizações Major (uma por vez, em PRs isolados):**
   - `vite` `5 -> 6` e `@vitejs/plugin-react-swc`.
   - `react-router-dom` `6 -> 7`.
   - `recharts` `2 -> 3` e `zod` `3 -> 4`.
   - `tailwindcss` `3 -> 4` (deixar por último devido às mudanças de configuração CSS-first e remoção de `tailwind.config.ts`).
   - Avaliar substituição de `html2pdf.js` (`0.10.3`, manutenção limitada) por solução dedicada ou impressão nativa padronizada.
