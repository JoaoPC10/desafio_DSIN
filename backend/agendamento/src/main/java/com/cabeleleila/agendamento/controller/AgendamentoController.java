package com.cabeleleila.agendamento.controller;

import com.cabeleleila.agendamento.controller.dto.AgendamentoRequest;
import com.cabeleleila.agendamento.controller.dto.AgendamentoResponse;
import com.cabeleleila.agendamento.infrastructure.entity.UsuarioEntity;
import com.cabeleleila.agendamento.services.AgendamentoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/agendamentos")
public class AgendamentoController {

    private final AgendamentoService agendamentoService;

    @PostMapping
    public ResponseEntity<AgendamentoResponse> salvarAgendamento(
            @RequestBody AgendamentoRequest request,
            @AuthenticationPrincipal UsuarioEntity usuarioLogado) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(agendamentoService.salvarAgendamento(request, usuarioLogado));
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteAgendamento(
            @RequestParam Long id,
            @AuthenticationPrincipal UsuarioEntity usuarioLogado) {
        agendamentoService.deletarAgendamento(id, usuarioLogado);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<AgendamentoResponse>> buscarAgendamentoDia(
            @RequestParam LocalDate data,
            @AuthenticationPrincipal UsuarioEntity usuarioLogado) {
        return ResponseEntity.ok(agendamentoService.buscarAgendamentosDia(data, usuarioLogado));
    }

    @PutMapping
    public ResponseEntity<AgendamentoResponse> alterarAgendamentos(
            @RequestBody AgendamentoRequest request,
            @RequestParam Long id,
            @AuthenticationPrincipal UsuarioEntity usuarioLogado) {
        return ResponseEntity.ok(agendamentoService.alterarAgendamento(id, request, usuarioLogado));
    }
}