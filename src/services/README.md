# Serviços de API

Esta pasta contém todos os serviços para comunicação com a API do backend.

## Estrutura

- `api.js` - Cliente HTTP base (não usar diretamente)
- `auth.service.js` - Serviços de autenticação
- `servico.service.js` - Serviços de serviços
- `agendamento.service.js` - Serviços de agendamentos
- `dica.service.js` - Serviços de dicas
- `index.js` - Exporta todos os serviços

## Como Usar

### Importar um serviço

```javascript
import { authService, servicoService } from '@/services'
// ou
import authService from '@/services/auth.service.js'
```

### Exemplo de uso em um componente Vue

```vue
<script setup>
import { ref, onMounted } from 'vue'
import { servicoService } from '@/services'

const servicos = ref([])
const loading = ref(false)
const error = ref(null)

async function carregarServicos() {
  loading.value = true
  error.value = null
  
  try {
    const response = await servicoService.listar(true)
    servicos.value = response.data
  } catch (err) {
    error.value = err.message
    console.error('Erro ao carregar serviços:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  carregarServicos()
})
</script>
```

### Exemplo de login

```vue
<script setup>
import { ref } from 'vue'
import { authService } from '@/services'
import { useRouter } from 'vue-router'

const email = ref('')
const senha = ref('')
const loading = ref(false)
const error = ref(null)
const router = useRouter()

async function fazerLogin() {
  loading.value = true
  error.value = null
  
  try {
    const response = await authService.login(email.value, senha.value)
    // Token é salvo automaticamente
    router.push('/dashboard')
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
</script>
```

### Tratamento de erros

Todos os serviços lançam erros padronizados:

```javascript
try {
  await servicoService.criar(dados)
} catch (error) {
  // error.message - Mensagem de erro
  // error.code - Código do erro (ex: 'VALIDATION_ERROR', 'NOT_FOUND')
  // error.status - Status HTTP (ex: 400, 404, 500)
  // error.details - Detalhes adicionais (se houver)
  
  if (error.code === 'VALIDATION_ERROR') {
    // Tratar erro de validação
  } else if (error.status === 401) {
    // Não autorizado - redirecionar para login
  }
}
```

## Configuração

A URL da API é configurada em `src/config/api.js` ou através da variável de ambiente `VITE_API_URL`.

Por padrão, usa: `http://localhost:3001/api`


