# DataCite URLs - Gerenciador de DOIs

Interface web moderna para gerenciar e atualizar URLs de DOIs do DataCite.

## Funcionalidades

- 📋 Listar todos os DOIs de um repositório DataCite
- 🔍 Filtrar DOIs que precisam de atualização
- ✏️ Editar URLs de DOIs individualmente
- 🔄 Atualização automática de URLs (substituição de domínio)
- 📊 Visualização de estados dos DOIs (draft, registered, findable)
- 🎨 Interface moderna com shadcn/ui

## Pré-requisitos

- Node.js 18+ 
- Conta DataCite com credenciais de repositório
- Client ID do DataCite

## Configuração

1. Clone o repositório e instale as dependências:

```bash
npm install
```

2. Crie um arquivo `.env.local` na raiz do projeto com as seguintes variáveis:

```env
DATACITE_CLIENT_ID=seu_client_id        # repository/client ID (usado como usuário)
DATACITE_PASS=sua_senha                 # senha do repositório
DATACITE_USER=seu_client_id             # opcional, por padrão usamos o DATACITE_CLIENT_ID
URL_DOMAIN=dominio-antigo.com
NEW_URL_DOMAIN=dominio-novo.com
```

### Variáveis de Ambiente

- `DATACITE_CLIENT_ID`: Repository/Client ID do repositório (usado para autenticação e listagem)
- `DATACITE_PASS`: Senha do repositório DataCite
- `DATACITE_USER`: Opcional. Caso não informado, usamos o `DATACITE_CLIENT_ID` (recomendado)
- `URL_DOMAIN`: Domínio antigo que será substituído
- `NEW_URL_DOMAIN`: Novo domínio para substituição

## Executando o Projeto

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

## Estrutura do Projeto

```
datacite-urls/
├── app/
│   ├── api/
│   │   └── dois/
│   │       ├── route.ts              # Listar DOIs
│   │       └── [id]/
│   │           ├── route.ts          # Atualizar DOI
│   │           └── auto-update/
│   │               └── route.ts      # Atualização automática
│   ├── page.tsx                      # Página principal
│   └── layout.tsx                    # Layout da aplicação
├── components/
│   ├── ui/                           # Componentes shadcn/ui
│   ├── doi-list.tsx                  # Lista de DOIs
│   └── update-url-dialog.tsx          # Dialog para editar URL
└── lib/
    ├── datacite.ts                   # Cliente API DataCite
    ├── types.ts                      # Tipos TypeScript
    └── utils.ts                      # Utilitários
```

## Uso

### Listar DOIs

A página principal exibe automaticamente todos os DOIs do repositório configurado.

### Filtrar DOIs

Use os botões de filtro no topo da página:
- **Todos**: Mostra todos os DOIs
- **Precisa Atualizar**: Mostra apenas DOIs que contêm o `URL_DOMAIN` configurado

### Editar URL

1. Clique no botão "Editar" ao lado do DOI desejado
2. Modifique a URL no dialog
3. Clique em "Atualizar"

### Atualização Automática

Para DOIs que precisam de atualização (marcados com badge vermelho):
1. Clique no botão "Atualizar"
2. A URL será automaticamente atualizada substituindo `URL_DOMAIN` por `NEW_URL_DOMAIN`

## Tecnologias

- **Next.js 16** - Framework React
- **TypeScript** - Tipagem estática
- **shadcn/ui** - Componentes UI
- **Tailwind CSS** - Estilização
- **Axios** - Cliente HTTP
- **DataCite REST API** - API do DataCite

## Documentação

- [DataCite REST API](https://support.datacite.org/docs/api)
- [Atualizando Metadados com REST API](https://support.datacite.org/docs/updating-metadata-with-the-rest-api)

## Licença

Este projeto é privado.
