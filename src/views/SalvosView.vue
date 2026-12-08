<template>
    <section>
        <h1>Eventos salvos</h1>

        <p>{{ totalSalvos }} evento(s) na sua lista.</p>
        <p>
            São cópias locais deste navegador.
            Abra o evento para consultar os dados atuais.
        </p>

        <p v-if="avisoPersistencia" role="alert">
            {{ avisoPersistencia }}
        </p>

        <div class="busca-salvos">
            <label for="busca-salvos">
                Buscar somente nos salvos
            </label>

            <input
                id="busca-salvos"
                v-model="busca"
                type="search"
            />
        </div>

        <p v-if="totalSalvos === 0">
            Sua lista está vazia.
            <RouterLink to="/agenda">Consultar agenda</RouterLink>
        </p>

        <template v-else>
            <p role="status">
                {{ salvosFiltrados.length }} de
                {{ totalSalvos }} evento(s) encontrado(s).
            </p>

            <p v-if="salvosFiltrados.length === 0">
                Nenhum evento corresponde à busca.
            </p>

            <ul v-else class="lista-salvos">
                <li
                    v-for="salvo in salvosFiltrados"
                    :key="salvo.id"
                >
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
                            {{ salvo.situation || 'Não informada' }}
                        </p>

                        <p>
                            Cópia salva em
                            {{ formatarCaptura(salvo.capturedAt) }}
                            — horário de Brasília.
                        </p>
                    </article>
                </li>
            </ul>
        </template>
    </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';

import { useEventosSalvos } from '@/composables/useEventosSalvos';
import { normalizarBusca } from '@/utils/busca';
import { formatarDataHoraEvento } from '@/utils/datas';

const {
    salvos,
    totalSalvos,
    avisoPersistencia,
} = useEventosSalvos();

const busca = ref('');

const salvosFiltrados = computed(() => {
    const termo = normalizarBusca(busca.value);

    if (!termo) return salvos.value;

    return salvos.value.filter(salvo =>
        normalizarBusca(salvo.title).includes(termo),
    );
});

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

<style scoped>
.busca-salvos {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}
  
.busca-salvos label {
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.25rem;
  color: var(--text-secondary);
}

.busca-salvos input {
  min-height: 48px;
  font: inherit;
  padding: var(--space-8);
  border: 1px solid var(--color-gray);
  border-radius: 8px;
}

.lista-salvos {
  display: grid;
  grid-template-columns: 1fr;
  list-style-type: none;
  padding: var(--space-16) 0;
  gap: var(--space-16);
}

.salvo-card {
  display: grid;
  grid-template-columns: 1fr;
  background-color: var(--color-white);
  padding: var(--space-20);
  border: 1px solid var(--color-gray);
  border-radius: 8px;
  gap: var(--space-12);
}

.salvo-card h2, p {
  overflow-wrap: anywhere;
  margin: 0;
}

.salvo-card h2 {
  min-height: 44px;
}
</style>