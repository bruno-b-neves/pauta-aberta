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
        <ul v-else>
            <li v-for="situacao in situacoes" :key="situacao.cod">
                {{ situacao.cod }} - {{ situacao.nome }}
            </li>
        </ul>
    </section>
</template>

<script setup>
import { ref } from 'vue';
import { listarSituacoesEvento, listarEventos, obterEvento } from '@/services/camara';

const situacoes = ref([]);
const carregando = ref(true);
const mensagemErro = ref('');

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

listarEventos({
    dataInicio: '2026-12-04',
    dataFim: '2026-12-10',
})
    .then(resultado => {
        console.log('Eventos encontrados:', resultado);

        const primeiroEvento = resultado.dados[0];

        if (!primeiroEvento) {
            console.warn('Nenhum evento encontrado no período especificado.');
            return;
        }

        return obterEvento(primeiroEvento.id)
            .then(detalhe => {
                console.log('Detalhes do evento:', detalhe);
            });
    })
    .catch(erro => {
        console.error('Falha ao consultar eventos:', erro);
    });

carregarSituacoes();
</script>

<style scoped>

</style>