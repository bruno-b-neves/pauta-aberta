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

        <p v-if="erroAcao" role="alert">
            {{ erroAcao }}
        </p>

        <div
            v-if="ultimaRemocao"
            role="status"
            aria-live="polite"
            class="aviso-desfazer"
        >
            <span>
                "{{ ultimaRemocao.item.title }}" foi removido dos salvos.
            </span>

            <button
                type="button"
                @click="desfazer"
            >
                Desfazer
            </button>
        </div>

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
                    <EventoSalvoCard
                        :salvo="salvo"
                        @remover="removerSalvo"
                    />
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

import EventoSalvoCard from '@/components/EventoSalvoCard.vue';

const {
    salvos,
    totalSalvos,
    avisoPersistencia,
    ultimaRemocao,
    removerEvento,
    desfazerRemocao,
} = useEventosSalvos();

const busca = ref('');
const erroAcao = ref('');

const removerSalvo = id => {
    erroAcao.value = '';
    const resultado = removerEvento(id);

    if (!resultado.sucesso) {
        erroAcao.value = resultado.mensagem;
    }
};

const desfazer = () => {
    erroAcao.value = '';
    const resultado = desfazerRemocao();

    if (!resultado.sucesso) {
        erroAcao.value = resultado.mensagem;
    }
};

const salvosFiltrados = computed(() => {
    const termo = normalizarBusca(busca.value);

    if (!termo) return salvos.value;

    return salvos.value.filter(salvo =>
        normalizarBusca(salvo.title).includes(termo),
    );
});
</script>

<style scoped>
.aviso-desfazer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
  padding: var(--space-12) var(--space-16);
  margin: var(--space-16) 0;
  background-color: var(--color-white);
  border: 1px solid var(--color-gray);
  border-radius: 8px;
}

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

.aviso-desfazer button {
  min-height: 48px;
  padding: var(--space-8) var(--space-16);
  font: inherit;
  cursor: pointer;
}
</style>
