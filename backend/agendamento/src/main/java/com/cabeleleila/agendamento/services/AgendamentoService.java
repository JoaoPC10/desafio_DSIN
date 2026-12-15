package com.cabeleleila.agendamento.services;

import com.cabeleleila.agendamento.infrastructure.entity.AgendamentoEntity;
import com.cabeleleila.agendamento.infrastructure.repository.AgendamentoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AgendamentoService {

    private static final long DIAS_ANTECEDENCIA = 2;
    private static final ZoneId FUSO = ZoneId.of("America/Sao_Paulo");

    private final AgendamentoRepository agendamentoRepository;

    @Transactional
    public AgendamentoEntity salvarAgendamento(AgendamentoEntity agendamento) {
        LocalDateTime inicio = agendamento.getDataHoraAgendamento();
        validarDados(agendamento);

        if (inicio.isBefore(agora())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não é possível agendar no passado");
        }
        if (agendamentoRepository.existeConflito(inicio)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Horário já preenchido");
        }

        agendamento.setId(null);
        agendamento.setDataInsercao(agora().truncatedTo(ChronoUnit.MINUTES));
        return agendamentoRepository.save(agendamento);
    }

    @Transactional
    public AgendamentoEntity alterarAgendamento(Long id, AgendamentoEntity dados) {
        AgendamentoEntity existente = buscarPorId(id);

        validarPrazoAlteracao(existente);
        validarDados(dados);

        LocalDateTime novoHorario = dados.getDataHoraAgendamento();
        if (novoHorario.isBefore(agora())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não é possível agendar no passado");
        }
        if (agendamentoRepository.existeConflito(novoHorario, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Horário já preenchido");
        }

        existente.setServico(dados.getServico());
        existente.setCliente(dados.getCliente());
        existente.setTelefoneCliente(dados.getTelefoneCliente());
        existente.setDataHoraAgendamento(novoHorario);
        return agendamentoRepository.save(existente);
    }

    @Transactional
    public void deletarAgendamento(Long id) {
        AgendamentoEntity existente = buscarPorId(id);
        validarPrazoAlteracao(existente);
        agendamentoRepository.delete(existente);
    }

    public List<AgendamentoEntity> buscarAgendamentosDia(LocalDate data) {
        return agendamentoRepository.findByDataHoraAgendamentoBetween(
                data.atStartOfDay(), data.atTime(23, 59, 59));
    }

    // ---------- auxiliares ----------

    private AgendamentoEntity buscarPorId(Long id) {
        return agendamentoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado"));
    }

    private void validarDados(AgendamentoEntity a) {
        if (a.getDataHoraAgendamento() == null || a.getServico() == null
                || a.getCliente() == null || a.getCliente().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Cliente, serviço e data/hora são obrigatórios");
        }
        a.setCliente(a.getCliente().trim());
    }

    private void validarPrazoAlteracao(AgendamentoEntity agendamento) {
        LocalDateTime limite = agendamento.getDataHoraAgendamento().minusDays(DIAS_ANTECEDENCIA);
        if (agora().isAfter(limite)) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,
                    "Alterações só são permitidas até 2 dias antes do agendamento. " +
                            "Para remarcar, entre em contato com o salão.");
        }
    }

    private LocalDateTime agora() {
        return LocalDateTime.now(FUSO);
    }
}
