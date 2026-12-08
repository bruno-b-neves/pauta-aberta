<template>
  <section>
    <RouterLink :to="{ name: 'Agenda', query: route.query }">
      Voltar à agenda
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

      <button type="button" @click="carregarEvento(route.params.id)">Tentar novamente</button>
    </div>

    <template v-else-if="estado === 'sucesso' && evento">
      <p>{{ evento.descricaoTipo || 'Tipo não informado' }}</p>
      <p>Situação: {{ evento.situacao || 'Não informada' }}</p>

      <h2>Sobre o encontro</h2>
      <p class="descricao-evento">{{ descricaoCompleta }}</p>
    </template>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

import { obterEvento } from '@/services/camara';
import { obterTituloEvento } from '@/utils/eventos';

const route = useRoute();

const evento = ref(null);
const estado = ref('carregando');
const messagemErro = ref('');

let numeroConsulta = 0;

const descricaoCompleta = computed(() => {
  let descricao = evento.value?.descricao;

  return typeof descricao === 'string' && descricao.trim() ? descricao : 'Descrição não informada.';
})

const loadingEvento = async (valueId) => {
  const consultaAtual = ++numeroConsulta;

  evento.value = null;
  messagemErro.value = '';

  let id = Number(valueId);

  if (typeof valueId !== 'string' || !/^[1-9]\d*$/.test(valueId) || !Number.isSafeInteger(id)) {
    estado.value = 'id-invalido';
    return;
  }

  estado.value = 'carregando';

  try {
    let resultado = await obterEvento(id);

    if (consultaAtual !== numeroConsulta) return;

    evento.value = resultado;
    estado.value = 'sucesso';
  } catch (erro) {
    if (consultaAtual !== numeroConsulta) return;

    if (erro.status === 404) {
      estado.value = 'nao-encontrado';
      return;
    }

    messagemErro.value =  'Não foi possível carregar o evento. Tente novamente.';
    estado.value = 'erro';
  }
}

watch(() => route.params.id, loadingEvento, { immediate: true });

onBeforeUnmount(() => {
  numeroConsulta++;
});
</script>

<style scoped>
.descricao-evento {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>