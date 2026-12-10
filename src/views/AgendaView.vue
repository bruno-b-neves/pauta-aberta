<template>
    <div class="agenda">
        <header>
            <h1>Encontre um evento público</h1>
            <p>Consulta à agenda da Câmara. Salvar não realiza inscrição.</p>
        </header>
        <div class="agenda-layout">
            <section class="agenda-filtros" aria-labelledby="titulo-filtros">
                <h2 id="titulo-filtros">Filtros</h2>

                <p v-if="carregando" role="status">
                    Carregando...
                </p>
                <p v-else-if="mensagemErro" role="alert">
                    {{ mensagemErro }}

                    <button type="button" @click="carregarSituacoes" :disabled="aguardandoSituacoes || carregando">
                        Tentar novamente
                    </button>
                </p>
                <p v-else-if="situacoes.length === 0" role="status">
                    Nenhuma situação disponível.
                </p>

                <p v-if="erroUrl" role="alert">
                    {{ erroUrl }}
                </p>

                <form @submit.prevent="aplicarFiltros" class="form-filtros">
                    <div class="campo-filtro">
                        <label for="data-inicio">Data Inicial</label>
                        <input id="data-inicio" v-model="dataInicio" type="date" :aria-invalid="Boolean(erroPeriodo)"
                        :aria-describedby="erroPeriodo ? 'erro-periodo' : undefined" />
                    </div>
                    <div class="campo-filtro">
                        <label for="data-fim">Data Final</label>
                        <input id="data-fim" v-model="dataFim" type="date" :aria-invalid="Boolean(erroPeriodo)"
                        :aria-describedby="erroPeriodo ? 'erro-periodo' : undefined" />
                    </div>
                    <div class="campo-filtro">
                        <label for="cod-situacao">Situação</label>
                        <select id="cod-situacao" v-model="codSituacao">
                            <option value="">Todos</option>
                            <option v-for="situacao in situacoes" :key="situacao.cod" :value="situacao.cod">
                                {{ situacao.nome }}
                            </option>
                        </select>
                    </div>
                    <p id="erro-periodo" v-if="erroPeriodo" role="alert">
                        {{ erroPeriodo }}
                    </p>
                    <button type="submit" class="botao-aplicar" :disabled="aguardandoEventos">Aplicar Filtros</button>
                </form>
            </section>

            <section aria-labelledby="titulo-resultados" class="agenda-resultados">
                <h2 id="titulo-resultados">Eventos</h2>

                <p v-if="buscandoEventos" role="status">
                    Buscando eventos...
                </p>
                <p v-else-if="erroEventos" role="alert">
                    {{ erroEventos }}
                </p>

                <button
                    v-if="erroEventos"
                    type="button"
                    :disabled="aguardandoEventos || buscandoEventos"
                    @click="restoreConsultaDaUrl(route.query)"
                >
                    Tentar novamente
                </button>

                <template v-if="resultadoEventos">
                    <p v-if="resultadoEventos" role="status">
                        Ultima consulta concluída:
                        {{ resultadoEventos.dados.length }} evento(s) nesta página.
                    </p>

                    <p v-if="horarioConsulta">
                        Dados consultados em {{ horarioConsulta }}
                        — horário de Brasília.

                        <span v-if="erroEventos">
                            A agenda pode ter mudado.
                        </span>
                    </p>

                    <p v-if="resultadoEventos.dados.length === 0">
                        Nenhum evento encontrado na última consulta concluída.
                    </p>

                    <ul v-else class="lista-eventos">
                        <li v-for="evento in resultadoEventos.dados" :key="evento.id">
                            <EventoAgendaCard :evento="evento" :consulta="route.query" />
                        </li>
                    </ul>

                    <nav aria-label="Paginação dos eventos" class="paginacao">
                        <button type="button" :disabled="aguardandoEventos || buscandoEventos || paginaAnterior === null"
                            @click="mudarPagina(paginaAnterior)">Anterior</button>

                        <span>Página {{ paginaAtual }}</span>

                        <button type="button" :disabled="aguardandoEventos || buscandoEventos || proximaPagina === null"
                            @click="mudarPagina(proximaPagina)">Próxima</button>
                    </nav>
                </template>
            </section>
        </div>
    </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRouter, useRoute, isNavigationFailure, NavigationFailureType } from 'vue-router';

import { listarSituacoesEvento, listarEventos } from '@/services/camara';
import { validarPeriodo, criarPeriodoInicial } from '@/utils/datas';
import { obterPaginaNosLinks } from '@/utils/paginacao';
import { criarQueryAgenda, readQueryAgenda } from '@/utils/consultaAgenda';

import EventoAgendaCard from '@/components/EventoAgendaCard.vue';

const router = useRouter();
const route = useRoute();
const erroUrl = ref('');

const situacoes = ref([]);
const carregando = ref(true);
const mensagemErro = ref('');

const resultadoEventos = ref(null);
const buscandoEventos = ref(false);
const erroEventos = ref('')

const aguardandoEventos = ref(false);
let temporizadorEsperaEventos = null;
let numeroConsulta = 0;
let controladorConsulta = null;

const aguardandoSituacoes = ref(false);
let temporizadorEsperaSituacoes = null;
let paginaAtiva = true;

const paginaAtual = ref(1);
const filtrosAplicados = ref(null);

const periodoInicial = criarPeriodoInicial();
const dataInicio = ref(periodoInicial.dataInicio);
const dataFim = ref(periodoInicial.dataFim);
const codSituacao = ref('');

const erroPeriodo = ref('');

const formatadorConsulta = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
});

const horarioConsulta = computed(() => {
    const valor = resultadoEventos.value?.consultadoEm;

    return valor
        ? formatadorConsulta.format(new Date(valor))
        : '';
});

const carregarSituacoes = () => {
    if (aguardandoSituacoes.value || !paginaAtiva) return;
    
    carregando.value = true;
    mensagemErro.value = '';

    listarSituacoesEvento()
        .then(resultado => {
            if (!paginaAtiva) return;
            
            situacoes.value = resultado;
        })
        .catch(erro => {
            if (!paginaAtiva) return;
            
            console.error('Falha ao consultar situações:', erro);
            mensagemErro.value = erro?.name === 'TimeoutError'
                ? 'A consulta de situações demorou mais que o esperado. Tente novamente.'
                : 'Falha ao consultar situações. Tente novamente mais tarde.';

            if (erro.status === 401 || erro.status === 403) {
                mensagemErro.value = 'A fonte de dados recusou o acesso. Tente novamente mais tarde.';
            }

            if (erro.status === 429) {
                aguardandoSituacoes.value = true;
                mensagemErro.value =
                    'O limite temporário de consultas de situações foi atingido. Aguarde para tentar novamente.';

                clearTimeout(temporizadorEsperaSituacoes);

                temporizadorEsperaSituacoes = setTimeout(() => {
                    aguardandoSituacoes.value = false;
                    temporizadorEsperaSituacoes = null;
                }, erro.retryAfterMs);

                return;
            }
        })
        .finally(() => {
            if (!paginaAtiva) return;
            carregando.value = false;
        })
    };

    const consultarEventos = async (filtros, pagina) => {
        if (aguardandoEventos.value) return;

        const consultaAtual = ++numeroConsulta;

        controladorConsulta?.abort();

        const controlador = new AbortController();
        controladorConsulta = controlador;

        buscandoEventos.value = true;
        erroEventos.value = '';
        
        try {
            const resultado = await listarEventos(
                { ...filtros, pagina },
                { signal: controlador.signal }
            );

            if (consultaAtual !== numeroConsulta) return;

            resultadoEventos.value = resultado;
            paginaAtual.value = pagina;
            filtrosAplicados.value = { ...filtros };

        } catch (erro) {
            if (!paginaAtiva) return;
            if (
                erro?.name === 'AbortError' ||
                consultaAtual !== numeroConsulta
            ) return;

        console.error('Falha ao consultar eventos:', erro);

        if (erro.status === 401 || erro.status === 403) {
            erroEventos.value =
                'A fonte de dados recusou o acesso. Tente novamente mais tarde.';
            return;
        }

        if (erro.status === 429) {
            aguardandoEventos.value = true;
            erroEventos.value =
                'O limite temporário de consultas foi atingido. Aguarde para tentar novamente.';

            clearTimeout(temporizadorEsperaEventos);

            temporizadorEsperaEventos = setTimeout(() => {
                aguardandoEventos.value = false;
                temporizadorEsperaEventos = null;
            }, erro.retryAfterMs);

            return;
        }

        erroEventos.value = erro?.name === 'TimeoutError'
            ? 'A consulta demorou mais que o esperado. Tente novamente.'
            : 'Não foi possível atualizar os eventos. Tente novamente.';
    } finally {
        if (consultaAtual === numeroConsulta) {
            buscandoEventos.value = false;
            controladorConsulta = null;
        }
    }
}

const restoreConsultaDaUrl = async (query) => {
    if (aguardandoEventos.value) return;

    numeroConsulta++;
    controladorConsulta?.abort();
    controladorConsulta = null;

    buscandoEventos.value = false;

    if (route.name !== 'Agenda') return;

    erroUrl.value = '';
    erroPeriodo.value = '';
    erroEventos.value = '';

    try {
        if (Object.keys(query).length === 0) {
            await router.replace({
                query: criarQueryAgenda({
                    dataInicio: periodoInicial.dataInicio,
                    dataFim: periodoInicial.dataFim,
                    codSituacao: ''
                }, 1),
            });

            return;
        }

        const { filtros, pagina } = readQueryAgenda(query);

        dataInicio.value = filtros.dataInicio;
        dataFim.value = filtros.dataFim;
        codSituacao.value = filtros.codSituacao;

        await consultarEventos(filtros, pagina);
    } catch (erro) {
        erroUrl.value = erro.message
    }
};

const navigateForConsulta = async (filtros, pagina) => {
    let falha = await router.push({
        name: 'Agenda',
        query: criarQueryAgenda(filtros, pagina),
    })

    if (isNavigationFailure(falha, NavigationFailureType.duplicated)) {
        await restoreConsultaDaUrl(route.query);
    }
}

const aplicarFiltros = async () => {
    erroPeriodo.value = validarPeriodo(
        dataInicio.value,
        dataFim.value
    );

    if (erroPeriodo.value) return;

    if (aguardandoEventos.value) return;

    await navigateForConsulta({
        dataInicio: dataInicio.value,
        dataFim: dataFim.value,
        codSituacao: codSituacao.value
    }, 1)
};

const mudarPagina = async (pagina) => {
    if (buscandoEventos.value || !filtrosAplicados.value || !Number.isSafeInteger(pagina) || pagina < 1) return;
    if (aguardandoEventos.value) return;
    await navigateForConsulta(filtrosAplicados.value, pagina)
};

const paginaAnterior = computed(() =>
    obterPaginaNosLinks(
        resultadoEventos.value?.links ?? [],
        'previous'
    )
);

const proximaPagina = computed(() =>
    obterPaginaNosLinks(
        resultadoEventos.value?.links ?? [],
        'next'
    )
);

watch(() => route.query, restoreConsultaDaUrl, { immediate: true });

onBeforeUnmount(() => {
    numeroConsulta++;
    controladorConsulta?.abort();
    controladorConsulta = null;
    paginaAtiva = false;
    clearTimeout(temporizadorEsperaEventos);
    clearTimeout(temporizadorEsperaSituacoes);
});

carregarSituacoes();
</script>

<style scoped>
.agenda {
    display: grid;
    gap: var(--space-24);
}

.agenda-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
    gap: var(--space-24);
}

.agenda-filtros,
.agenda-resultados {
    min-width: 0;
}

/* Estilo para o filtro */
.form-filtros {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-16);
    background-color: var(--color-white);
    padding: var(--space-20);
    border: 1px solid var(--color-gray);
    border-radius: 8px;
}

.campo-filtro {
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
    min-width: 0;
}

.campo-filtro label {
    font-size: 0.875rem;
    font-weight: 400;
    line-height: 1.25rem;
    color: var(--text-secondary);
}

.campo-filtro input,
.campo-filtro select {
    width: 100%;
    min-width: 0;
    padding: var(--space-8);
    border: 1px solid var(--color-gray);
}

.botao-aplicar {
    width: 100%;
    background-color: var(--color-primary);
    color: var(--color-white);
    font-weight: 400;
    border: none;
    cursor: pointer;
}

.campo-filtro input,
.campo-filtro select,
.botao-aplicar {
    min-height: 3rem;
    border-radius: 8px;
    font: inherit;
}

.form-filtros > #erro-periodo {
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


/* Estilo paginacao */
.paginacao {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-8)
}

.paginacao button[type=button] {
    height: 44px
}

@media (min-width: 640px) {
    .form-filtros {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--space-20);
    }

    .form-filtros > #erro-periodo,
    .form-filtros > .botao-aplicar {
        grid-column: 1 / -1;
    }
}

@media (min-width: 1024px) {
    .agenda-layout {
        grid-template-columns: 272px minmax(0, 1fr);
    }

    .form-filtros {
        grid-template-columns: repeat(1, minmax(0, 1fr));
    }
}
</style>
