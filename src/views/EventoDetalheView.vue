<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

import { obterEvento } from '@/services/camara';
import { obterTituloEvento, obterLocalEvento } from '@/utils/eventos';
import { formatarDataHoraEvento } from '@/utils/datas';

import SeloSituacao from '@/components/SeloSituacao.vue';
import { useEventosSalvos } from '@/composables/useEventosSalvos';

const route = useRoute();

const evento = ref(null);

const {
    salvos,
    estaSalvo,
    salvarEvento,
    avisoPersistencia,
} = useEventosSalvos();

const resultadoSalvar = ref(null);

const salvarDetalhe = () => {
    resultadoSalvar.value = salvarEvento(evento.value);
};

const estado = ref('carregando');
const messagemErro = ref('');

let numeroConsulta = 0;
let controladorConsulta = null

const aguardandoDetalhe = ref(false);
let temporizadorEsperaDetalhe = null;

const descricaoCompleta = computed(() => {
  let descricao = evento.value?.descricao;

  return typeof descricao === 'string' && descricao.trim() ? descricao : 'Descrição não informada.';
})

const localEvento = computed(() => {
  return obterLocalEvento(evento.value);
});

const orgaosResponsaveis = computed(() => {
  let lista = evento.value?.orgaos;

  if (!Array.isArray(lista)) return [];

  return lista.filter(orgao => typeof orgao?.nome === 'string' && orgao.nome.trim());
})

const copiaSalva = computed(() =>
    salvos.value.find(
        item => item.id === Number(route.params.id)
    ) ?? null
);

const formatadorCopia = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
});

const horarioCopia = computed(() => {
    const valor = copiaSalva.value?.capturedAt;

    return valor
        ? formatadorCopia.format(new Date(valor))
        : '';
});

const loadingEvento = async (valueId) => {
  if (aguardandoDetalhe.value) return;

  const consultaAtual = ++numeroConsulta;

  controladorConsulta?.abort();
  controladorConsulta = null;

  evento.value = null;
  resultadoSalvar.value = null;

  let id = Number(valueId);

  if (typeof valueId !== 'string' || !/^[1-9]\d*$/.test(valueId) || !Number.isSafeInteger(id)) {
    estado.value = 'id-invalido';
    return;
  }

  const controlador = new AbortController();
  controladorConsulta = controlador;

  estado.value = 'carregando';

  try {
    let resultado = await obterEvento(id, { signal: controlador.signal });

    if (consultaAtual !== numeroConsulta) return;

    evento.value = resultado;
    estado.value = 'sucesso';
  } catch (erro) {
    if (consultaAtual !== numeroConsulta) return;

    if (erro?.name === 'AbortError') return;

    if (erro.status === 401 || erro.status === 403) {
      messagemErro.value =
          'A fonte de dados recusou o acesso. Tente novamente mais tarde.';
      estado.value = 'erro';
      return;
    }

    if (erro.status === 429) {
      aguardandoDetalhe.value = true;
      messagemErro.value =
          'O limite temporário de consultas foi atingido. Aguarde para tentar novamente.';
      estado.value = 'erro';
      clearTimeout(temporizadorEsperaDetalhe);
      temporizadorEsperaDetalhe = setTimeout(() => {
          aguardandoDetalhe.value = false;
          temporizadorEsperaDetalhe = null;
      }, erro.retryAfterMs);
      return;
    }

    if (erro?.name === 'TimeoutError') {
      messagemErro.value = 'A consulta demorou mais que o esperado. Tente novamente.';
      estado.value = 'erro';
      return;
    }

    if (erro.status === 404) {
      estado.value = 'nao-encontrado';
      return;
    }

    messagemErro.value =  'Não foi possível carregar o evento. Tente novamente.';
    estado.value = 'erro';
  } finally {
    if (consultaAtual === numeroConsulta) {
        controladorConsulta = null;
    }
  }
}

watch(() => route.params.id, loadingEvento, { immediate: true });

onBeforeUnmount(() => {
  numeroConsulta++;
  controladorConsulta?.abort();
  controladorConsulta = null;
  clearTimeout(temporizadorEsperaDetalhe);
});
</script>

<template>
  <section>
    <RouterLink
        :to="route.query.origem === 'salvos'
            ? { name: 'Salvos' }
            : { name: 'Agenda', query: route.query }"
    >
        {{ route.query.origem === 'salvos'
            ? 'Voltar aos salvos'
            : 'Voltar à agenda' }}
    </RouterLink>

    <h1>{{ evento ? obterTituloEvento(evento) : 'Detalhes do evento' }}</h1>

    <p v-if="estado === 'carregando'" role="status">
      Carregando evento...
    </p>

    <p v-else-if="estado === 'id-invalido'" role="alert">
      ID do evento inválido.
    </p>

    <p v-else-if="estado === 'nao-encontrado'" role="status">
      Evento não encontrado.
    </p>

    <div v-else-if="estado === 'erro'" role="alert">
      <p>{{ messagemErro }}</p>

      <button
        type="button"
        :disabled="aguardandoDetalhe"
        @click="loadingEvento(route.params.id)"
      >
        Tentar novamente
      </button>
    </div>

    <template v-else-if="estado === 'sucesso' && evento">
      <p>
        Início:
        <time
          v-if="formatarDataHoraEvento(evento.dataHoraInicio)"
          :datetime="evento.dataHoraInicio"
        >
          {{ formatarDataHoraEvento(evento.dataHoraInicio) }} Horário de Brasília
        </time>
        <span v-else>Data e horário de início não informado.</span>
      </p>
      <p>
        Término:
        <time
            v-if="formatarDataHoraEvento(evento.dataHoraFim)"
            :datetime="evento.dataHoraFim"
        >
            {{ formatarDataHoraEvento(evento.dataHoraFim) }}
        </time>
        <span v-else>Horário de término não informado.</span>
      </p>
      <p>{{ evento.descricaoTipo || 'Tipo não informado' }}</p>
      <p>Situação: <SeloSituacao :nome="evento.situacao" /></p>
      <p v-if="evento.situacao?.trim() === 'Cancelada'" role="status">
        Este Evento foi cancelado. A informação vem da fonte da agenda.
      </p>

      <div class="detalhe-layout">
        <div class="detalhe-acompanhar">
          <h2>Acompanhar</h2>
          
          <h3>Local do encontro</h3>
          <p>{{ localEvento || 'Local não informado' }}</p>
          
          <button type="button" class="botao-salvar" :disabled="estaSalvo(evento.id)" @click="salvarDetalhe">
            {{ estaSalvo(evento.id) ? 'Salvo' : 'Salvar neste navegador' }}
          </button>
          <p
            v-if="resultadoSalvar"
            :role="resultadoSalvar.sucesso ? 'status' : 'alert'"
          >
            {{ resultadoSalvar.mensagem }}
          </p>
          <p v-if="avisoPersistencia" role="alert">
            {{ avisoPersistencia }}
          </p>
          <p>Salvar mantém uma referência neste navegador. Não realiza inscrição nem confirma presença.</p>
        </div>
        <div class="detalhe-conteudo">
          <h2>Sobre o encontro</h2>
          <p class="descricao-evento">{{ descricaoCompleta }}</p>

          <h2>Órgãos responsáveis</h2>
          <ul v-if="orgaosResponsaveis.length">
            <li v-for="orgao in orgaosResponsaveis" :key="orgao.id">
              {{ orgao.nome.trim() }}
            </li>
          </ul>
          
          <p v-else>Órgão responsável não informado.</p>
        </div>
      </div>
    </template>
    <aside
        v-if="copiaSalva && (
            estado === 'erro' ||
            estado === 'nao-encontrado'
        )"
        aria-labelledby="titulo-copia"
    >
        <h2 id="titulo-copia">Cópia salva neste navegador</h2>

        <p>Esta cópia pode estar desatualizada.</p>

        <p v-if="horarioCopia">
            Cópia salva em {{ horarioCopia }}
            — horário de Brasília.
        </p>

        <h3>{{ copiaSalva.title }}</h3>

        <p>
            Início:
            {{ formatarDataHoraEvento(copiaSalva.startsAt) || 'Não informado.' }}
        </p>

        <p>
            Situação na cópia:
            <SeloSituacao :nome="copiaSalva.situation" />
        </p>
    </aside>
  </section>
</template>

<style scoped>
.descricao-evento {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.botao-salvar {
  width: 100%;
  min-height: 48px;
  padding: var(--space-12) var(--space-20);
  border: 1px solid var(--color-primary);
  border-radius: 8px;
  background-color: var(--color-primary);
  color: var(--color-white);
  font: inherit;
  cursor: pointer;
}

.botao-salvar:disabled {
  background-color: var(--color-light);
  border-color: var(--color-gray);
  color: var(--text-secondary);
  cursor: default;
}

.detalhe-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    "acompanhar"
    "conteudo";
  align-items: start;
  gap: var(--space-24);
}

.detalhe-acompanhar {
  grid-area: acompanhar;
}

.detalhe-conteudo {
  grid-area: conteudo;
}

.detalhe-acompanhar,
.detalhe-conteudo {
  min-width: 0;
  display: grid;
  gap: var(--space-16);
  padding: var(--space-20);
  background-color: var(--color-white);
  border: 1px solid var(--color-gray);
  border-radius: 8px;
}

.detalhe-acompanhar > *,
.detalhe-conteudo > * {
  margin-block: 0;
}

@media (min-width: 1024px) {
  .detalhe-layout {
    grid-template-columns: minmax(0, 1fr) 272px;
    grid-template-areas:
      "conteudo acompanhar";
  }
}
</style>