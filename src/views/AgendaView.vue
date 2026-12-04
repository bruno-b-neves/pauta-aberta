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
import { listarSituacoesEvento } from '@/services/camara';

const situacoes = ref([]);
const carregando = ref(true);
const mensagemErro = ref('');

listarSituacoesEvento()
    .then((resultado) => {
        situacoes.value = resultado;
    })
    .catch((erro) => {
        console.error('Falha ao consultar situações:', erro);
        mensagemErro.value = 'Falha ao consultar situações. Tente novamente mais tarde.';
    })
    .finally(() => {
        carregando.value = false;
    });

const carregarSituacoes = () => {
    carregando.value = true;
    mensagemErro.value = '';

    listarSituacoesEvento()
        .then(resultado => {
            situacoes.value = resultado;
        })
        .catch(erro => {
            mensagemErro.value = 'Falha ao consultar situações. Tente novamente mais tarde.';
        })
        .finally(() => {
            carregando.value = false;
        })
};

carregarSituacoes();
</script>

<style scoped>

</style>