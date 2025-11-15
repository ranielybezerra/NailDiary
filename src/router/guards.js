/**
 * Guards de navegação
 * Protege rotas e valida fluxo de navegação
 */

import { authService } from '@/services'

/**
 * Verifica se o usuário está autenticado
 */
export const requireAuth = async (to, from, next) => {
  if (!authService.isAuthenticated()) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
    return
  }

  try {
    // Validar token
    await authService.validateToken()
    next()
  } catch (error) {
    // Token inválido, fazer logout e redirecionar
    authService.logout()
    next({ name: 'Login', query: { redirect: to.fullPath } })
  }
}

/**
 * Redireciona usuários autenticados que tentam acessar login
 */
export const redirectIfAuthenticated = async (to, from, next) => {
  if (authService.isAuthenticated()) {
    try {
      await authService.validateToken()
      next({ name: 'DashboardAdmin' })
      return
    } catch (error) {
      authService.logout()
    }
  }
  next()
}

/**
 * Valida fluxo de agendamento
 * Garante que o usuário tenha os dados necessários para cada etapa
 * Sistema trabalha com um único serviço por agendamento
 */
export const validateAgendamentoFlow = (to, from, next) => {
  const servicoSelecionado = sessionStorage.getItem('servicoSelecionado')
  const dataHoraSelecionada = sessionStorage.getItem('dataHoraSelecionada')
  const dadosCliente = sessionStorage.getItem('dadosCliente')

  // Verificar se tem serviço selecionado
  const temServico = !!servicoSelecionado

  // Mapeamento de rotas e seus requisitos
  const requirements = {
    '/agendamento-servico': [],
    '/agendamento-data-horario': ['servicos'],
    '/dados-contato': ['servicos', 'dataHoraSelecionada'],
    '/confirmacao-agendamento': ['servicos', 'dataHoraSelecionada', 'dadosCliente']
  }

  const required = requirements[to.path] || []

  // Verificar se todos os requisitos estão presentes
  const missing = required.filter(req => {
    if (req === 'servicos') {
      return !temServico
    } else if (req === 'dataHoraSelecionada') {
      return !dataHoraSelecionada
    } else if (req === 'dadosCliente') {
      return !dadosCliente
    }
    return false
  })

  if (missing.length > 0) {
    // Redirecionar para a primeira etapa faltante
    if (!temServico) {
      next({ name: 'SelecaoServico' })
    } else if (!dataHoraSelecionada) {
      next({ name: 'SelecaoDataHorario' })
    } else if (!dadosCliente) {
      next({ name: 'DadosContatos' })
    } else {
      next()
    }
    return
  }

  next()
}

/**
 * Limpa dados de agendamento ao sair do fluxo
 */
export const clearAgendamentoData = (to, from, next) => {
  // Se está saindo do fluxo de agendamento completamente, limpar dados
  const agendamentoRoutes = [
    '/agendamento-servico',
    '/agendamento-data-horario',
    '/dados-contato',
    '/confirmacao-agendamento'
  ]

  const isLeavingFlow = agendamentoRoutes.includes(from.path) && 
                        !agendamentoRoutes.includes(to.path)

  // Limpar dados apenas se:
  // 1. Está saindo do fluxo de agendamento
  // 2. E não está indo para home ou catálogo (onde pode querer começar novo agendamento)
  // 3. E não está indo para login (onde pode querer voltar depois)
  if (isLeavingFlow && 
      to.path !== '/' && 
      to.path !== '/login' &&
      !to.path.startsWith('/catalogo')) {
    sessionStorage.removeItem('servicoSelecionado')
    sessionStorage.removeItem('dataHoraSelecionada')
    sessionStorage.removeItem('dadosCliente')
  }

  next()
}

