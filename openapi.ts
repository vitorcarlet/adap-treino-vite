export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'AdapTreino API',
    version: '1.0.0',
    description: 'API REST para o sistema AdapTreino - Gestão de atletas, treinos e performance',
    contact: {
      name: 'AdapTreino',
      email: 'support@adaptreino.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:3333',
      description: 'Development server',
    },
  ],
  tags: [
    { name: 'Authentication', description: 'Autenticação e gerenciamento de tokens' },
    { name: 'Athletes', description: 'Gerenciamento de atletas' },
    { name: 'Goals', description: 'Metas e objetivos dos atletas' },
    { name: 'Sports', description: 'Esportes disponíveis' },
    { name: 'Training Models', description: 'Modelos de treino' },
    { name: 'Athlete Groups', description: 'Grupos de atletas' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT access token obtido através do endpoint de login',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'string',
            description: 'Mensagem de erro',
          },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string' },
          image: { type: 'string', nullable: true },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'user@example.com' },
          password: { type: 'string', format: 'password', example: 'password123' },
        },
      },
      LoginResponse: {
        type: 'object',
        properties: {
          accessToken: { type: 'string', description: 'JWT access token válido por 15 minutos' },
          user: { $ref: '#/components/schemas/User' },
        },
      },
      Athlete: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          photo: { type: 'string', nullable: true },
          birthDate: { type: 'string', format: 'date', nullable: true },
          gender: { type: 'string', enum: ['male', 'female', 'other'], nullable: true },
          height: { type: 'number', nullable: true, description: 'Altura em cm' },
          weight: { type: 'number', nullable: true, description: 'Peso em kg' },
          notes: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          age: { type: 'integer', nullable: true },
          sports: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                name: { type: 'string' },
                isMain: { type: 'boolean' },
              },
            },
          },
        },
      },
      CreateAthleteRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'João Silva' },
          photo: { type: 'string', nullable: true },
          birthDate: { type: 'string', format: 'date', example: '2000-05-15' },
          gender: { type: 'string', enum: ['male', 'female', 'other'] },
          height: { type: 'number', example: 175 },
          weight: { type: 'number', example: 70 },
          notes: { type: 'string' },
        },
      },
      Sport: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
        },
      },
      Goal: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          athleteId: { type: 'integer' },
          title: { type: 'string' },
          description: { type: 'string', nullable: true },
          targetValue: { type: 'number' },
          currentValue: { type: 'number' },
          unit: { type: 'string' },
          deadline: { type: 'string', format: 'date', nullable: true },
          status: { type: 'string', enum: ['active', 'completed', 'expired'] },
          metadata: { type: 'object' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateGoalRequest: {
        type: 'object',
        required: ['title', 'targetValue', 'unit'],
        properties: {
          title: { type: 'string', example: 'Melhorar tempo 100m' },
          description: { type: 'string' },
          targetValue: { type: 'number', example: 11.8 },
          currentValue: { type: 'number', example: 12.5 },
          unit: { type: 'string', example: 'segundos' },
          deadline: { type: 'string', format: 'date' },
          metadata: { type: 'object' },
        },
      },
      TrainingModel: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          description: { type: 'string', nullable: true },
          sportId: { type: 'integer' },
          sport: { $ref: '#/components/schemas/Sport' },
          fields: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                key: { type: 'string' },
                label: { type: 'string' },
                fieldType: { type: 'string', enum: ['text', 'number', 'date', 'boolean', 'choice'] },
                unit: { type: 'string', nullable: true },
                sortOrder: { type: 'integer' },
                isRequired: { type: 'boolean' },
              },
            },
          },
        },
      },
      AthleteGroup: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          description: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          members: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                athlete: {
                  type: 'object',
                  properties: {
                    id: { type: 'integer' },
                    name: { type: 'string' },
                    photo: { type: 'string', nullable: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login',
        description: 'Autentica usuário e retorna access token e refresh token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login bem-sucedido',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginResponse' },
              },
            },
            headers: {
              'Set-Cookie': {
                description: 'Refresh token em cookie HTTP-only',
                schema: { type: 'string' },
              },
            },
          },
          '401': {
            description: 'Credenciais inválidas',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Authentication'],
        summary: 'Renovar access token',
        description: 'Renova o access token usando o refresh token armazenado em cookie',
        responses: {
          '200': {
            description: 'Token renovado com sucesso',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    ok: { type: 'boolean' },
                    accessToken: { type: 'string' },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Refresh token inválido ou expirado',
          },
        },
      },
      put: {
        tags: ['Authentication'],
        summary: 'Gerar refresh token',
        description: 'Gera um novo refresh token para a sessão atual',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Refresh token gerado',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    ok: { type: 'boolean' },
                  },
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Authentication'],
        summary: 'Logout',
        description: 'Revoga o refresh token (logout)',
        responses: {
          '200': {
            description: 'Logout bem-sucedido',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    ok: { type: 'boolean' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/athletes': {
      get: {
        tags: ['Athletes'],
        summary: 'Listar atletas',
        description: 'Lista todos os atletas com filtros opcionais',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'search',
            in: 'query',
            description: 'Buscar por nome',
            schema: { type: 'string' },
          },
          {
            name: 'gender',
            in: 'query',
            description: 'Filtrar por gênero',
            schema: { type: 'string', enum: ['male', 'female', 'other', 'all'] },
          },
        ],
        responses: {
          '200': {
            description: 'Lista de atletas',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Athlete' },
                },
              },
            },
          },
          '401': { description: 'Não autenticado' },
        },
      },
      post: {
        tags: ['Athletes'],
        summary: 'Criar atleta',
        description: 'Cria um novo atleta',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateAthleteRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Atleta criado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Athlete' },
              },
            },
          },
        },
      },
    },
    '/api/athletes/{id}': {
      get: {
        tags: ['Athletes'],
        summary: 'Buscar atleta por ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          '200': {
            description: 'Dados do atleta',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Athlete' },
              },
            },
          },
          '404': { description: 'Atleta não encontrado' },
        },
      },
      put: {
        tags: ['Athletes'],
        summary: 'Atualizar atleta',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateAthleteRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Atleta atualizado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Athlete' },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Athletes'],
        summary: 'Deletar atleta',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          '200': {
            description: 'Atleta deletado',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/athletes/{id}/goals': {
      get: {
        tags: ['Goals'],
        summary: 'Listar metas do atleta',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          '200': {
            description: 'Lista de metas',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Goal' },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Goals'],
        summary: 'Criar meta para atleta',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateGoalRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Meta criada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Goal' },
              },
            },
          },
        },
      },
    },
    '/api/athletes/{id}/goals/{goalId}': {
      get: {
        tags: ['Goals'],
        summary: 'Buscar meta específica',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
          {
            name: 'goalId',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          '200': {
            description: 'Detalhes da meta',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Goal' },
              },
            },
          },
        },
      },
      patch: {
        tags: ['Goals'],
        summary: 'Atualizar meta',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
          {
            name: 'goalId',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateGoalRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Meta atualizada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Goal' },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Goals'],
        summary: 'Deletar meta',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
          {
            name: 'goalId',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          '200': { description: 'Meta deletada' },
        },
      },
    },
    '/api/goals/{goalId}/progress': {
      post: {
        tags: ['Goals'],
        summary: 'Adicionar progresso à meta',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'goalId',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  value: { type: 'number' },
                  date: { type: 'string', format: 'date' },
                  notes: { type: 'string' },
                  updateCurrentValue: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Progresso adicionado' },
        },
      },
    },
    '/api/goals/{goalId}/progress/{historyId}': {
      patch: {
        tags: ['Goals'],
        summary: 'Atualizar registro de progresso (data / observação)',
        description:
          'historyId = id em goalHistory. Envie date ou dateRecorded e/ou notes (null limpa observação).',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'goalId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'historyId', in: 'path', required: true, schema: { type: 'integer' } },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  date: { type: 'string', description: 'ISO ou formato aceito pelo backend' },
                  dateRecorded: { type: 'string' },
                  notes: { type: 'string', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Registro atualizado',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'integer' },
                    goalId: { type: 'integer' },
                    currentValue: { type: 'number' },
                    date: { type: 'string' },
                    dateRecorded: { type: 'string' },
                    notes: { type: 'string', nullable: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/athletes/{athleteId}/goals/{goalId}/progress/{historyId}': {
      patch: {
        tags: ['Goals'],
        summary: 'Atualizar registro de progresso (com validação de atleta)',
        description: 'Igual a PATCH /api/goals/{goalId}/progress/{historyId}, mas confere se a meta pertence ao atleta.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'athleteId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'goalId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'historyId', in: 'path', required: true, schema: { type: 'integer' } },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  date: { type: 'string' },
                  dateRecorded: { type: 'string' },
                  notes: { type: 'string', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Registro atualizado',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'integer' },
                    goalId: { type: 'integer' },
                    currentValue: { type: 'number' },
                    date: { type: 'string' },
                    dateRecorded: { type: 'string' },
                    notes: { type: 'string', nullable: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/goals/{goalId}/status': {
      patch: {
        tags: ['Goals'],
        summary: 'Atualizar status da meta',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'goalId',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: {
                    type: 'string',
                    enum: ['active', 'completed', 'expired'],
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Status atualizado' },
        },
      },
    },
    '/api/sports': {
      get: {
        tags: ['Sports'],
        summary: 'Listar esportes',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Lista de esportes',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Sport' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Sports'],
        summary: 'Criar esporte',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Futebol' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Esporte criado' },
        },
      },
    },
    '/api/training-models': {
      get: {
        tags: ['Training Models'],
        summary: 'Listar modelos de treino',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Lista de modelos',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/TrainingModel' },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Training Models'],
        summary: 'Criar modelo de treino',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'sportId'],
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  sportId: { type: 'integer' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Modelo criado' },
        },
      },
    },
    '/api/training-models/{id}': {
      get: {
        tags: ['Training Models'],
        summary: 'Buscar modelo por ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          '200': {
            description: 'Dados do modelo',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TrainingModel' },
              },
            },
          },
        },
      },
      put: {
        tags: ['Training Models'],
        summary: 'Atualizar modelo',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          '200': { description: 'Modelo atualizado' },
        },
      },
      delete: {
        tags: ['Training Models'],
        summary: 'Deletar modelo (soft delete)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          '200': { description: 'Modelo deletado' },
        },
      },
    },
    '/api/athlete-groups': {
      get: {
        tags: ['Athlete Groups'],
        summary: 'Listar grupos de atletas',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Lista de grupos',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/AthleteGroup' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Athlete Groups'],
        summary: 'Criar grupo de atletas',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'athleteIds'],
                properties: {
                  name: { type: 'string', example: 'Time Principal' },
                  description: { type: 'string' },
                  athleteIds: {
                    type: 'array',
                    items: { type: 'integer' },
                    example: [1, 2, 3],
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Grupo criado' },
        },
      },
    },
  },
}
