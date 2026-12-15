package com.cabeleleila.agendamento.controller;

import com.cabeleleila.agendamento.controller.dto.AuthResponse;
import com.cabeleleila.agendamento.controller.dto.LoginRequest;
import com.cabeleleila.agendamento.controller.dto.RegisterRequest;
import com.cabeleleila.agendamento.services.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<Void> registrar(@RequestBody RegisterRequest dto) {
        authService.registrar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest dto) {
        return ResponseEntity.ok(authService.login(dto));
    }
}