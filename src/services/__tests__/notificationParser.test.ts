import {RawNotificationPayload} from '../../types';

const SANTANDER = 'br.com.santander.benfico';
const NUBANK = 'com.nu.production';

/** Carrega o parser com uma lista de cartões própria, sem depender do .env da máquina. */
function loadParser(cards: string[] = ['1234', '5678']) {
  let parser!: typeof import('../notificationParser');
  jest.isolateModules(() => {
    jest.doMock('../../config/cards', () => ({SANTANDER_CARDS: cards}));
    parser = require('../notificationParser');
  });
  return parser.parseNotification;
}

function payload(overrides: Partial<RawNotificationPayload> = {}): RawNotificationPayload {
  return {
    packageName: NUBANK,
    appName: 'Nubank',
    title: '',
    text: 'Compra aprovada em PADARIA CENTRAL R$ 12,50',
    timestamp: new Date(2026, 5, 10, 12).getTime(),
    ...overrides,
  };
}

describe('valor', () => {
  const parse = loadParser();

  it.each([
    ['R$ 12,50', 12.5],
    ['R$12,50', 12.5],
    ['R$ 50', 50],
    ['R$ 1.234,56', 1234.56],
    ['R$ 1.234.567,89', 1234567.89],
    ['R$ 1.234', 1234],
    ['R$ 1234,56', 1234.56],
    ['R$ 1234', 1234],
    ['R$ 45.90', 45.9],
    ['R$ 1234.50', 1234.5],
  ])('lê %s como %d', (text, expected) => {
    expect(parse(payload({text}))?.amount).toBe(expected);
  });

  it.each(['Sua fatura fechou', 'Compra de R$ 0,00', ''])('ignora "%s"', text => {
    expect(parse(payload({text}))).toBeNull();
  });
});

describe('loja', () => {
  const parse = loadParser();

  it.each([
    ['Compra aprovada em PADARIA CENTRAL R$ 12,50', 'PADARIA CENTRAL'],
    ['Compra aprovada em Padaria São João R$ 9,90', 'PADARIA SÃO JOÃO'],
    ['Pagamento para JOAO SILVA R$ 5,00', 'JOAO SILVA'],
    ['Debitado em MERCADO BOM R$ 80,00', 'MERCADO BOM'],
    ['IFOOD - R$ 30,00', 'IFOOD'],
  ])('extrai de "%s"', (text, expected) => {
    expect(parse(payload({text}))?.merchant).toBe(expected);
  });

  it('usa o nome do app quando não encontra a loja', () => {
    expect(parse(payload({text: 'R$ 10,00'}))?.merchant).toBe('NUBANK');
  });
});

describe('filtro de cartão do Santander', () => {
  const santander = (text: string) =>
    payload({packageName: SANTANDER, appName: 'Santander', text});

  it('captura compra de cartão configurado e mostra o final', () => {
    const expense = loadParser()(santander('Cartão final 5678: compra em LOJA X R$ 20,00'));
    expect(expense?.amount).toBe(20);
    expect(expense?.appName).toBe('Santander •••• 5678');
  });

  it('procura o final do cartão também no título', () => {
    const expense = loadParser()({
      ...santander('Compra em LOJA X R$ 20,00'),
      title: 'Cartão final 1234',
    });
    expect(expense).not.toBeNull();
  });

  it('descarta compra de cartão não configurado', () => {
    expect(loadParser()(santander('Cartão final 9999: compra em LOJA X R$ 20,00'))).toBeNull();
  });

  it('captura tudo quando nenhum cartão está configurado', () => {
    const expense = loadParser([])(santander('Cartão final 9999: compra em LOJA X R$ 20,00'));
    expect(expense?.amount).toBe(20);
    expect(expense?.appName).toBe('Santander');
  });
});

describe('outros bancos', () => {
  it.each([
    ['Nubank', NUBANK],
    ['Itaú', 'br.com.itau'],
    ['Inter', 'br.com.inter'],
    ['PicPay', 'com.picpay'],
  ])('%s não passa pelo filtro de cartão', (appName, packageName) => {
    const expense = loadParser()(
      payload({appName, packageName, text: 'Cartão final 9999: compra em LOJA X R$ 20,00'}),
    );
    expect(expense).toMatchObject({amount: 20, merchant: 'LOJA X', appName, packageName});
  });
});

it('agrupa o gasto pelo mês da notificação', () => {
  expect(loadParser()(payload())?.monthKey).toBe('2026-06');
});
