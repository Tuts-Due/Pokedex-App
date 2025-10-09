#  Pokédex Mobile

Uma aplicação mobile de Pokédex desenvolvida em React Native com Expo, que permite visualizar, buscar e filtrar Pokémons. Os dados são obtidos da PokéAPI e armazenados localmente em SQLite para acesso offline.

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) ![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white) ![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)

---

##  Índice

- [Sobre o Projeto](#sobre-o-projeto)

- [Funcionalidades](#funcionalidades)

- [Tecnologias](#tecnologias)

- [Pré-requisitos](#pr%C3%A9-requisitos)

- [Instalação](#instala%C3%A7%C3%A3o)

- [Como Executar](#como-executar)

- [Estrutura do Projeto](#estrutura-do-projeto)

- [Arquitetura](#arquitetura)

- [API](#api)

- [Banco de Dados](#banco-de-dados)

- [Screenshots](#screenshots)

- [Melhorias Futuras](#melhorias-futuras)

- [Contribuindo](#contribuindo)

- [Licença](#licen%C3%A7a)

- [Contato](#contato)

---

##  Sobre o Projeto

Este projeto é uma Pokédex mobile que consome dados da [PokéAPI](https://pokeapi.co/) e os armazena localmente em um banco de dados SQLite. O aplicativo foi desenvolvido como um projeto de estudo para demonstrar conhecimentos em:

- Desenvolvimento mobile com React Native e Expo

- Integração com APIs REST

- Gerenciamento de banco de dados local (SQLite)

- Navegação e roteamento

- Gerenciamento de estado

- TypeScript para tipagem estática

- Padrões de design (Singleton, Mutex)

---

##  Funcionalidades

-  **Listagem de Pokémons**: Visualize todos os 1025 Pokémons (Gerações 1-9)

-  **Busca**: Pesquise Pokémons por nome ou número da Pokédex

-  **Filtro por Tipo**: Filtre Pokémons por um ou múltiplos tipos

-  **Ordenação**: Ordene por ID crescente ou decrescente

-  **Modal de Detalhes**: Visualize informações detalhadas de cada Pokémon

-  **Cache Local**: Dados armazenados em SQLite para acesso offline

-  **Sincronização em Background**: Atualização automática dos dados

-  **Performance Otimizada**: Virtualização de lista com FlatList

---

##  Tecnologias

### **Core**

- [React Native](https://reactnative.dev/) - Framework para desenvolvimento mobile

- [Expo](https://expo.dev/) - Plataforma de desenvolvimento

- [TypeScript](https://www.typescriptlang.org/) - Superset JavaScript com tipagem estática

### **Navegação**

- [Expo Router](https://docs.expo.dev/router/introduction/) - Roteamento baseado em arquivos

### **Banco de Dados**

- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) - Banco de dados local

### **Requisições HTTP**

- [Axios](https://axios-http.com/) - Cliente HTTP

### **UI/UX**

- [React Native Modal](https://github.com/react-native-modal/react-native-modal) - Modais customizados

- [Phosphor Icons](https://phosphoricons.com/) - Biblioteca de ícones

- [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) - Gestos nativos

### **Background Tasks**

- [Expo Task Manager](https://docs.expo.dev/versions/latest/sdk/task-manager/) - Tarefas em background

---

##  Pré-requisitos

Antes de começar, você precisa ter instalado:

- [Node.js](https://nodejs.org/) (versão 18 ou superior)

- [npm](https://www.npmjs.com/) ou [yarn](https://yarnpkg.com/)

- [Expo CLI](https://docs.expo.dev/get-started/installation/)

- [Expo Go](https://expo.dev/client) (no seu dispositivo móvel) ou um emulador (Android Studio / Xcode)

---

##  Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/pokedex-mobile.git
cd pokedex-mobile
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Instale as bibliotecas extras

```bash
# Ícones e SVG
npm install --save phosphor-react-native react-native-svg

# Modal customizado
npx expo install react-native-modal

# Gestos nativos
npx expo install react-native-gesture-handler

# SQLite
npx expo install expo-sqlite

# Task Manager
npx expo install expo-task-manager

# Axios
npm install axios
```

---

##  Como Executar

### 1. Inicie o servidor de desenvolvimento

```bash
npx expo start
```

### 2. Execute no dispositivo

Você verá um QR Code no terminal. Existem três opções:

#### **Opção A: Dispositivo Físico**

1. Instale o [Expo Go](https://expo.dev/client) no seu smartphone

1. Escaneie o QR Code com a câmera (iOS) ou com o app Expo Go (Android)

#### **Opção B: Emulador Android**

1. Tenha o Android Studio instalado com um emulador configurado

1. Pressione `a` no terminal para abrir no Android

#### **Opção C: Simulador iOS** (somente macOS)

1. Tenha o Xcode instalado

1. Pressione `i` no terminal para abrir no iOS

---

##  Estrutura do Projeto

```
pokedex-mobile/
├── app/                          # Telas e rotas (Expo Router)
│   ├── _layout.tsx              # Layout raiz (registra background task)
│   ├── index.tsx                # Tela principal (lista de Pokémons)
│   ├── pokemon/
│   │   └── [id].tsx             # Tela de detalhes do Pokémon
│   └── types/
│       └── pokemon.ts           # Interfaces TypeScript
├── services/                     # Lógica de negócio
│   ├── api.ts                   # Funções de integração com PokéAPI
│   └── database.ts              # Funções de banco de dados SQLite
├── task/                         # Tarefas em background
│   └── pokemonSync.ts           # Sincronização automática
├── assets/                       # Imagens e recursos estáticos
├── node_modules/                 # Dependências
├── .gitignore                    # Arquivos ignorados pelo Git
├── app.json                      # Configurações do Expo
├── package.json                  # Dependências e scripts
├── tsconfig.json                 # Configurações do TypeScript
└── README.md                     # Este arquivo
```

---

##  Arquitetura

### **Fluxo de Dados**

```
┌─────────────────────────────────────────────────────────────┐
│                    FLUXO DE DADOS                            │
└─────────────────────────────────────────────────────────────┘

1. PokéAPI (https://pokeapi.co)
   ↓ [HTTP GET]
   
2. services/api.ts
   ├─ fetchPokemons() → Lista de 1025 Pokémons
   └─ fetchPokemonDetails() → Detalhes individuais
   ↓
   
3. services/database.ts
   ├─ insertPokemonsWithDetails() → Salva no banco
   ├─ getPokemonsFromDB() → Busca do banco
   └─ getPokemonByName() → Busca por nome
   ↓
   
4. SQLite Database (pokedex.db)
   └─ Tabela: pokemons (1025 registros)
   ↓
   
5. app/index.tsx
   ├─ Estado: pokemons (todos)
   ├─ Estado: filteredPokemons (filtrados)
   ├─ Busca: searchQuery
   ├─ Filtro: selectedTypes
   └─ Ordenação: sortOrder
   ↓
   
6. Interface (FlatList)
   └─ Renderiza lista de Pokémons
```

### **Padrões de Design Utilizados**

#### **Singleton Pattern**

Garante que apenas uma instância do banco de dados seja criada:

```typescript
let dbInstance: SQLite.SQLiteDatabase | null = null;

function getDatabase(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync('pokedex.db');
  }
  return dbInstance;
}
```

#### **Mutex (Mutual Exclusion)**

Impede operações simultâneas no banco de dados:

```typescript
let isInserting = false;

export async function insertPokemonsWithDetails(pokemons: PokemonDetails[]) {
  if (isInserting) return;
  isInserting = true;
  // ... operações
  isInserting = false;
}
```

---

##  API

### **PokéAPI**

O projeto consome a [PokéAPI](https://pokeapi.co/), uma API RESTful gratuita com dados de todos os Pokémons.

#### **Endpoints Utilizados:**

| Endpoint | Método | Descrição |
| --- | --- | --- |
| `/pokemon?limit=1025&offset=0` | GET | Lista de todos os Pokémons |
| `/pokemon/{name}` | GET | Detalhes de um Pokémon específico |

#### **Exemplo de Resposta:**

```json
{
  "id": 25,
  "name": "pikachu",
  "weight": 60,
  "height": 4,
  "sprites": {
    "front_default": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png"
  },
  "types": [
    {
      "type": {
        "name": "electric"
      }
    }
  ]
}
```

---

##  Banco de Dados

### **SQLite**

O aplicativo usa SQLite para armazenamento local persistente.

#### **Localização do Banco:**

- **Android**: `/data/data/[package_name]/databases/pokedex.db`

- **iOS**: `/Library/LocalDatabase/pokedex.db`

#### **Estrutura da Tabela:**

```sql
CREATE TABLE IF NOT EXISTS pokemons (
  id INTEGER PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  image TEXT,
  weight INTEGER,
  height INTEGER,
  types TEXT
);
```

#### **Configurações:**

```sql
PRAGMA journal_mode = WAL;        -- Permite leituras simultâneas
PRAGMA busy_timeout = 10000;      -- Aguarda 10s se banco estiver travado
```

#### **Exemplo de Registro:**

| id | name | image | weight | height | types |
| --- | --- | --- | --- | --- | --- |
| 1 | bulbasaur | [https://...png](https://...png) | 69 | 7 | ["grass","poison"] |
| 25 | pikachu | [https://...png](https://...png) | 60 | 4 | ["electric"] |

---

##  Screenshots

> **Nota**: Adicione screenshots do seu aplicativo aqui

```
[Tela Principal] [Modal de Filtro] [Detalhes do Pokémon]
```

---

##  Melhorias Futuras

- [ ] **Paginação**: Carregar Pokémons em lotes de 100

- [ ] **Cache de Imagens**: Implementar com `react-native-fast-image`

- [ ] **Favoritos**: Permitir marcar Pokémons como favoritos

- [ ] **Modo Escuro**: Tema dark/light

- [ ] **Animações**: Transições suaves entre telas

- [ ] **Testes**: Unitários (Jest) e E2E (Detox)

- [ ] **i18n**: Suporte a múltiplos idiomas

- [ ] **Compartilhamento**: Compartilhar Pokémons nas redes sociais

- [ ] **Comparação**: Comparar stats de dois Pokémons

- [ ] **Gráficos**: Visualizar stats com gráficos (Chart.js)

---

##  Contribuindo

Contribuições são bem-vindas! Siga os passos:

1. Faça um fork do projeto

1. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)

1. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)

1. Push para a branch (`git push origin feature/MinhaFeature`)

1. Abra um Pull Request

---

##  Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

##  Contato

**Seu Nome**

- GitHub: [@Tuts-Due](https://github.com/seu-usuario)

- LinkedIn: [Arthur Dué](https://linkedin.com/in/seu-perfil)

- Email: [arthur.due97@gmail.com](mailto:seu.email@exemplo.com)

---

## 🙏 Agradecimentos

- [PokéAPI](https://pokeapi.co/) - Pela API gratuita e completa

- [Expo](https://expo.dev/) - Pela plataforma incrível de desenvolvimento

- [React Native Community](https://reactnative.dev/community/overview) - Pelo suporte e recursos

---

## 📊 Status do Projeto

✅ **Versão 1.0** - Funcionalidades básicas implementadas

- [x] Listagem de Pokémons

- [x] Busca por nome/ID

- [x] Filtro por tipo

- [x] Ordenação

- [x] Cache local (SQLite)

- [x] Modal de detalhes

- [ ] Testes automatizados

- [ ] Deploy na Play Store / App Store

---

**Desenvolvido com ❤️ e ⚡ por [Seu Nome]**

---

## 🐛 Problemas Conhecidos

### **Database is Locked**

**Status**: ✅ Resolvido

**Causa**: Múltiplas operações simultâneas no banco de dados.

**Solução**: Implementado Singleton Pattern, Mutex, e PRAGMA busy_timeout.

---

### **Duplicação de Pokémons**

**Status**: ✅ Resolvido

**Causa**: Inserções múltiplas sem verificação.

**Solução**: Verificação de contagem antes de inserir + `INSERT OR IGNORE`.

---

## 📚 Recursos Adicionais

- [Documentação do React Native](https://reactnative.dev/docs/getting-started)

- [Documentação do Expo](https://docs.expo.dev/)

- [Documentação da PokéAPI](https://pokeapi.co/docs/v2)

- [Documentação do SQLite](https://www.sqlite.org/docs.html)

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**⭐ Se este projeto te ajudou, considere dar uma estrela no GitHub!**

