import { obterTituloEvento } from "@/utils/eventos";
import { formatarDataHoraEvento } from '@/utils/datas';

const CHAVE = 'pa:v1';
export const LIMIT = 20;

const isCapturedAtValido = valor => { // Verifica se o valor é uma string de data ISO válida
    if (typeof valor !== 'string') return false;

    const data = new Date(valor);

    return Number.isFinite(data.getTime()) &&
        data.toISOString() === valor;
};

export const createResumeSave = evento => { // Cria um resumo do evento para salvar no localStorage
    if (!Number.isSafeInteger(evento?.id) || evento.id <= 0) throw new Error('Evento inválido para salvar.');

    return {
        id: evento.id,
        title: obterTituloEvento(evento),
        startsAt: evento.dataHoraInicio ?? null,
        situation: typeof evento.situacao === 'string'
            ? evento.situacao.trim() : '',
        capturedAt: new Date().toISOString()
    }
}

export const isRegistroValido = (item) => { // Verifica se o registro do evento salvo é válido
    return (
        item !== null &&
        typeof item === 'object' &&
        Number.isSafeInteger(item.id) &&
        item.id > 0 &&
        typeof item.title === 'string' &&
        item.title.trim().length > 0 &&
        (item.startsAt === null || typeof item.startsAt === 'string' && Boolean(formatarDataHoraEvento(item.startsAt))) &&
        typeof item.situation === 'string' &&
        isCapturedAtValido(item.capturedAt)
    );
};

export const lerEventosSalvos = () => { // Lê os eventos salvos do localStorage e retorna um objeto com os eventos válidos e avisos
    let raw;

    // 1. Leia localStorage.getItem(CHAVE) com tratamento de indisponibilidade
    try {
        raw = localStorage.getItem(CHAVE);
    } catch {
        return {
            salvos: [],
            aviso: 'Não foi possível acessar o armazenamento local do navegador.',
        };
    }

    // 2. Se não existir conteúdo, retorne uma lista vazia sem aviso
    if (raw === null) {
        return { salvos: [], aviso: '' };
    }

    // 3. Faça JSON.parse() dentro de try/catch
    let dados;
    try {
        dados = JSON.parse(raw);
    } catch {
        return {
            salvos: [],
            aviso: 'Os dados salvos estão corrompidos e não puderam ser lidos.',
        };
    }

    // 4. Confira schemaVersion === 1 e se saved é um array
    if (
        dados === null ||
        typeof dados !== 'object' ||
        dados.schemaVersion !== 1 ||
        !Array.isArray(dados.saved)
    ) {
        return {
            salvos: [],
            aviso: 'Formato ou versão dos dados salvos é incompatível.',
        };
    }

    const validos = [];
    const idsVistos = new Set();
    const avisos = [];
    let teveInvalido = false;
    let teveDuplicado = false;

    // 5 e 6. Preserve registros válidos, descarte inválidos e remova duplicações por ID
    for (const item of dados.saved) {
        if (!isRegistroValido(item)) {
            teveInvalido = true;
            continue;
        }

        if (idsVistos.has(item.id)) {
            teveDuplicado = true;
            continue;
        }

        idsVistos.add(item.id);
        validos.push(item);
    }

    if (teveInvalido) {
        avisos.push('Alguns registros inválidos foram ignorados.');
    }

    if (teveDuplicado) {
        avisos.push('Registros duplicados foram ignorados.');
    }

    // 7. Se houver mais de 20 registros válidos, recuse com aviso sem alterar o storage
    if (validos.length > LIMIT) {
        return {
            salvos: [],
            aviso: `O armazenamento excede o limite máximo de ${LIMIT} eventos salvos.`,
        };
    }

    return {
        salvos: validos,
        aviso: avisos.join(' '),
    };
};

export const gravarEventosSalvos = (salvos) => { // Grava os eventos salvos no localStorage com validação e tratamento de erros
    if (!Array.isArray(salvos)) {
        return {
            sucesso: false,
            aviso: 'A lista de eventos para gravação é inválida.',
        };
    }

    if (salvos.length > LIMIT) {
        return {
            sucesso: false,
            aviso: `Não é possível salvar mais de ${LIMIT} eventos.`,
        };
    }

    if (salvos.some(item => !isRegistroValido(item))) {
        return {
            sucesso: false,
            aviso: 'Há registros inválidos para gravação.',
        }
    }

    const ids = new Set(salvos.map(item => item.id))

    if (ids.size !== salvos.length) {
        return {
            sucesso: false,
            aviso: 'Há IDs duplicados para gravação.',
        }
    }

    const payload = {
        schemaVersion: 1,
        saved: salvos.map(({
            id,
            title,
            startsAt,
            situation,
            capturedAt,
        }) => ({
            id,
            title,
            startsAt,
            situation,
            capturedAt,
        })),
    };

    try {
        const serializado = JSON.stringify(payload);
        localStorage.setItem(CHAVE, serializado);
        return { sucesso: true, aviso: '' };
    } catch (erro) {
        const isQuotaExceeded =
            erro instanceof DOMException &&
            (erro.name === 'QuotaExceededError' ||
                erro.name === 'NS_ERROR_DOM_QUOTA_REACHED');

        return {
            sucesso: false,
            aviso: isQuotaExceeded
                ? 'Limite de armazenamento do navegador atingido.'
                : 'Não foi possível gravar os eventos no armazenamento local.',
        };
    }
};


