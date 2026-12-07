<template>
    <section>
        <h1>Encontre um evento público</h1>
        <p>Consulta à agenda da Câmara. Salvar não realiza inscrição.</p>

        <p v-if="carregando" role="status">
            Carregando...
        </p>
        <p v-else-if="mensagemErro" role="alert">
            {{ mensagemErro }}

            <button @click="carregarSituacoes">Tentar novamente</button>
        </p>
        <p v-else-if="situacoes.length === 0" role="status">
            Nenhuma situação disponível.
        </p>

        <form @submit.prevent="aplicarFiltros">
            <label for="data-inicio">Data Inicial</label>
            <input
                id="data-inicio"
                v-model="dataInicio"
                type="date"
                :aria-invalid="Boolean(erroPeriodo)"
                :aria-describedby="erroPeriodo ? 'erro-periodo' : undefined"
            />
            <label for="data-fim">Data Final</label>
            <input
                id="data-fim"
                v-model="dataFim"
                type="date"
                :aria-invalid="Boolean(erroPeriodo)"
                :aria-describedby="erroPeriodo ? 'erro-periodo' : undefined"
            />
            <label for="cod-situacao">Situação</label>
            <select
                id="cod-situacao"
                v-model="codSituacao"
            >
                <option value="">Todos</option>
                <option v-for="situacao in situacoes" :key="situacao.cod" :value="situacao.cod">
                    {{ situacao.nome }}
                </option>
            </select>
            <p id="erro-periodo" v-if="erroPeriodo" role="alert">
                {{ erroPeriodo }}
            </p>
            <button>Aplicar Filtros</button>
        </form>

        <p v-if="buscandoEventos" role="status">
            Buscando eventos...
        </p>
        <p v-else-if="erroEventos" role="alert">
            {{ erroEventos }}
        </p>

        <p v-if="resultadoEventos" role="status">
            Ultima consulta concluída:
            {{ resultadoEventos.dados.length }} evento(s) nesta página.
        </p>
    </section>

    <section v-if="resultadoEventos" aria-labelledby="titulo-resultados">
      <h2 id="titulo-resultados">Eventos da última consulta</h2>

      <p v-if="resultadoEventos.dados.length === 0">
        Nenhum evento encontrado na última consulta concluída.
      </p>

      <ul v-else class="lista-eventos">
        <li
          v-for="evento in resultadoEventos.dados"
          :key="evento.id"
        >
          <article class="evento-card">
            <p>
              Início:
              <time
                v-if="formatarDataHoraEvento(evento.dataHoraInicio)"
                :datetime="evento.dataHoraInicio"
              >
                {{ formatarDataHoraEvento(evento.dataHoraInicio) }}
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
            <h3>
              <RouterLink :to="`/eventos/${evento.id}`">
                {{ obterTituloEvento(evento) }}
              </RouterLink>
            </h3>

            <p>{{ evento.descricaoTipo || 'Tipo não informado' }}</p>
            <p>Situação: {{ evento.situacao || 'Não informada' }}</p>
          </article>
        </li>
      </ul>
    </section>
</template>

<script setup>
import { ref } from 'vue';
import { RouterLink } from 'vue-router';

import { listarSituacoesEvento, listarEventos } from '@/services/camara';
import { validarPeriodo, criarPeriodoInicial, formatarDataHoraEvento } from '@/utils/datas';
import { obterTituloEvento } from '@/utils/eventos';

const situacoes = ref([]);
const carregando = ref(true);
const mensagemErro = ref('');

const resultadoEventos = ref(null);
const buscandoEventos = ref(false);
const erroEventos = ref('');

let numeroConsulta = 0;

const periodoInicial = criarPeriodoInicial();
const dataInicio = ref(periodoInicial.dataInicio);
const dataFim = ref(periodoInicial.dataFim);
const codSituacao = ref('');

const erroPeriodo = ref('');



const carregarSituacoes = () => {
    carregando.value = true;
    mensagemErro.value = '';

    listarSituacoesEvento()
        .then(resultado => {
            situacoes.value = resultado;
        })
        .catch(erro => {
            console.error('Falha ao consultar situações:', erro);
            mensagemErro.value = 'Falha ao consultar situações. Tente novamente mais tarde.';
        })
        .finally(() => {
            carregando.value = false;
        })
};

const aplicarFiltros = async () => {
    erroPeriodo.value = validarPeriodo(
        dataInicio.value,
        dataFim.value
    );

    if (erroPeriodo.value) return;

    const consultaAtual = ++numeroConsulta;

    buscandoEventos.value = true;
    erroEventos.value = '';

    try {
        const resultado = await listarEventos({
            dataInicio: dataInicio.value,
            dataFim: dataFim.value,
            codSituacao: codSituacao.value,
            pagina: 1
        });

        if (consultaAtual !== numeroConsulta) return;

        resultadoEventos.value = resultado;
    } catch (erro) {
        if (consultaAtual === numeroConsulta) {
            console.error('Falha ao consultar eventos:', erro);

            erroEventos.value = 'Não foi possível consultar eventos. Tente aplicar os filtros novamente.';
        }
    } finally {
        if (consultaAtual === numeroConsulta) {
            buscandoEventos.value = false;
        }
    }
}

carregarSituacoes();
</script>

<style scoped>

    /* Estilo para o filtro */
    form {
        display: flex;
        flex-direction: column;
        gap: var(--space-8);
    }

    form label {
        font-size: 0.875rem;
        font-weight: 400;
        line-height: 1.25rem;
        color: var(--text-secondary);
    }

    form input, form select, form button {
        min-height: 3rem;
        border-radius: 8px;
        font: inherit;
    }

    form input, form select {
        padding: var(--space-8);
        border: 1px solid var(--color-gray);
    }

    form button {
        background-color: var(--color-primary);
        color: var(--color-white);
        font-weight: 400;
        border: none;
    }

    form p#erro-periodo {
        color: rgb(212, 29, 29);
        font-size: 0.875rem;
    }

    /* Estilo para a lista de eventos */
    .lista-eventos {
      display: grid;
      grid-template-columns: 1fr;
      list-style-type: none;
      padding: var(--space-16) 0;
      gap: var(--space-16);
    }

    .lista-eventos .evento-card {
      display: grid;
      grid-template-columns: 1fr;
      background-color: var(--color-white);
      padding: var(--space-20);
      border: 1px solid var(--color-gray);
      border-radius: 8px;
      gap: var(--space-12);
    }

    .lista-eventos .evento-card h3, .lista-eventos .evento-card p {
      overflow-wrap: anywhere;
      margin: 0;
    }
</style>
