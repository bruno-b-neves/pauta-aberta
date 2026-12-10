<script setup>
import { RouterLink } from 'vue-router';
import { formatarDataHoraEvento } from '@/utils/datas';

import SeloSituacao from '@/components/SeloSituacao.vue';

defineProps({
    salvo: {
        type: Object,
        required: true,
    }
})

const emit = defineEmits(['remover']);

const formatadorCaptura = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
});

const formatarCaptura = valor => {
    if (typeof valor !== 'string') {
        return 'Horário da cópia não informado';
    }

    const data = new Date(valor);

    if (!Number.isFinite(data.getTime())) {
        return 'Horário da cópia não informado';
    }

    return formatadorCaptura.format(data);
};
</script>

<template>
  <section>
    <article class="salvo-card">
        <h2>
            <RouterLink
                :to="{
                    name: 'EventoDetalhe',
                    params: { id: salvo.id },
                    query: { origem: 'salvos' },
                }"
            >
                {{ salvo.title }}
            </RouterLink>
        </h2>
        <p>
            Início:
            <time
                v-if="formatarDataHoraEvento(salvo.startsAt)"
                :datetime="salvo.startsAt"
            >
                {{ formatarDataHoraEvento(salvo.startsAt) }}
            </time>
            <span v-else>Não informado.</span>
        </p>
        <p>
            Situação na cópia:
            <SeloSituacao :nome="salvo.situation" />
        </p>
        <p>
            Cópia salva em
            {{ formatarCaptura(salvo.capturedAt) }}
            — horário de Brasília.
        </p>
        <button
            type="button"
            :aria-label="`Remover ${salvo.title} dos salvos`"
            @click="emit('remover', salvo.id)"
        >
            Remover
        </button>
    </article>
  </section>
</template>


<style scoped>
.salvo-card {
  display: grid;
  grid-template-columns: 1fr;
  background-color: var(--color-white);
  padding: var(--space-20);
  border: 1px solid var(--color-gray);
  border-radius: 8px;
  gap: var(--space-12);
}

.salvo-card h2,
.salvo-card p {
  overflow-wrap: anywhere;
  margin: 0;
}

.salvo-card h2 a {
  display: flex;
  align-items: center;
  min-height: 44px;
}

.salvo-card button {
    background-color: oklch(57.7% 0.245 27.325);
    border: 1px solid oklch(57.7% 0.245 27.325);
    border-radius: 8px;
    color: var(--color-white);
  min-height: 48px;
  padding: var(--space-8) var(--space-16);
  font: inherit;
  cursor: pointer;
}
</style>