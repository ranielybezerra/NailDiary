/**
 * Serviço de Agendamentos
 * Gerencia todas as operações relacionadas a agendamentos
 */

import api from './api.js';

class AgendamentoService {
  /**
   * Lista todos os agendamentos
   * @param {Object} filters - Filtros de busca (status, data, etc)
   * @returns {Promise<Array>} Lista de agendamentos
   */
  async listar(filters = {}) {
    return await api.get('/agendamentos', filters);
  }

  /**
   * Obtém um agendamento por ID
   * @param {string} id - ID do agendamento
   * @returns {Promise<Object>} Dados do agendamento
   */
  async obterPorId(id) {
    return await api.get(`/agendamentos/${id}`);
  }

  /**
   * Cria um novo agendamento
   * @param {Object} agendamentoData - Dados do agendamento
   * @returns {Promise<Object>} Agendamento criado
   */
  async criar(agendamentoData) {
    return await api.post('/agendamentos', agendamentoData);
  }

  /**
   * Atualiza um agendamento (admin)
   * @param {string} id - ID do agendamento
   * @param {Object} updateData - Dados para atualizar
   * @returns {Promise<Object>} Agendamento atualizado
   */
  async atualizar(id, updateData) {
    return await api.put(`/agendamentos/${id}`, updateData);
  }

  /**
   * Atualiza o status de um agendamento (admin)
   * @param {string} id - ID do agendamento
   * @param {string} status - Novo status (PENDENTE, CONFIRMADO, CANCELADO, CONCLUIDO)
   * @returns {Promise<Object>} Agendamento atualizado
   */
  async atualizarStatus(id, status) {
    return await api.patch(`/agendamentos/${id}/status`, { status });
  }

  /**
   * Cancela um agendamento
   * @param {string} id - ID do agendamento
   * @returns {Promise<Object>} Agendamento cancelado
   */
  async cancelar(id) {
    return await api.patch(`/agendamentos/${id}/cancelar`);
  }

  /**
   * Verifica se um horário está disponível
   * @param {string} dataHora - Data e hora no formato ISO
   * @param {string} servicoId - ID do serviço
   * @returns {Promise<Object>} { disponivel: boolean }
   */
  async verificarHorariosDisponiveis(dataHora, servicoId) {
    return await api.get('/agendamentos/verificar-disponibilidade', { dataHora, servicoId });
  }

  /**
   * Busca horários ocupados em uma data
   * @param {string} data - Data no formato YYYY-MM-DD
   * @returns {Promise<Object>} { horariosOcupados: Array<string> }
   */
  async buscarHorariosOcupados(data) {
    return await api.get('/agendamentos/horarios-ocupados', { data });
  }

  /**
   * Exclui um agendamento permanentemente (admin)
   * @param {string} id - ID do agendamento
   * @returns {Promise<void>}
   */
  async excluir(id) {
    return await api.delete(`/agendamentos/${id}`);
  }

  /**
   * Verifica agendamento por token
   * @param {string} token - Token de verificação
   * @returns {Promise<Object>} Dados do agendamento
   */
  async verificarPorToken(token) {
    return await api.get(`/agendamentos/verificar/${token}`);
  }

  /**
   * Verifica agendamento por PIN
   * @param {string} pin - PIN de 4 dígitos
   * @returns {Promise<Object>} Dados do agendamento
   */
  async verificarPorPIN(pin) {
    return await api.post('/agendamentos/verificar-pin', { pin });
  }

  /**
   * Obtém estatísticas de agendamentos
   * @param {Object} filters - Filtros de data (dataInicio, dataFim)
   * @returns {Promise<Object>} Estatísticas agregadas
   */
  async obterEstatisticas(filters = {}) {
    return await api.get('/agendamentos/estatisticas', filters);
  }

  /**
   * Lista agendamentos arquivados
   * @param {Object} filters - Filtros de busca (status, data, etc)
   * @returns {Promise<Array>} Lista de agendamentos arquivados
   */
  async listarArquivados(filters = {}) {
    return await api.get('/agendamentos/arquivados', filters);
  }

  /**
   * Desarquiva um agendamento
   * @param {string} id - ID do agendamento
   * @returns {Promise<Object>} Agendamento desarquivado
   */
  async desarquivar(id) {
    return await api.patch(`/agendamentos/${id}/desarquivar`);
  }
}

export default new AgendamentoService();

