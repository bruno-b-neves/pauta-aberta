<script setup>
import { RouterLink } from 'vue-router';
import { formatarDataHoraEvento } from '@/utils/datas';
import { obterTituloEvento } from '@/utils/eventos';

import SeloSituacao from '@/components/SeloSituacao.vue';

defineProps({
    evento: {
        type: Object,
        required: true
    },
    consulta: {
        type: Object,
        default: () => ({})
    }
});
</script>

<template>
    <article class="evento-card">
        <div class="evento-card-horario">
            <p>
                Início:
                <time v-if="formatarDataHoraEvento(evento.dataHoraInicio)"
                    :datetime="evento.dataHoraInicio">
                    {{ formatarDataHoraEvento(evento.dataHoraInicio) }}
                </time>
                <span v-else>Data e horário de início não informado.</span>
            </p>
        </div>
        <div class="evento-card-conteudo">
            <h3>
                <RouterLink :to="{
                    name: 'EventoDetalhe',
                    params: { id: evento.id },
                    query: consulta
                }">
                    {{ obterTituloEvento(evento) }}
                </RouterLink>
            </h3>
            <p>{{ evento.descricaoTipo || 'Tipo não informado' }}</p>
            <p>Situação: <SeloSituacao :nome="evento.situacao" /></p>
            <p>
                Término:
                <time v-if="formatarDataHoraEvento(evento.dataHoraFim)" :datetime="evento.dataHoraFim">
                    {{ formatarDataHoraEvento(evento.dataHoraFim) }}
                </time>
                <span v-else>Horário de término não informado.</span>
            </p>
        </div>
    </article>
</template>

<style scoped>
.evento-card-horario,
.evento-card-conteudo {
  min-width: 0;
}

.evento-card-horario {
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.evento-card-conteudo {
    display: grid;
    gap: var(--space-12);
}

.evento-card {
    display: grid;
    grid-template-columns: 1fr;
    background-color: var(--color-white);
    padding: var(--space-20);
    border: 1px solid var(--color-gray);
    border-radius: 8px;
    gap: var(--space-12);
}

.evento-card h3,
.evento-card p {
    overflow-wrap: anywhere;
    margin: 0;
}


@media (min-width: 1024px) {
  .evento-card {
    grid-template-columns: 80px minmax(0, 1fr);
    align-items: start;
  }
}
</style>