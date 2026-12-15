package com.cabeleleila.agendamento.infrastructure.repository;

import com.cabeleleila.agendamento.infrastructure.entity.AgendamentoEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface AgendamentoRepository extends JpaRepository<AgendamentoEntity, Long> {

    boolean existsByDataHoraAgendamentoGreaterThanAndDataHoraAgendamentoLessThan(
            LocalDateTime inicioJanela, LocalDateTime fimJanela);

    boolean existsByDataHoraAgendamentoGreaterThanAndDataHoraAgendamentoLessThanAndIdNot(
            LocalDateTime inicioJanela, LocalDateTime fimJanela, Long id);

    List<AgendamentoEntity> findByDataHoraAgendamentoBetween(
            LocalDateTime dataHoraInicial, LocalDateTime dataHoraFinal);

    List<AgendamentoEntity> findByDataHoraAgendamentoBetweenAndUsuarioId(
            LocalDateTime dataHoraInicial, LocalDateTime dataHoraFinal, Long usuarioId);

    List<AgendamentoEntity> findByDataHoraAgendamentoAndCliente(
            LocalDateTime dataHoraAgendamento, String cliente);

    default boolean existeConflito(LocalDateTime inicio) {
        return existsByDataHoraAgendamentoGreaterThanAndDataHoraAgendamentoLessThan(
                inicio.minusHours(1), inicio.plusHours(1));
    }

    default boolean existeConflito(LocalDateTime inicio, Long idIgnorado) {
        return existsByDataHoraAgendamentoGreaterThanAndDataHoraAgendamentoLessThanAndIdNot(
                inicio.minusHours(1), inicio.plusHours(1), idIgnorado);
    }
}