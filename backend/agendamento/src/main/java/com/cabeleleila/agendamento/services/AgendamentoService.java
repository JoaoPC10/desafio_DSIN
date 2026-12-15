package com.cabeleleila.agendamento.services;

import com.cabeleleila.agendamento.controller.dto.AgendamentoRequest;
import com.cabeleleila.agendamento.controller.dto.AgendamentoResponse;
import com.cabeleleila.agendamento.infrastructure.entity.AgendamentoEntity;
import com.cabeleleila.agendamento.infrastructure.entity.Role;
import com.cabeleleila.agendamento.infrastructure.entity.UsuarioEntity;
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
    public AgendamentoResponse salvarAgendamento(AgendamentoRequest dto, UsuarioEntity usuarioLogado) {
        String nomeCliente = resolverNomeCliente(dto.cliente(), usuarioLogado);
        String telefoneCliente = resolverTelefoneCliente(dto.telefoneCliente(), usuarioLogado);

        validarDados(dto.servico(), dto.dataHoraAgendamento(), nomeCliente);

        LocalDateTime inicio = dto.dataHoraAgendamento();
        if (inicio.isBefore(agora())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não é possível agendar no passado");
        }
        if (agendamentoRepository.existeConflito(inicio)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Horário já preenchido");
        }

        AgendamentoEntity novo = new AgendamentoEntity();
        novo.setServico(dto.servico().trim());
        novo.setDataHoraAgendamento(inicio);
        novo.setCliente(nomeCliente.trim());
        novo.setTelefoneCliente(telefoneCliente);
        novo.setDataInsercao(agora().truncatedTo(ChronoUnit.MINUTES));
        novo.setUsuario(usuarioLogado);

        AgendamentoEntity salvo = agendamentoRepository.save(novo);
        return AgendamentoResponse.fromEntity(salvo);
    }

    @Transactional
    public AgendamentoResponse alterarAgendamento(Long id, AgendamentoRequest dto, UsuarioEntity usuarioLogado) {
        AgendamentoEntity existente = buscarPorId(id);

        validarPermissao(existente, usuarioLogado);
        if (usuarioLogado.getRole() != Role.ADMIN) {
            validarPrazoAlteracao(existente);
        }

        String nomeCliente = resolverNomeCliente(dto.cliente(), usuarioLogado);
        String telefoneCliente = resolverTelefoneCliente(dto.telefoneCliente(), usuarioLogado);

        validarDados(dto.servico(), dto.dataHoraAgendamento(), nomeCliente);

        LocalDateTime novoHorario = dto.dataHoraAgendamento();
        if (novoHorario.isBefore(agora())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não é possível agendar no passado");
        }
        if (agendamentoRepository.existeConflito(novoHorario, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Horário já preenchido");
        }

        existente.setServico(dto.servico().trim());
        existente.setCliente(nomeCliente.trim());
        existente.setTelefoneCliente(telefoneCliente);
        existente.setDataHoraAgendamento(novoHorario);

        AgendamentoEntity atualizado = agendamentoRepository.save(existente);
        return AgendamentoResponse.fromEntity(atualizado);
    }

    @Transactional
    public void deletarAgendamento(Long id, UsuarioEntity usuarioLogado) {
        AgendamentoEntity existente = buscarPorId(id);

        validarPermissao(existente, usuarioLogado);
        if (usuarioLogado.getRole() != Role.ADMIN) {
            validarPrazoAlteracao(existente);
        }

        agendamentoRepository.delete(existente);
    }

    public List<AgendamentoResponse> buscarAgendamentosDia(LocalDate data, UsuarioEntity usuarioLogado) {
        LocalDateTime inicio = data.atStartOfDay();
        LocalDateTime fim = data.atTime(23, 59, 59);

        List<AgendamentoEntity> agendamentos = (usuarioLogado.getRole() == Role.ADMIN)
                ? agendamentoRepository.findByDataHoraAgendamentoBetween(inicio, fim)
                : agendamentoRepository.findByDataHoraAgendamentoBetweenAndUsuarioId(inicio, fim, usuarioLogado.getId());

        return agendamentos.stream()
                .map(AgendamentoResponse::fromEntity)
                .toList();
    }

    // ---------- auxiliares ----------

    private String resolverNomeCliente(String nomeInformado, UsuarioEntity usuarioLogado) {
        if (usuarioLogado.getRole() == Role.CLIENTE && (nomeInformado == null || nomeInformado.isBlank())) {
            return usuarioLogado.getNome();
        }
        return nomeInformado;
    }

    private String resolverTelefoneCliente(String telefoneInformado, UsuarioEntity usuarioLogado) {
        if (usuarioLogado.getRole() == Role.CLIENTE && (telefoneInformado == null || telefoneInformado.isBlank())) {
            return usuarioLogado.getTelefone();
        }
        return telefoneInformado;
    }

    private void validarPermissao(AgendamentoEntity agendamento, UsuarioEntity usuarioLogado) {
        boolean isAdmin = usuarioLogado.getRole() == Role.ADMIN;
        boolean isDono = agendamento.getUsuario().getId().equals(usuarioLogado.getId());

        if (!isAdmin && !isDono) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Você não tem permissão para alterar ou excluir este agendamento.");
        }
    }

    private AgendamentoEntity buscarPorId(Long id) {
        return agendamentoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado"));
    }

    private void validarDados(String servico, LocalDateTime dataHora, String cliente) {
        if (dataHora == null || servico == null || servico.isBlank()
                || cliente == null || cliente.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Cliente, serviço e data/hora são obrigatórios");
        }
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