package com.cabeleleila.agendamento.config;

import com.cabeleleila.agendamento.infrastructure.entity.Role;
import com.cabeleleila.agendamento.infrastructure.entity.UsuarioEntity;
import com.cabeleleila.agendamento.infrastructure.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class AdminSeedConfig {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${api.admin.nome}")
    private String adminNome;

    @Value("${api.admin.email}")
    private String adminEmail;

    @Value("${api.admin.telefone}")
    private String adminTelefone;

    @Value("${api.admin.senha}")
    private String adminSenha;

    @Bean
    public CommandLineRunner criarAdminPadrao() {
        return args -> {
            String emailNormalizado = adminEmail.trim().toLowerCase();

            if (!usuarioRepository.existsByEmail(emailNormalizado)) {
                UsuarioEntity admin = new UsuarioEntity();
                admin.setNome(adminNome.trim());
                admin.setEmail(emailNormalizado);
                admin.setTelefone(adminTelefone);
                admin.setSenha(passwordEncoder.encode(adminSenha));
                admin.setRole(Role.ADMIN);

                usuarioRepository.save(admin);
            }
        };
    }
}