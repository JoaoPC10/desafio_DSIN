package com.cabeleleila.agendamento.services;

import com.cabeleleila.agendamento.controller.dto.AuthResponse;
import com.cabeleleila.agendamento.controller.dto.LoginRequest;
import com.cabeleleila.agendamento.controller.dto.RegisterRequest;
import com.cabeleleila.agendamento.infrastructure.entity.Role;
import com.cabeleleila.agendamento.infrastructure.entity.UsuarioEntity;
import com.cabeleleila.agendamento.infrastructure.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final TokenService tokenService;

    @Transactional
    public void registrar(RegisterRequest dto) {
        if (dto.email() == null || dto.email().isBlank() || dto.senha() == null || dto.senha().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "E-mail e senha são obrigatórios");
        }

        String emailNormalizado = dto.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }

        UsuarioEntity novo = new UsuarioEntity();
        novo.setNome(dto.nome() != null ? dto.nome().trim() : emailNormalizado);
        novo.setEmail(emailNormalizado);
        novo.setTelefone(dto.telefone());
        novo.setSenha(passwordEncoder.encode(dto.senha()));
        novo.setRole(Role.CLIENTE);

        usuarioRepository.save(novo);
    }

    public AuthResponse login(LoginRequest dto) {
        var authToken = new UsernamePasswordAuthenticationToken(
                dto.email().trim().toLowerCase(), dto.senha());
        var authentication = authenticationManager.authenticate(authToken);

        UsuarioEntity usuario = (UsuarioEntity) authentication.getPrincipal();
        String jwt = tokenService.gerarToken(usuario);

        return new AuthResponse(jwt, usuario.getNome(), usuario.getRole());
    }
}