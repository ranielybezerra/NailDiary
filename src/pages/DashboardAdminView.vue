<script setup>
import '@/styles/dashboardAdmin.css'
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { servicoService, agendamentoService, dicaService, authService, configuracaoService } from '@/services'
import { Sparkles, X, Edit, Trash2, Plus, Settings, Calendar, BookOpen, Scissors, Power, ToggleLeft, ToggleRight, BarChart3, DollarSign, Users, Archive, ArchiveRestore } from 'lucide-vue-next'
import TopBar from '@/components/TopBar.vue'
import { useToast } from '@/composables/useToast'
import { useConfirmModal } from '@/composables/useConfirmModal'
import ConfirmModal from '@/components/ConfirmModal.vue'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement } from 'chart.js'
import { Bar, Line, Pie } from 'vue-chartjs'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

const { showSuccess, showError, showWarning } = useToast()
const { showConfirm, confirmConfig, showConfirmDialog, handleConfirm, handleCancel } = useConfirmModal()

const router = useRouter()

// Estado das abas
const activeTab = ref('services')
const changeTab = (tab) => {
  activeTab.value = tab
  if (tab === 'services') carregarServicos()
  if (tab === 'schedules') carregarAgendamentos()
  if (tab === 'tips') carregarDicas()
  if (tab === 'settings') carregarConfiguracoes()
  if (tab === 'stats') carregarEstatisticas()
  if (tab === 'archived') carregarArquivados()
}

// Estado geral
const loading = ref(false)
const error = ref(null)
const usuario = ref(null)

// Serviços
const services = ref([])
const servicoEditando = ref(null)
const mostrarFormularioServico = ref(false)
const formularioServico = ref({
  nome: '',
  descricao: '',
  duracao: 60,
  preco: '',
  icone: '',
  ativo: true
})
const salvandoServico = ref(false)

// Agendamentos
const schedules = ref([])
const agendamentoEditando = ref(null)

// Agendamentos Arquivados
const arquivados = ref([])
const carregandoArquivados = ref(false)
const buscaArquivados = ref('')

// Dicas
const tips = ref([])
const dicaEditando = ref(null)
const mostrarFormularioDica = ref(false)
const formularioDica = ref({
  titulo: '',
  conteudo: ''
})
const salvandoDica = ref(false)

// Configurações
const configuracaoDisponibilidade = ref({
  diasDisponiveis: [2, 3, 4, 5, 6], // Terça a Sábado (padrão)
  horarioInicio: 8,
  horarioFim: 18
})
const salvandoConfiguracao = ref(false)
const diasSemana = [
  { valor: 0, nome: 'Domingo', abreviacao: 'Dom' },
  { valor: 1, nome: 'Segunda', abreviacao: 'Seg' },
  { valor: 2, nome: 'Terça', abreviacao: 'Ter' },
  { valor: 3, nome: 'Quarta', abreviacao: 'Qua' },
  { valor: 4, nome: 'Quinta', abreviacao: 'Qui' },
  { valor: 5, nome: 'Sexta', abreviacao: 'Sex' },
  { valor: 6, nome: 'Sábado', abreviacao: 'Sáb' }
]

// Estatísticas
const estatisticas = ref({
  totalGanhos: 0,
  totalClientes: 0,
  porServico: [],
  porDia: [],
  porMes: []
})
const carregandoEstatisticas = ref(false)
const filtroEstatisticas = ref({
  tipo: 'mes', // 'dia', 'mes', 'todos'
  dataInicio: null,
  dataFim: null
})

// Verificar autenticação
const verificarAutenticacao = async () => {
  if (!authService.isAuthenticated()) {
    router.push({ name: 'Login' })
    return false
  }
  
  try {
    const response = await authService.validateToken()
    usuario.value = response.data.usuario
    return true
  } catch (err) {
    authService.logout()
    router.push({ name: 'Login' })
    return false
  }
}

// Carregar serviços
const carregarServicos = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await servicoService.listar(false) // todos, incluindo inativos
    services.value = response.data || []
  } catch (err) {
    error.value = 'Erro ao carregar serviços'
    console.error(err)
  } finally {
    loading.value = false
  }
}

// Carregar agendamentos
const carregarAgendamentos = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await agendamentoService.listar()
    schedules.value = response.data || []
  } catch (err) {
    error.value = 'Erro ao carregar agendamentos'
    console.error(err)
  } finally {
    loading.value = false
  }
}

// Carregar dicas
const carregarDicas = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await dicaService.listar()
    tips.value = response.data || []
  } catch (err) {
    error.value = 'Erro ao carregar dicas'
    console.error(err)
  } finally {
    loading.value = false
  }
}

// Formatação
const formatarPreco = (preco) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(parseFloat(preco))
}

const formatarData = (data) => {
  if (!data) return ''
  return new Date(data).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatarDuracao = (minutos) => {
  if (minutos >= 1440) {
    const semanas = Math.floor(minutos / 10080)
    return semanas > 0 ? `${semanas} semana${semanas > 1 ? 's' : ''}` : `${Math.floor(minutos / 1440)} dia${Math.floor(minutos / 1440) > 1 ? 's' : ''}`
  }
  return `${minutos}min`
}

// Abrir formulário de novo serviço
const abrirFormularioNovoServico = () => {
  formularioServico.value = {
    nome: '',
    descricao: '',
    duracao: 60,
    preco: '',
    icone: '',
    ativo: true
  }
  servicoEditando.value = null
  mostrarFormularioServico.value = true
}

// Fechar formulário
const fecharFormularioServico = () => {
  mostrarFormularioServico.value = false
  servicoEditando.value = null
  formularioServico.value = {
    nome: '',
    descricao: '',
    duracao: 60,
    preco: '',
    icone: '',
    ativo: true
  }
}

// Salvar serviço (criar ou editar)
const salvarServico = async () => {
  // Validações
  if (!formularioServico.value.nome || formularioServico.value.nome.trim().length < 2) {
    showError('O nome do serviço deve ter pelo menos 2 caracteres')
    return
  }

  if (!formularioServico.value.duracao || formularioServico.value.duracao < 15 || formularioServico.value.duracao > 480) {
    showError('A duração deve estar entre 15 e 480 minutos')
    return
  }

  if (!formularioServico.value.preco || parseFloat(formularioServico.value.preco) < 0) {
    showError('O preço deve ser um valor válido maior ou igual a zero')
    return
  }

  salvandoServico.value = true
  error.value = null

  try {
    const dadosServico = {
      nome: formularioServico.value.nome.trim(),
      descricao: formularioServico.value.descricao.trim() || null,
      duracao: parseInt(formularioServico.value.duracao),
      preco: parseFloat(formularioServico.value.preco),
      icone: formularioServico.value.icone.trim() || null,
      ativo: formularioServico.value.ativo
    }

    if (servicoEditando.value) {
      // Editar serviço existente
      await servicoService.atualizar(servicoEditando.value.id, dadosServico)
      showSuccess('Serviço atualizado com sucesso!')
    } else {
      // Criar novo serviço
      await servicoService.criar(dadosServico)
      showSuccess('Serviço criado com sucesso!')
    }

    await carregarServicos()
    fecharFormularioServico()
  } catch (err) {
    error.value = err.message || 'Erro ao salvar serviço'
    showError('Erro ao salvar serviço: ' + (err.message || 'Erro desconhecido'))
  } finally {
    salvandoServico.value = false
  }
}

// Editar serviço
const editarServico = (servico) => {
  servicoEditando.value = servico
  formularioServico.value = {
    nome: servico.nome || '',
    descricao: servico.descricao || '',
    duracao: servico.duracao || 60,
    preco: servico.preco ? parseFloat(servico.preco).toString() : '',
    icone: servico.icone || '',
    ativo: servico.ativo !== undefined ? servico.ativo : true
  }
  mostrarFormularioServico.value = true
}

// Ações de serviços
const inativarServico = async (servico) => {
  const confirmed = await showConfirmDialog(
    `Deseja realmente ${servico.ativo ? 'inativar' : 'ativar'} o serviço "${servico.nome}"?`,
    {
      title: servico.ativo ? 'Inativar Serviço' : 'Ativar Serviço',
      confirmText: servico.ativo ? 'Inativar' : 'Ativar'
    }
  )
  if (!confirmed) return
  
  try {
    if (servico.ativo) {
      await servicoService.inativar(servico.id)
      showSuccess('Serviço inativado com sucesso!')
    } else {
      await servicoService.ativar(servico.id)
      showSuccess('Serviço ativado com sucesso!')
    }
    await carregarServicos()
  } catch (err) {
    showError('Erro ao atualizar serviço: ' + err.message)
  }
}

const excluirServico = async (servico) => {
  const confirmed = await showConfirmDialog(
    `Deseja realmente excluir permanentemente o serviço "${servico.nome}"?`,
    {
      title: 'Excluir Serviço',
      confirmText: 'Excluir',
      cancelText: 'Cancelar'
    }
  )
  if (!confirmed) return
  
  try {
    await servicoService.excluir(servico.id)
    showSuccess('Serviço excluído com sucesso!')
    await carregarServicos()
  } catch (err) {
    showError('Erro ao excluir serviço: ' + err.message)
  }
}

// Ações de agendamentos
const atualizarStatusAgendamento = async (agendamento, novoStatus) => {
  try {
    await agendamentoService.atualizarStatus(agendamento.id, novoStatus)
    showSuccess('Status atualizado com sucesso!')
    // Se foi marcado como concluído, ele será arquivado automaticamente
    if (novoStatus === 'CONCLUIDO') {
      showSuccess('Agendamento concluído e arquivado automaticamente!')
      // Sempre recarregar estatísticas quando um agendamento é concluído
      // para garantir que os valores estejam atualizados
      await carregarEstatisticas()
    }
    await carregarAgendamentos()
  } catch (err) {
    showError('Erro ao atualizar status: ' + err.message)
  }
}

// Excluir agendamento cancelado
const excluirAgendamento = async (agendamento) => {
  const confirmed = await showConfirmDialog(
    `Deseja realmente excluir permanentemente o agendamento de "${agendamento.clienteNome}"?\n\nEsta ação não pode ser desfeita.`,
    {
      title: 'Excluir Agendamento',
      confirmText: 'Excluir',
      cancelText: 'Cancelar'
    }
  )
  if (!confirmed) return
  
  try {
    await agendamentoService.excluir(agendamento.id)
    showSuccess('Agendamento excluído com sucesso!')
    await carregarAgendamentos()
  } catch (err) {
    showError('Erro ao excluir agendamento: ' + err.message)
  }
}

// Carregar agendamentos arquivados
const carregarArquivados = async () => {
  carregandoArquivados.value = true
  error.value = null
  try {
    const response = await agendamentoService.listarArquivados({})
    arquivados.value = response.data || []
  } catch (err) {
    error.value = 'Erro ao carregar agendamentos arquivados'
    console.error('Erro detalhado:', err)
    if (err.details) {
      console.error('Detalhes da validação:', err.details)
    }
  } finally {
    carregandoArquivados.value = false
  }
}

// Filtrar arquivados por busca
const arquivadosFiltrados = computed(() => {
  if (!buscaArquivados.value || buscaArquivados.value.trim() === '') {
    return arquivados.value
  }
  
  const termo = buscaArquivados.value.toLowerCase().trim()
  
  return arquivados.value.filter(agendamento => {
    const nome = (agendamento.clienteNome || '').toLowerCase()
    const email = (agendamento.clienteEmail || '').toLowerCase()
    const telefone = (agendamento.clienteTelefone || '').toLowerCase()
    const servico = (agendamento.servico?.nome || '').toLowerCase()
    const dataFormatada = formatarData(agendamento.dataHora).toLowerCase()
    
    return nome.includes(termo) || 
           email.includes(termo) || 
           telefone.includes(termo) || 
           servico.includes(termo) ||
           dataFormatada.includes(termo)
  })
})

// Desarquivar agendamento
const desarquivarAgendamento = async (agendamento) => {
  const confirmed = await showConfirmDialog(
    `Deseja realmente desarquivar o agendamento de "${agendamento.clienteNome}"?`,
    {
      title: 'Desarquivar Agendamento',
      confirmText: 'Desarquivar',
      cancelText: 'Cancelar'
    }
  )
  if (!confirmed) return
  
  try {
    await agendamentoService.desarquivar(agendamento.id)
    showSuccess('Agendamento desarquivado com sucesso!')
    await carregarArquivados()
  } catch (err) {
    showError('Erro ao desarquivar agendamento: ' + err.message)
  }
}

// Abrir formulário de nova dica
const abrirFormularioNovaDica = () => {
  formularioDica.value = {
    titulo: '',
    conteudo: ''
  }
  dicaEditando.value = null
  mostrarFormularioDica.value = true
}

// Fechar formulário de dica
const fecharFormularioDica = () => {
  mostrarFormularioDica.value = false
  dicaEditando.value = null
  formularioDica.value = {
    titulo: '',
    conteudo: ''
  }
}

// Salvar dica (criar ou editar)
const salvarDica = async () => {
  // Validações
  if (!formularioDica.value.titulo || formularioDica.value.titulo.trim().length < 3) {
    showError('O título da dica deve ter pelo menos 3 caracteres')
    return
  }

  if (formularioDica.value.titulo.trim().length > 200) {
    showError('O título da dica deve ter no máximo 200 caracteres')
    return
  }

  if (!formularioDica.value.conteudo || formularioDica.value.conteudo.trim().length < 10) {
    showError('O conteúdo da dica deve ter pelo menos 10 caracteres')
    return
  }

  if (formularioDica.value.conteudo.trim().length > 5000) {
    showError('O conteúdo da dica deve ter no máximo 5000 caracteres')
    return
  }

  salvandoDica.value = true
  error.value = null

  try {
    const dadosDica = {
      titulo: formularioDica.value.titulo.trim(),
      conteudo: formularioDica.value.conteudo.trim()
    }

    if (dicaEditando.value) {
      // Editar dica existente
      await dicaService.atualizar(dicaEditando.value.id, dadosDica)
      showSuccess('Dica atualizada com sucesso!')
    } else {
      // Criar nova dica
      await dicaService.criar(dadosDica)
      showSuccess('Dica criada com sucesso!')
    }

    await carregarDicas()
    fecharFormularioDica()
  } catch (err) {
    error.value = err.message || 'Erro ao salvar dica'
    showError('Erro ao salvar dica: ' + (err.message || 'Erro desconhecido'))
  } finally {
    salvandoDica.value = false
  }
}

// Editar dica
const editarDica = (dica) => {
  dicaEditando.value = dica
  formularioDica.value = {
    titulo: dica.titulo || '',
    conteudo: dica.conteudo || ''
  }
  mostrarFormularioDica.value = true
}

// Ações de dicas
const excluirDica = async (dica) => {
  const confirmed = await showConfirmDialog(
    `Deseja realmente excluir a dica "${dica.titulo}"?`,
    {
      title: 'Excluir Dica',
      confirmText: 'Excluir'
    }
  )
  if (!confirmed) return
  
  try {
    await dicaService.excluir(dica.id)
    showSuccess('Dica excluída com sucesso!')
    await carregarDicas()
  } catch (err) {
    showError('Erro ao excluir dica: ' + err.message)
  }
}

// Carregar configurações
const carregarConfiguracoes = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await configuracaoService.obterDisponibilidade()
    if (response.data) {
      configuracaoDisponibilidade.value = {
        diasDisponiveis: response.data.diasDisponiveis || [2, 3, 4, 5, 6],
        horarioInicio: response.data.horarioInicio || 8,
        horarioFim: response.data.horarioFim || 18
      }
    }
  } catch (err) {
    error.value = 'Erro ao carregar configurações'
    console.error(err)
  } finally {
    loading.value = false
  }
}

// Salvar configurações de disponibilidade
const salvarConfiguracaoDisponibilidade = async () => {
  // Validações
  if (configuracaoDisponibilidade.value.diasDisponiveis.length === 0) {
    showError('Selecione pelo menos um dia disponível')
    return
  }

  if (configuracaoDisponibilidade.value.horarioInicio >= configuracaoDisponibilidade.value.horarioFim) {
    showError('O horário de início deve ser menor que o horário de fim')
    return
  }

  salvandoConfiguracao.value = true
  error.value = null

  try {
    await configuracaoService.salvarDisponibilidade(configuracaoDisponibilidade.value)
    showSuccess('Configurações salvas com sucesso!')
  } catch (err) {
    error.value = err.message || 'Erro ao salvar configurações'
    showError('Erro ao salvar configurações: ' + (err.message || 'Erro desconhecido'))
  } finally {
    salvandoConfiguracao.value = false
  }
}

// Toggle dia disponível
const toggleDiaDisponivel = (diaValor) => {
  const index = configuracaoDisponibilidade.value.diasDisponiveis.indexOf(diaValor)
  if (index > -1) {
    configuracaoDisponibilidade.value.diasDisponiveis.splice(index, 1)
  } else {
    configuracaoDisponibilidade.value.diasDisponiveis.push(diaValor)
    configuracaoDisponibilidade.value.diasDisponiveis.sort()
  }
}

// Verificar se dia está disponível
const isDiaDisponivel = (diaValor) => {
  return configuracaoDisponibilidade.value.diasDisponiveis.includes(diaValor)
}

const getStatusClass = (status) => {
  const statusMap = {
    'PENDENTE': 'status-pendente',
    'CONFIRMADO': 'status-confirmado',
    'CANCELADO': 'status-cancelado',
    'CONCLUIDO': 'status-concluido'
  }
  return statusMap[status] || 'status-pendente'
}

const getStatusLabel = (status) => {
  const statusMap = {
    'PENDENTE': 'Pendente',
    'CONFIRMADO': 'Confirmado',
    'CANCELADO': 'Cancelado',
    'CONCLUIDO': 'Concluído'
  }
  return statusMap[status] || status
}

// Carregar estatísticas
const carregarEstatisticas = async () => {
  carregandoEstatisticas.value = true
  error.value = null
  try {
    const filters = {}
    
    // Aplicar filtros de data se necessário
    if (filtroEstatisticas.value.tipo === 'personalizado' && filtroEstatisticas.value.dataInicio && filtroEstatisticas.value.dataFim) {
      // Período personalizado
      filters.dataInicio = filtroEstatisticas.value.dataInicio
      filters.dataFim = filtroEstatisticas.value.dataFim
    } else if (filtroEstatisticas.value.tipo === 'mes') {
      // Últimos 12 meses por padrão (incluindo o mês atual)
      const hoje = new Date()
      const dataFim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 23, 59, 59, 999)
      
      // 12 meses atrás (11 meses + mês atual = 12 meses)
      // setMonth lida automaticamente com mudanças de ano
      const dataInicio = new Date(hoje)
      dataInicio.setMonth(dataInicio.getMonth() - 11)
      dataInicio.setDate(1) // Primeiro dia do mês
      dataInicio.setHours(0, 0, 0, 0) // Início do dia
      
      filters.dataInicio = dataInicio.toISOString().split('T')[0]
      filters.dataFim = dataFim.toISOString().split('T')[0]
    } else if (filtroEstatisticas.value.tipo === 'dia') {
      // Últimos 30 dias por padrão (incluindo hoje)
      const hoje = new Date()
      const dataFim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 23, 59, 59, 999)
      
      // 30 dias atrás (29 dias + hoje = 30 dias)
      // Usar setTime para garantir cálculo correto mesmo com mudanças de mês/ano
      const dataInicio = new Date(hoje.getTime() - (29 * 24 * 60 * 60 * 1000))
      dataInicio.setHours(0, 0, 0, 0) // Início do dia
      
      filters.dataInicio = dataInicio.toISOString().split('T')[0]
      filters.dataFim = dataFim.toISOString().split('T')[0]
    }
    // Se tipo === 'todos', não enviar filtros de data (buscar todos os agendamentos)
    
    const response = await agendamentoService.obterEstatisticas(filters)
    estatisticas.value = response.data || {
      totalGanhos: 0,
      totalClientes: 0,
      porServico: [],
      porDia: [],
      porMes: []
    }
  } catch (err) {
    error.value = 'Erro ao carregar estatísticas'
    console.error(err)
  } finally {
    carregandoEstatisticas.value = false
  }
}

// Aplicar filtros de estatísticas
const aplicarFiltrosEstatisticas = () => {
  carregarEstatisticas()
}

// Dados para gráficos
const dadosGraficoGanhosPorMes = computed(() => {
  if (!estatisticas.value.porMes || estatisticas.value.porMes.length === 0) {
    return {
      labels: [],
      datasets: []
    }
  }
  
  const labels = estatisticas.value.porMes.map(item => {
    const [ano, mes] = item.mes.split('-')
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    return `${meses[parseInt(mes) - 1]}/${ano}`
  })
  
  const ganhos = estatisticas.value.porMes.map(item => Number(item.ganhos))
  
  return {
    labels,
    datasets: [{
      label: 'Ganhos (R$)',
      data: ganhos,
      backgroundColor: 'rgba(75, 192, 192, 0.6)',
      borderColor: 'rgba(75, 192, 192, 1)',
      borderWidth: 2
    }]
  }
})

const dadosGraficoGanhosPorDia = computed(() => {
  if (!estatisticas.value.porDia || estatisticas.value.porDia.length === 0) {
    return {
      labels: [],
      datasets: []
    }
  }
  
  // Limitar a 30 dias para não sobrecarregar o gráfico
  const ultimosDias = estatisticas.value.porDia.slice(-30)
  
  const labels = ultimosDias.map(item => {
    const data = new Date(item.data)
    return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  })
  
  const ganhos = ultimosDias.map(item => Number(item.ganhos))
  
  return {
    labels,
    datasets: [{
      label: 'Ganhos (R$)',
      data: ganhos,
      backgroundColor: 'rgba(54, 162, 235, 0.6)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 2,
      tension: 0.4
    }]
  }
})

const dadosGraficoServicos = computed(() => {
  if (!estatisticas.value.porServico || estatisticas.value.porServico.length === 0) {
    return {
      labels: [],
      datasets: []
    }
  }
  
  const labels = estatisticas.value.porServico.map(item => item.nome)
  const quantidades = estatisticas.value.porServico.map(item => item.quantidade)
  
  const cores = [
    'rgba(255, 99, 132, 0.6)',
    'rgba(54, 162, 235, 0.6)',
    'rgba(255, 206, 86, 0.6)',
    'rgba(75, 192, 192, 0.6)',
    'rgba(153, 102, 255, 0.6)',
    'rgba(255, 159, 64, 0.6)',
  ]
  
  return {
    labels,
    datasets: [{
      label: 'Quantidade de Serviços',
      data: quantidades,
      backgroundColor: labels.map((_, i) => cores[i % cores.length]),
      borderWidth: 2
    }]
  }
})

// Opções para gráficos de barras e linhas
const opcoesGrafico = {
  responsive: true,
  maintainAspectRatio: false,
  resizeDelay: 0,
  plugins: {
    legend: {
      display: true,
      position: 'top',
      labels: {
        boxWidth: 12,
        padding: 10,
        font: {
          size: 12
        }
      }
    },
    tooltip: {
      enabled: true,
      padding: 8,
      titleFont: {
        size: 12
      },
      bodyFont: {
        size: 11
      }
    }
  },
  scales: {
    x: {
      ticks: {
        maxRotation: 45,
        minRotation: 0,
        font: {
          size: 11
        }
      }
    },
    y: {
      ticks: {
        font: {
          size: 11
        }
      }
    }
  }
}

// Opções para gráfico de pizza (não tem scales)
const opcoesGraficoPizza = {
  responsive: true,
  maintainAspectRatio: false,
  resizeDelay: 0,
  plugins: {
    legend: {
      display: true,
      position: 'bottom',
      labels: {
        boxWidth: 12,
        padding: 8,
        font: {
          size: 11
        }
      }
    },
    tooltip: {
      enabled: true,
      padding: 8,
      titleFont: {
        size: 12
      },
      bodyFont: {
        size: 11
      }
    }
  }
}

const logout = async () => {
  await authService.logout()
  router.push({ name: 'Login' })
}

onMounted(async () => {
  const autenticado = await verificarAutenticacao()
  if (autenticado) {
    await carregarServicos()
  }
})
</script>

<template>
  <div class="mobile-container">
    <div class="dashboard-page">
      <TopBar 
        title="NailDiary Admin" 
        :subtitle="`Olá, ${usuario?.nome || 'Administrador'}`"
      >
        <template #actions>
          <button @click="logout" class="logout-btn">Sair</button>
        </template>
      </TopBar>

      <nav class="tabs">
        <div
          class="tab"
          :class="{ active: activeTab === 'services' }"
          @click="changeTab('services')"
        >
          <Scissors :size="18" />
          <span>Serviços</span>
        </div>
        <div
          class="tab"
          :class="{ active: activeTab === 'schedules' }"
          @click="changeTab('schedules')"
        >
          <Calendar :size="18" />
          <span>Agendamentos</span>
        </div>
        <div
          class="tab"
          :class="{ active: activeTab === 'tips' }"
          @click="changeTab('tips')"
        >
          <BookOpen :size="18" />
          <span>Dicas</span>
        </div>
        <div
          class="tab"
          :class="{ active: activeTab === 'stats' }"
          @click="changeTab('stats')"
        >
          <BarChart3 :size="18" />
          <span>Estatísticas</span>
        </div>
        <div
          class="tab"
          :class="{ active: activeTab === 'archived' }"
          @click="changeTab('archived')"
        >
          <Archive :size="18" />
          <span>Arquivados</span>
        </div>
        <div
          class="tab"
          :class="{ active: activeTab === 'settings' }"
          @click="changeTab('settings')"
        >
          <Settings :size="18" />
          <span>Configurações</span>
        </div>
      </nav>

      <div v-if="error" class="error-message">{{ error }}</div>

      <!-- Serviços -->
      <section v-if="activeTab === 'services'" class="tab-content">
        <h2 class="section-title">Gerenciar Serviços e Cursos</h2>
        <button class="add-btn" @click="abrirFormularioNovoServico">
          <Plus :size="18" />
          Novo Serviço
        </button>

        <div v-if="loading" class="loading">Carregando...</div>
        <div v-else class="list-item" v-for="service in services" :key="service.id">
          <div class="item-info">
            <div class="item-name">
              <Scissors v-if="!service.icone" :size="20" style="display: inline-block; vertical-align: middle; margin-right: 8px;" />
              <span v-else style="margin-right: 8px;">{{ service.icone }}</span>
              {{ service.nome }}
              <span v-if="!service.ativo" class="inactive-badge">(Inativo)</span>
            </div>
            <div class="item-details">
              {{ formatarDuracao(service.duracao) }} • {{ formatarPreco(service.preco) }}
              <span v-if="service.descricao"> • {{ service.descricao.substring(0, 50) }}...</span>
            </div>
          </div>
          <div class="item-actions">
            <button class="btn-action btn-edit" @click="editarServico(service)" title="Editar">
              <Edit :size="18" />
            </button>
            <button 
              class="btn-action btn-toggle" 
              @click="inativarServico(service)"
              :title="service.ativo ? 'Inativar' : 'Ativar'"
            >
              <Power v-if="service.ativo" :size="18" />
              <ToggleRight v-else :size="18" />
            </button>
            <button 
              class="btn-action btn-delete" 
              @click="excluirServico(service)"
              title="Excluir"
            >
              <Trash2 :size="18" />
            </button>
          </div>
        </div>
      </section>

      <!-- Modal de Formulário de Serviço -->
      <div v-if="mostrarFormularioServico" class="modal-overlay" @click.self="fecharFormularioServico">
        <div class="modal-content">
          <div class="modal-header">
            <h3>{{ servicoEditando ? 'Editar Serviço' : 'Novo Serviço' }}</h3>
            <button class="modal-close" @click="fecharFormularioServico">
              <X :size="20" />
            </button>
          </div>
          
          <form @submit.prevent="salvarServico" class="modal-form">
            <div class="form-group">
              <label>Nome do Serviço *</label>
              <input
                type="text"
                v-model="formularioServico.nome"
                placeholder="Ex: Manicure em Gel"
                required
                maxlength="100"
              />
            </div>

            <div class="form-group">
              <label>Descrição (opcional)</label>
              <textarea
                v-model="formularioServico.descricao"
                placeholder="Descreva o serviço..."
                rows="3"
                maxlength="500"
              ></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Duração (minutos) *</label>
                <input
                  type="number"
                  v-model.number="formularioServico.duracao"
                  placeholder="60"
                  min="15"
                  max="480"
                  required
                />
              </div>

              <div class="form-group">
                <label>Preço (R$) *</label>
                <input
                  type="number"
                  v-model.number="formularioServico.preco"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label>Ícone (emoji ou texto)</label>
              <input
                type="text"
                v-model="formularioServico.icone"
                placeholder="Ex: 💅 ou deixe vazio para usar ícone padrão"
                maxlength="10"
              />
            </div>

            <div class="form-group">
              <label class="checkbox-label">
                <input
                  type="checkbox"
                  v-model="formularioServico.ativo"
                />
                Serviço ativo
              </label>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-cancel" @click="fecharFormularioServico" :disabled="salvandoServico">
                Cancelar
              </button>
              <button type="submit" class="btn-save" :disabled="salvandoServico">
                {{ salvandoServico ? 'Salvando...' : (servicoEditando ? 'Atualizar' : 'Criar') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Agendamentos -->
      <section v-if="activeTab === 'schedules'" class="tab-content">
        <div class="section-header">
          <h2 class="section-title">Agendamentos</h2>
          <button class="btn-archived" @click="changeTab('archived')" title="Ver agendamentos arquivados">
            <Archive :size="18" />
            <span>Ver Arquivados</span>
          </button>
        </div>
        <div v-if="loading" class="loading">Carregando...</div>
        <div v-else-if="schedules.length === 0" class="empty-state">
          <p>Nenhum agendamento encontrado</p>
        </div>
        <div v-else class="list-item" v-for="s in schedules" :key="s.id">
          <div class="item-info">
            <div class="item-name">{{ s.clienteNome }} • {{ s.servico?.nome || 'Serviço' }}</div>
            <div class="item-details">
              {{ formatarData(s.dataHora) }}
              <span v-if="s.clienteTelefone"> • {{ s.clienteTelefone }}</span>
              <span v-if="s.clienteEmail"> • {{ s.clienteEmail }}</span>
            </div>
          </div>
          <div class="item-actions">
            <span :class="['status-badge', getStatusClass(s.status)]">
              {{ getStatusLabel(s.status) }}
            </span>
            <select 
              v-model="s.status" 
              @change="atualizarStatusAgendamento(s, s.status)"
              class="status-select"
            >
              <option value="PENDENTE">Pendente</option>
              <option value="CONFIRMADO">Confirmado</option>
              <option value="CANCELADO">Cancelado</option>
              <option value="CONCLUIDO">Concluído</option>
            </select>
            <button 
              v-if="s.status === 'CANCELADO'"
              class="btn-action btn-delete" 
              @click="excluirAgendamento(s)"
              title="Excluir permanentemente"
            >
              <Trash2 :size="18" />
            </button>
          </div>
        </div>
      </section>

      <!-- Dicas -->
      <section v-if="activeTab === 'tips'" class="tab-content">
        <h2 class="section-title">Gerenciar Dicas</h2>
        <button class="add-btn" @click="abrirFormularioNovaDica">
          <Plus :size="18" />
          Nova Dica
        </button>

        <div v-if="loading" class="loading">Carregando...</div>
        <div v-else class="list-item" v-for="t in tips" :key="t.id">
          <div class="item-info">
            <div class="item-name">{{ t.titulo }}</div>
            <div class="item-details">
              Publicado em: {{ formatarData(t.dataPublicacao) }}
              <span v-if="t.conteudo"> • {{ t.conteudo.substring(0, 50) }}...</span>
            </div>
          </div>
          <div class="item-actions">
            <button class="btn-action btn-edit" @click="editarDica(t)" title="Editar">
              <Edit :size="18" />
            </button>
            <button class="btn-action btn-delete" @click="excluirDica(t)" title="Excluir">
              <Trash2 :size="18" />
            </button>
          </div>
        </div>
      </section>

      <!-- Modal de Formulário de Dica -->
      <div v-if="mostrarFormularioDica" class="modal-overlay" @click.self="fecharFormularioDica">
        <div class="modal-content">
          <div class="modal-header">
            <h3>{{ dicaEditando ? 'Editar Dica' : 'Nova Dica' }}</h3>
            <button class="modal-close" @click="fecharFormularioDica">
              <X :size="20" />
            </button>
          </div>
          
          <form @submit.prevent="salvarDica" class="modal-form">
            <div class="form-group">
              <label>Título da Dica *</label>
              <input
                type="text"
                v-model="formularioDica.titulo"
                placeholder="Ex: Como cuidar das unhas em casa"
                required
                maxlength="200"
              />
              <small class="form-hint">{{ formularioDica.titulo.length }}/200 caracteres</small>
            </div>

            <div class="form-group">
              <label>Conteúdo da Dica *</label>
              <textarea
                v-model="formularioDica.conteudo"
                placeholder="Escreva o conteúdo completo da dica aqui..."
                rows="8"
                required
                maxlength="5000"
              ></textarea>
              <small class="form-hint">{{ formularioDica.conteudo.length }}/5000 caracteres</small>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-cancel" @click="fecharFormularioDica" :disabled="salvandoDica">
                Cancelar
              </button>
              <button type="submit" class="btn-save" :disabled="salvandoDica">
                {{ salvandoDica ? 'Salvando...' : (dicaEditando ? 'Atualizar' : 'Criar') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Estatísticas -->
      <section v-if="activeTab === 'stats'" class="tab-content">
        <h2 class="section-title">Estatísticas e Relatórios</h2>
        
        <!-- Cards de Resumo -->
        <div class="stats-cards">
          <div class="stat-card">
            <div class="stat-icon stat-icon-ganhos">
              <DollarSign :size="24" />
            </div>
            <div class="stat-content">
              <div class="stat-label">Total de Ganhos</div>
              <div class="stat-value">{{ formatarPreco(estatisticas.totalGanhos) }}</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon stat-icon-clientes">
              <Users :size="24" />
            </div>
            <div class="stat-content">
              <div class="stat-label">Clientes Atendidos</div>
              <div class="stat-value">{{ estatisticas.totalClientes }}</div>
            </div>
          </div>
        </div>

        <!-- Filtros -->
        <div class="stats-filters">
          <h3 class="stats-subtitle">Filtros</h3>
          <div class="filters-row">
            <div class="filter-group">
              <label>Tipo de Período</label>
              <select v-model="filtroEstatisticas.tipo" @change="aplicarFiltrosEstatisticas">
                <option value="dia">Últimos 30 dias</option>
                <option value="mes">Últimos 12 meses</option>
                <option value="todos">Todos os períodos</option>
                <option value="personalizado">Período personalizado</option>
              </select>
            </div>
            
            <div v-if="filtroEstatisticas.tipo === 'personalizado'" class="filter-group">
              <label>Data Início</label>
              <input
                type="date"
                v-model="filtroEstatisticas.dataInicio"
                @change="aplicarFiltrosEstatisticas"
              />
            </div>
            
            <div v-if="filtroEstatisticas.tipo === 'personalizado'" class="filter-group">
              <label>Data Fim</label>
              <input
                type="date"
                v-model="filtroEstatisticas.dataFim"
                @change="aplicarFiltrosEstatisticas"
              />
            </div>
          </div>
        </div>

        <!-- Gráficos -->
        <div v-if="carregandoEstatisticas" class="loading">Carregando estatísticas...</div>
        <div v-else class="stats-charts">
          <!-- Gráfico de Ganhos por Mês -->
          <div v-if="filtroEstatisticas.tipo === 'mes' || filtroEstatisticas.tipo === 'todos'" class="chart-container">
            <h3 class="chart-title">Ganhos por Mês</h3>
            <div class="chart-wrapper">
              <Bar
                v-if="dadosGraficoGanhosPorMes.labels.length > 0"
                :data="dadosGraficoGanhosPorMes"
                :options="opcoesGrafico"
              />
              <div v-else class="chart-empty">Nenhum dado disponível para este período</div>
            </div>
          </div>

          <!-- Gráfico de Ganhos por Dia -->
          <div v-if="filtroEstatisticas.tipo === 'dia' || filtroEstatisticas.tipo === 'personalizado'" class="chart-container">
            <h3 class="chart-title">Ganhos por Dia</h3>
            <div class="chart-wrapper">
              <Line
                v-if="dadosGraficoGanhosPorDia.labels.length > 0"
                :data="dadosGraficoGanhosPorDia"
                :options="opcoesGrafico"
              />
              <div v-else class="chart-empty">Nenhum dado disponível para este período</div>
            </div>
          </div>

          <!-- Gráfico de Serviços -->
          <div class="chart-container">
            <h3 class="chart-title">Serviços Mais Realizados</h3>
            <div class="chart-wrapper">
              <Pie
                v-if="dadosGraficoServicos.labels.length > 0"
                :data="dadosGraficoServicos"
                :options="opcoesGraficoPizza"
              />
              <div v-else class="chart-empty">Nenhum dado disponível</div>
            </div>
          </div>

          <!-- Tabela de Serviços -->
          <div v-if="estatisticas.porServico && estatisticas.porServico.length > 0" class="stats-table-container">
            <h3 class="chart-title">Detalhamento por Serviço</h3>
            <table class="stats-table">
              <thead>
                <tr>
                  <th>Serviço</th>
                  <th>Quantidade</th>
                  <th>Total Ganho</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="servico in estatisticas.porServico" :key="servico.nome">
                  <td>{{ servico.nome }}</td>
                  <td>{{ servico.quantidade }}</td>
                  <td>{{ formatarPreco(servico.ganhos) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Agendamentos Arquivados -->
      <section v-if="activeTab === 'archived'" class="tab-content">
        <div class="section-header">
          <h2 class="section-title">Agendamentos Arquivados</h2>
          <button class="btn-archived" @click="changeTab('schedules')" title="Voltar para agendamentos">
            <Calendar :size="18" />
            <span>Voltar para Agendamentos</span>
          </button>
        </div>
        <p class="section-description">
          Agendamentos concluídos são arquivados automaticamente. Você pode desarquivar se necessário.
        </p>
        
        <!-- Campo de busca -->
        <div class="search-container">
          <div class="search-input-wrapper">
            <input
              type="text"
              v-model="buscaArquivados"
              placeholder="Pesquisar por nome, email, telefone, serviço ou data..."
              class="search-input"
            />
            <span v-if="buscaArquivados" class="search-results">
              {{ arquivadosFiltrados.length }} de {{ arquivados.length }} resultado(s)
            </span>
          </div>
        </div>
        
        <div v-if="carregandoArquivados" class="loading">Carregando...</div>
        <div v-else-if="arquivados.length === 0" class="empty-state">
          <Archive :size="48" style="opacity: 0.3; margin-bottom: var(--spacing-md);" />
          <p>Nenhum agendamento arquivado encontrado</p>
        </div>
        <div v-else-if="arquivadosFiltrados.length === 0" class="empty-state">
          <p>Nenhum resultado encontrado para "{{ buscaArquivados }}"</p>
          <button class="btn-clear-search" @click="buscaArquivados = ''">Limpar busca</button>
        </div>
        <div v-else>
          <div class="list-item" v-for="a in arquivadosFiltrados" :key="a.id">
            <div class="item-info">
              <div class="item-name">
                {{ a.clienteNome }} • {{ a.servico?.nome || 'Serviço' }}
                <span class="archived-badge">Arquivado</span>
              </div>
              <div class="item-details">
                {{ formatarData(a.dataHora) }}
                <span v-if="a.dataArquivamento">
                  • Arquivado em: {{ formatarData(a.dataArquivamento) }}
                </span>
                <span v-if="a.clienteTelefone"> • {{ a.clienteTelefone }}</span>
                <span v-if="a.clienteEmail"> • {{ a.clienteEmail }}</span>
              </div>
            </div>
            <div class="item-actions">
              <span :class="['status-badge', getStatusClass(a.status)]">
                {{ getStatusLabel(a.status) }}
              </span>
              <button 
                class="btn-action btn-restore" 
                @click="desarquivarAgendamento(a)"
                title="Desarquivar"
              >
                <ArchiveRestore :size="18" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Configurações -->
      <section v-if="activeTab === 'settings'" class="tab-content">
        <h2 class="section-title">Configurações de Disponibilidade</h2>
        <p class="section-description">
          Configure os dias da semana e horários disponíveis para agendamentos
        </p>

        <div v-if="loading" class="loading">Carregando...</div>
        <div v-else class="settings-container">
          <div class="settings-section">
            <h3 class="settings-subtitle">Dias da Semana Disponíveis</h3>
            <div class="dias-grid">
              <label
                v-for="dia in diasSemana"
                :key="dia.valor"
                class="dia-checkbox"
                :class="{ active: isDiaDisponivel(dia.valor) }"
              >
                <input
                  type="checkbox"
                  :checked="isDiaDisponivel(dia.valor)"
                  @change="toggleDiaDisponivel(dia.valor)"
                />
                <span class="dia-nome">{{ dia.nome }}</span>
                <span class="dia-abrev">{{ dia.abreviacao }}</span>
              </label>
            </div>
          </div>

          <div class="settings-section">
            <h3 class="settings-subtitle">Horário de Funcionamento</h3>
            <div class="horario-row">
              <div class="form-group">
                <label>Horário de Início</label>
                <input
                  type="number"
                  v-model.number="configuracaoDisponibilidade.horarioInicio"
                  min="0"
                  max="23"
                  class="horario-input"
                />
                <span class="horario-label">horas</span>
              </div>
              <div class="horario-separator">até</div>
              <div class="form-group">
                <label>Horário de Fim</label>
                <input
                  type="number"
                  v-model.number="configuracaoDisponibilidade.horarioFim"
                  min="0"
                  max="23"
                  class="horario-input"
                />
                <span class="horario-label">horas</span>
              </div>
            </div>
            <small class="form-hint">
              Exemplo: 8h às 18h significa que os agendamentos podem ser feitos das 8:00 até 17:59
            </small>
          </div>

          <div class="settings-actions">
            <button
              class="btn-save"
              @click="salvarConfiguracaoDisponibilidade"
              :disabled="salvandoConfiguracao"
            >
              {{ salvandoConfiguracao ? 'Salvando...' : 'Salvar Configurações' }}
            </button>
          </div>
        </div>
      </section>
      
      <!-- Modal de Confirmação -->
      <ConfirmModal
        :show="showConfirm"
        :title="confirmConfig.title"
        :message="confirmConfig.message"
        :confirm-text="confirmConfig.confirmText"
        :cancel-text="confirmConfig.cancelText"
        @confirm="handleConfirm"
        @cancel="handleCancel"
        @update:show="(val) => { if (!val) handleCancel() }"
      />
    </div>
  </div>
</template>
