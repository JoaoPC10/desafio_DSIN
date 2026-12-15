package com.cabeleleila.agendamento.controller.dto;

public record RegisterRequest(String nome,
                              String email,
                              String telefone,
                              String senha) {

}