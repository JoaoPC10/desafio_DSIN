package com.cabeleleila.agendamento.controller.dto;

import java.time.LocalDateTime;

public record AgendamentoRequest(
        String servico,
        LocalDateTime dataHoraAgendamento,
        String cliente,
        String telefoneCliente
) {}