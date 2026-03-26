# Guia de Criação de Páginas — Sema Veículos

Este documento descreve **princípios e decisões do projeto** para que novas páginas e futuras refatorações (incluindo um novo design system no admin) sigam as mesmas convenções. Não prescreve classes ou layouts específicos; serve de base para definir o design system.

---

## 1. Interação e acessibilidade

### 1.1 Cursor e estados desabilitados

- **Elementos clicáveis** (botões, links customizados, ícones que disparam ação): usar **`cursor-pointer`**.
- **Elementos desabilitados** (botões, inputs, selects): usar **`cursor-not-allowed`** (ou equivalente) e reduzir opacidade (ex.: `opacity-50`) para indicar estado desabilitado.
- Não deixar elementos interativos sem indicação visual de que são clicáveis.

### 1.2 Semântica

- **Navegação:** usar `Link` (Next.js) para ir a outra página/rota.
- **Ações** (submit, toggle, abrir modal): usar `<button>` com `type="button"` ou `type="submit"`.
- Botões só de ícone: incluir **`aria-label`** descritivo.

### 1.3 Formulários

- Associar **labels aos inputs** (`htmlFor` / `id`) para acessibilidade e área de clique maior em checkboxes/radios.
- Campos obrigatórios: indicar de forma visível (ex.: asterisco ou texto “obrigatório”).

---

## 2. Decisões de cor e tema

- **Tema geral:** escuro (fundo escuro, texto claro). O admin e a landing seguem essa linha; um novo design system no admin deve manter consistência com “tema escuro”.
- **Cor de destaque/marca:** verde (verde/esmeralda). Usar como cor primária para CTAs, links, focus e destaques.
- **Focus em controles:** sempre indicar estado de foco (ring ou borda) com a cor de destaque do tema.
- **Erro:** vermelho para mensagens e estados de erro.
- **Ações destrutivas** (excluir, sair): usar cor de alerta/destrutiva (ex.: vermelho) de forma consistente.
- **Consistência:** evitar misturar tema claro e escuro na mesma área (ex.: não usar fundo branco em páginas do admin se o restante for escuro).

### 2.1 Tokens de cor (classes Tailwind e RGB)

Use estas classes (e equivalentes em RGB quando precisar de valores em CSS puro) para manter o sistema visual consistente.

| Uso | Classe Tailwind | RGB (referência Tailwind default) |
|-----|-----------------|-----------------------------------|
| **Fundo principal (admin/landing)** | `bg-black`, `bg-gray-900` | `#000000`, `rgb(17, 24, 39)` |
| **Fundo de cards/seções** | `bg-gray-900/50`, `bg-gray-800/50` | com opacidade 50% |
| **Fundo inputs/selects** | `bg-gray-800/50` | `rgb(31, 41, 55)` + opacidade |
| **Borda neutra** | `border-gray-800`, `border-gray-700` | `rgb(31, 41, 55)`, `rgb(55, 65, 81)` |
| **Texto principal** | `text-white` | `#ffffff` |
| **Texto secundário** | `text-gray-300`, `text-gray-400` | `rgb(209, 213, 219)`, `rgb(156, 163, 175)` |
| **Texto placeholder** | `text-gray-500`, `placeholder:text-gray-500` | `rgb(107, 114, 128)` |
| **Primária / destaque / CTA** | `text-green-500`, `bg-green-500` | `rgb(34, 197, 94)` |
| **Primária hover** | `bg-green-600`, `hover:bg-green-600` | `rgb(22, 163, 74)` |
| **Primária suave (badge, fundo)** | `bg-green-500/20`, `border-green-500/30`, `text-green-500` | verde com opacidade 20%, 30% |
| **Focus (anéis em inputs/botões)** | `focus:ring-2 focus:ring-green-500`, `focus-visible:ring-green-500` | `rgb(34, 197, 94)` |
| **Erro / alerta** | `text-red-400`, `text-red-500`, `bg-red-500/20`, `border-red-500/30` | `rgb(248, 113, 113)`, `rgb(239, 68, 68)` |
| **Ação destrutiva (excluir, sair)** | `hover:text-red-400 hover:bg-red-500/10`, `bg-red-500/20 text-red-400` | vermelho com opacidade |
| **Ação secundária (editar, link)** | `bg-blue-500/20 text-blue-400 border-blue-500/30`, `hover:bg-blue-500/30` | `rgb(59, 130, 246)` + opacidade |
| **Destaque (featured, badge)** | `bg-yellow-500/90 text-black`, `data-[state=checked]:bg-yellow-500` | `rgb(234, 179, 8)` |
| **Aviso (ex.: validação)** | `text-amber-500` | `rgb(245, 158, 11)` |
| **Inativo / desabilitado** | `bg-gray-500/90`, `text-gray-500`, `opacity-50` | `rgb(107, 114, 128)` |
| **Accent alternativo (ex.: motos no dashboard)** | `bg-purple-500/20 text-purple-500 border-purple-500/30` | `rgb(168, 85, 247)` |

### 2.2 Gradientes

| Uso | Classe Tailwind |
|-----|-----------------|
| **Fundo da página (admin)** | `bg-gradient-to-br from-black via-gray-900 to-black` |
| **Hero / overlay** | `bg-gradient-to-br from-black via-gray-900 to-black`, `bg-gradient-to-t from-black via-transparent to-black/50` |
| **Seção (landing)** | `bg-gradient-to-b from-black to-gray-900` |
| **Botão primário (CTA)** | `bg-gradient-to-r from-green-500 to-emerald-500` + `hover:from-green-600 hover:to-emerald-600` |
| **Sombra do botão primário** | `shadow-lg shadow-green-500/30` |
| **Link hover (sublinhado)** | `bg-gradient-to-r from-green-500 to-emerald-400` (barra inferior) |
| **Card de ação (destaque)** | `bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30` |
| **Card de ação (secundário, ex.: motos)** | `bg-gradient-to-r from-purple-500/10 to-purple-600/10 border border-purple-500/30` |
| **Ícone em card** | `bg-gradient-to-r from-green-500 to-emerald-600` (dashboard) |

### 2.3 Bordas, raios e sombras

| Uso | Classe Tailwind |
|-----|-----------------|
| **Card / seção** | `rounded-xl`, `border border-gray-800` |
| **Input / select / botão** | `rounded-lg` |
| **Badge / pill** | `rounded` (ou `rounded-lg` conforme contexto) |
| **Hover em card** | `hover:border-green-500/50`, `transition-all duration-300` |
| **Sombra em card hover** | `hover:shadow-lg hover:shadow-green-500/10` |
| **Modal / dialog** | `border border-gray-700`, `shadow-xl` |

### 2.4 Padrões de componentes (classes prontas)

- **Card de conteúdo (admin):**  
  `bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6`

- **Botão primário (CTA):**  
  `bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/30`

- **Botão secundário (cancelar, neutro):**  
  `border border-gray-600 bg-gray-700/50 text-gray-200 hover:bg-gray-700 hover:text-white rounded-lg`

- **Botão destrutivo (excluir):**  
  `bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg`

- **Botão de ação (editar):**  
  `bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/30 rounded-lg`

- **Input padrão (admin):**  
  `bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent`

- **Loading (spinner):**  
  `animate-spin rounded-full h-12 w-12 border-b-2 border-green-500`

- **Label:**  
  `text-sm font-medium text-gray-300` (e `text-gray-400` para secundário).

---

## 3. Componentes e design system

- **Reutilizar** componentes de UI já existentes quando cobrirem o caso de uso; evitar duplicar padrões (botão, input, select, modal, etc.).
- **Imports:** componentes de UI em `@/app/components/ui`; utilitário de classes `cn` em `@/app/lib/utils`.
- **Tokens:** ao criar uma nova tela, usar as cores, gradientes e padrões da seção 2.1 a 2.4 para manter o mesmo visual (tema escuro, verde como primária, bordas e raios consistentes).
- **Refatoração do admin:** ao evoluir o design system, manter os tokens (seção 2) como referência; novos componentes (Button, Input, Card) devem consumir esses tokens.

---

## 4. Estrutura de páginas (genérico)

- **Landing:** manter a ordem das seções definida em `app/page.tsx` (Header, Home, CarsSection, etc.) a menos que haja decisão explícita de mudar.
- **Admin:** o layout (sidebar, top bar, conteúdo) será refatorado; as páginas devem apenas renderizar o **conteúdo** da página, sem repetir estrutura de shell (sidebar/header) dentro de cada página.
- **Loading:** toda página que depende de dados assíncronos deve ter um estado de carregamento claro (ex.: spinner ou skeleton), consistente com o design system.
- **Estado vazio:** listas ou tabelas sem dados devem ter mensagem e, quando fizer sentido, uma ação (ex.: “Adicionar primeiro item”).

---

## 5. Next.js e rotas

- **Rotas dinâmicas** (ex.: `app/admin/cars/edit/[id]/page.tsx`): em Next.js 15+, **`params`** é uma **Promise**. Tipar como `Promise<{ id: string }>` (ou os nomes dos segmentos) e usar **`await params`** no início do componente ou do handler (Server Component ou API Route).
- Navegação interna: preferir `Link` do `next/link`.

---

## 6. Checklist para novas páginas (princípios)

1. **Cursor:** elementos clicáveis com `cursor-pointer`; desabilitados com `cursor-not-allowed` e feedback visual.
2. **Cores/tema:** respeitar tema escuro e cor de destaque (verde); erros e ações destrutivas com cores definidas no design system.
3. **Componentes:** usar componentes do design system (atual ou futuro); não inventar novos padrões genéricos sem necessidade.
4. **Acessibilidade:** labels em formulários, `aria-label` em botões só de ícone, indicação de obrigatório.
5. **Rotas dinâmicas:** tratar `params` como Promise e usar `await`.
6. **Responsividade:** layouts e componentes devem ser pensados para diferentes tamanhos de tela (o design system deve definir breakpoints e padrões).

---

## 7. Resumo para outra IA ou refatoração

- **Cursor:** `cursor-pointer` em clicáveis; `cursor-not-allowed` + opacidade em desabilitados.
- **Tema:** escuro, cor de destaque verde; focus visível (`focus:ring-2 focus:ring-green-500`); erros em vermelho; ações destrutivas com vermelho.
- **Cores e layout:** usar as classes e RGB da seção 2.1 (tokens), gradientes da 2.2, bordas/raios da 2.3 e padrões da 2.4 em novas telas.
- **Componentes:** reutilizar os de `@/app/components/ui`; novos componentes devem seguir os tokens da seção 2.
- **Admin:** páginas renderizam apenas o conteúdo; fundo `bg-gradient-to-br from-black via-gray-900 to-black`; cards com `bg-gray-900/50 border border-gray-800 rounded-xl`.
- **Next 15+:** `params` em rotas dinâmicas é Promise; usar `await params`.
- **Formulários:** Label + input, obrigatórios indicados, semântica correta (button vs Link).

Seguir estes pontos e as classes da seção 2 garante consistência visual e de decisões ao criar novas telas ou refatorar o admin.
