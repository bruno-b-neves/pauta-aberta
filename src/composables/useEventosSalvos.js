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
const totalSalvos = computed(() => salvos.value.length);

let inicializado = false;
let preservarStorage = false;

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

    if (!preservarStorage) {
        const gravacao = gravarEventosSalvos(salvos.value);

        avisoPersistencia.value = gravacao.sucesso
            ? ''
            : `${gravacao.aviso} As alterações estão disponíveis apenas nesta sessão.`;
    }

    return {
        sucesso: true,
        mensagem: 'Evento adicionado à lista.',
    };
}

export function useEventosSalvos() {
    inicializar();

    return {
        salvos: readonly(salvos),
        totalSalvos,
        avisoPersistencia: readonly(avisoPersistencia),
        estaSalvo,
        salvarEvento,
    };
}