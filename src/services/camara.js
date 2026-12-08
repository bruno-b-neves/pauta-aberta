const BASE_URL = 'https://dadosabertos.camara.leg.br/api/v2'
const DURACAO_CACHE_SITUACOES = 24 * 60 * 60 * 1000;

let cacheSituacoes = null;

export async function listarSituacoesEvento() {
    const sinal = AbortSignal.timeout(10_000);

    if (
        cacheSituacoes &&
        Date.now() < cacheSituacoes.expiraEm
    ) {
        return structuredClone(cacheSituacoes.dados);
    }

    try {
        const response = await fetch(`${BASE_URL}/referencias/situacoesEvento`, {
            headers: {
                Accept: "application/json",
            },
            credentials: "omit",
            signal: sinal,
        });

        if (!response.ok) {
            throw new Error(`Erro ao listar situações de evento: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (!data || !Array.isArray(data.dados)) {
            throw new Error('A API retornou situações em um formato inesperado.');
        }

        const situacoes = data.dados.map((item) => {

            if (!item || typeof item !== 'object') {
                throw new Error(`
                    A API retornou uma situação com dados inesperados: ${JSON.stringify(item)}
                `);
            } else if (typeof item.cod !== 'string' || item.cod.trim() === '') {
                throw new Error(`
                    A API retornou uma situação com código inválido: ${item.cod}`
                );
            } else if (typeof item.nome !== 'string' || item.nome.trim() === '') {
                throw new Error(`
                    A API retornou uma situação com nome inválido: ${item.nome}`
                );
            }

            return {
                ...item,
                nome: item.nome.trim()
            };
        });

        cacheSituacoes = {
            dados: situacoes,
            expiraEm: Date.now() + DURACAO_CACHE_SITUACOES,
        };

        return structuredClone(situacoes);
    } catch (erro) {
        if (sinal.aborted) {
            throw sinal.reason;
        }

        throw erro;
    }
}

export async function listarEventos(
    { dataInicio, dataFim, pagina = 1, codSituacao = '' },
    { signal } = {},
) {
    const url = new URL(`${BASE_URL}/eventos`);

    url.search = new URLSearchParams({
        dataInicio,
        dataFim,
        pagina: String(pagina),
        itens: '10',
        ordem: 'ASC',
        ordenarPor: 'dataHoraInicio',
    });

    if (codSituacao !== '') {
        url.searchParams.set('codSituacao', codSituacao);
    }

    const limite = AbortSignal.timeout(10_000);

    const sinal = signal
        ? AbortSignal.any([signal, limite])
        : limite;

    try {
        const response = await fetch(url, {
            headers: {
                Accept: 'application/json',
            },
            credentials: 'omit',
            signal: sinal,
        });

        if (!response.ok) {
            throw new Error(
                `Erro ao listar eventos: ${response.status} ${response.statusText}`,
            );
        }

        const data = await response.json();

        if (
            !data ||
            !Array.isArray(data.dados) ||
            !Array.isArray(data.links)
        ) {
            throw new Error(
                'A API retornou eventos em um formato inesperado.',
            );
        }

        return {
            dados: data.dados,
            links: data.links,
        };
    } catch (erro) {
        if (sinal.aborted) {
            throw sinal.reason;
        }

        throw erro;
    }
}

export async function obterEvento(id, { signal } = {}) {

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error('ID de evento inválido.');
    }

    let limite = AbortSignal.timeout(10_000); // 10 segundos

    const sinal = signal ? AbortSignal.any([signal, limite]) : limite;

    try {
        const response = await fetch(`${BASE_URL}/eventos/${id}`, {
            headers: {
                Accept: "application/json",
            },
            credentials: "omit",
            signal: sinal,
        });

        if (response.status === 404) {
            let erro = new Error('Evento não encontrado');
            erro.status = 404;
            throw erro;
        }

        if (!response.ok) {
            throw new Error(`Erro ao obter evento: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (
            !data ||
            data.dados === null ||
            typeof data.dados !== 'object' ||
            Array.isArray(data.dados)
        ) {
            throw new Error('A API retornou o detalhe do evento em um formato inesperado.');
        }

        return data.dados;
    } catch (erro) {
        if (sinal.aborted) {
            throw sinal.reason;
        }

        throw erro;
    }
}