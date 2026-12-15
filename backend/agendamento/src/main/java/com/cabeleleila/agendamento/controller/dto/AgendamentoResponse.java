package com.cabeleleila.agendamento.controller.dto;

import com.cabeleleila.agendamento.infrastructure.entity.AgendamentoEntity;

import java.time.LocalDateTime;

public record AgendamentoResponse(
        Long id,
        String servico,
        LocalDateTime dataHoraAgendamento,
        String cliente,
        String telefoneCliente,
        LocalDateTime dataInsercao
) {
    public static AgendamentoResponse fromEntity(AgendamentoEntity entity) {
        return new AgendamentoResponse(
                entity.getId(),
                entity.getServico(),
                entity.getDataHoraAgendamento(),
                entity.getCliente(),
                entity.getTelefoneCliente(),
                entity.getDataInsercao()
        );
    }
}