package com.cabeleleila.agendamento.controller.dto;

import com.cabeleleila.agendamento.infrastructure.entity.Role;

public record AuthResponse(String token,
                           String nome,
                           Role role) {

}