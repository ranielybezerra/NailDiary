import { createRouter, createWebHistory } from 'vue-router'
import { 
  requireAuth, 
  redirectIfAuthenticated, 
  validateAgendamentoFlow,
  clearAgendamentoData 
} from './guards'

// Importa suas telas
import LoginView from '@/pages/LoginView.vue'
import DashboardAdminView from '@/pages/DashboardAdminView.vue'
import CatalogoView from '@/pages/CatalogoView.vue'
import SelecaoDataHorarioView from '@/pages/SelecaoDataHorarioView.vue'
import SelecaoServicoView from '@/pages/SelecaoServicoView.vue'
import DadosContatosView from '@/pages/DadosContatosView.vue'
import ConfirmacaoAgendamentoView from '@/pages/ConfirmacaoAgendamentoView.vue'
import DicasCuidadosView from '@/pages/DicasCuidadosView.vue'
import VerificarAgendamentoView from '@/pages/VerificarAgendamentoView.vue'

const routes = [
  {
    path: '/',
    name: 'Catalogo',
    component: CatalogoView,
    meta: { title: 'Catálogo de Serviços' }
  },
  {
    path: '/dashboard-admin',
    name: 'DashboardAdmin',
    component: DashboardAdminView,
    meta: { 
      title: 'Dashboard Admin',
      requiresAuth: true 
    },
    beforeEnter: requireAuth
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { title: 'Login' },
    beforeEnter: redirectIfAuthenticated
  },
  {
    path: '/agendamento-servico',
    name: 'SelecaoServico',
    component: SelecaoServicoView,
    meta: { title: 'Selecionar Serviço' },
    beforeEnter: validateAgendamentoFlow
  },
  {
    path: '/agendamento-data-horario',
    name: 'SelecaoDataHorario',
    component: SelecaoDataHorarioView,
    meta: { title: 'Selecionar Data e Horário' },
    beforeEnter: validateAgendamentoFlow
  },
  {
    path: '/dados-contato',
    name: 'DadosContatos',
    component: DadosContatosView,
    meta: { title: 'Dados de Contato' },
    beforeEnter: validateAgendamentoFlow
  },
  {
    path: '/confirmacao-agendamento',
    name: 'ConfirmacaoAgendamento',
    component: ConfirmacaoAgendamentoView,
    meta: { title: 'Confirmação de Agendamento' },
    beforeEnter: validateAgendamentoFlow
  },
  {
    path: '/dicas-cuidados',
    name: 'DicasCuidados',
    component: DicasCuidadosView,
    meta: { title: 'Dicas de Cuidados' }
  },
  {
    path: '/verificar-agendamento/:token?',
    name: 'VerificarAgendamento',
    component: VerificarAgendamentoView,
    meta: { title: 'Verificar Agendamento' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Guard global para limpar dados de agendamento
router.beforeEach(clearAgendamentoData)

// Atualizar título da página
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - NailDiary` : 'NailDiary'
})

export default router
