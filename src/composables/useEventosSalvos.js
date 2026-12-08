import { computed, readonly, ref } from 'vue';

import {
    LIMIT,
    isRegistroValido,
    createResumeSave,
    lerEventosSalvos,
    gravarEventosSalvos,
} from '@/services/salvosStorage';

const salvos = ref([]);
const avisoPersistencia = ref('');
const ultimaRemocao = ref(null);
const totalSalvos = computed(() => salvos.value.length);

const PRAZO_DESFAZER = 8000;

let inicializado = false;
let preservarStorage = false;
let temporizadorDesfazer = null;

function inicializar() {
    if (inicializado) return;

    const leitura = lerEventosSalvos();

    salvos.value = leitura.salvos;

    preservarStorage =
        Boolean(leitura.aviso) &&
        leitura.salvos.length === 0;

    avisoPersistencia.value = preservarStorage
        ? `${leitura.aviso} Novas alterações ficarão apenas nesta sessão.`
        : leitura.aviso;

    inicializado = true;
}

function persistirSalvos() {
    if (preservarStorage) return;

    const gravacao = gravarEventosSalvos(salvos.value);

    avisoPersistencia.value = gravacao.sucesso
        ? ''
        : `${gravacao.aviso} As alterações estão disponíveis apenas nesta sessão.`;
}

function limparEstadoDesfazer() {
    if (temporizadorDesfazer) {
        clearTimeout(temporizadorDesfazer);
        temporizadorDesfazer = null;
    }

    ultimaRemocao.value = null;
}

function estaSalvo(id) {
    return salvos.value.some(item => item.id === id);
}

function salvarEvento(evento) {
    if (estaSalvo(evento?.id)) {
        return {
            sucesso: true,
            mensagem: 'O evento já está na sua lista.',
        };
    }

    if (salvos.value.length >= LIMIT) {
        return {
            sucesso: false,
            mensagem: `Limite de ${LIMIT} eventos salvos atingido.`,
        };
    }

    let resumo;

    try {
        resumo = createResumeSave(evento);
    } catch {
        return {
            sucesso: false,
            mensagem: 'Evento inválido para salvar.',
        };
    }

    if (!isRegistroValido(resumo)) {
        return {
            sucesso: false,
            mensagem: 'O evento contém dados inválidos para salvar.',
        };
    }

    salvos.value = [...salvos.value, resumo];
    persistirSalvos();

    return {
        sucesso: true,
        mensagem: 'Evento adicionado à lista.',
    };
}

function removerEvento(id) {
    const indiceOriginal = salvos.value.findIndex(item => item.id === id);

    if (indiceOriginal === -1) {
        return {
            sucesso: false,
            mensagem: 'Evento não encontrado na lista de salvos.',
        };
    }

    const eventoRemovido = { ...salvos.value[indiceOriginal] };

    limparEstadoDesfazer();

    salvos.value = salvos.value.filter(item => item.id !== id);
    persistirSalvos();

    ultimaRemocao.value = {
        item: eventoRemovido,
        indice: indiceOriginal,
        expiraEm: Date.now() + PRAZO_DESFAZER,
    };

    temporizadorDesfazer = setTimeout(() => {
        limparEstadoDesfazer();
    }, PRAZO_DESFAZER);

    return {
        sucesso: true,
        mensagem: 'Evento removido dos salvos.',
    };
}

function desfazerRemocao() {
    const pendente = ultimaRemocao.value;

    if (!pendente || Date.now() >= pendente.expiraEm) {
        limparEstadoDesfazer();
        return {
            sucesso: false,
            mensagem: 'O prazo para desfazer a remoção expirou.',
        };
    }

    const { item, indice } = pendente;
    limparEstadoDesfazer();

    if (estaSalvo(item.id)) {
        return {
            sucesso: true,
            mensagem: 'O evento já está na sua lista.',
        };
    }

    if (salvos.value.length >= LIMIT) {
        return {
            sucesso: false,
            mensagem: `Não foi possível restaurar: limite de ${LIMIT} eventos salvos atingido.`,
        };
    }

    const novaLista = [...salvos.value];
    const posicaoInsercao = Math.min(Math.max(0, indice), novaLista.length);

    novaLista.splice(posicaoInsercao, 0, item);

    salvos.value = novaLista;
    persistirSalvos();

    return {
        sucesso: true,
        mensagem: 'Remoção desfeita com sucesso.',
    };
}

export function useEventosSalvos() {
    inicializar();

    return {
        salvos: readonly(salvos),
        totalSalvos,
        avisoPersistencia: readonly(avisoPersistencia),
        ultimaRemocao: readonly(ultimaRemocao),
        estaSalvo,
        salvarEvento,
        removerEvento,
        desfazerRemocao,
    };
}
