import { createRouter, createWebHistory } from 'vue-router'

// Importa sua tela de login
import LoginView from '@/pages/LoginView.vue'
import DashboardAdminView from '@/pages/DashboardAdminView.vue'
import CatalogoView from '@/pages/CatalogoView.vue'
import SelecaoDataHorarioView from '@/pages/SelecaoDataHorarioView.vue'
import SelecaoServicoView from '@/pages/SelecaoServicoView.vue'
import DadosContatosView from '@/pages/DadosContatosView.vue'
import ConfirmacaoAgendamentoView from '@/pages/ConfirmacaoAgendamentoView.vue'
import DicasCuidadosView from '@/pages/DicasCuidadosView.vue'


const routes = [
  {
    path: '/',
    name: 'Catalogo',
    component: CatalogoView
  },
  {
    path: '/dashboard-admin',
    name: 'DashboardAdmin',
    component: DashboardAdminView
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView
  },
  {
    path: '/agendamento-servico',
    name: 'SelecaoServico',
    component: SelecaoServicoView
  },
  {
    path: '/agendamento-data-horario',
    name: 'SelecaoDataHorario',
    component: SelecaoDataHorarioView
  },
  {
    path: '/dados-contato',
    name: 'DadosContatos',
    component: DadosContatosView
  },
  {
    path: '/confirmacao-agendamento',
    name: 'ConfirmacaoAgendamento',
    component: ConfirmacaoAgendamentoView

  },{
    path: '/dicas-cuidados',
    name: 'DicasCuidados',
    component: DicasCuidadosView
  }


]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
