# Nzila — página de lançamento

Página de lançamento da Nzila, o mapa de postos de combustível de Angola, com preços e rotas.
Feita com React, TypeScript e Vite.

## Como executar

Requer Node 20.19+ ou 22.12+. Na pasta do projeto:

```bash
npm install
npm run dev
```

Abre o endereço que aparecer no terminal (normalmente http://localhost:5173).

| Comando | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm test` | testes da contagem e da inscrição |
| `npm run build` | verifica os tipos e gera a pasta `dist/` |
| `npm run preview` | mostra o resultado do build |

## Dependências

- `react`, `react-dom`
- `@fontsource/dseg7` — números do visor
- `@fontsource/playfair-display` — título e nome NZILA
- `@fontsource/inter` — restantes textos
- Desenvolvimento: `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `@types/react`, `@types/react-dom`

## Estrutura

```
src/
  App.tsx                  composição da página
  main.tsx                 arranque e importação das fontes
  components/
    CountdownPanel.tsx     painel "Bomba 01"
    TimeUnit.tsx           dias, horas, minutos, segundos
    RollingDigit.tsx       rolo de um dígito
    FuelGauge.tsx          medidor de combustível (SVG)
    NotifyForm.tsx         formulário "Avisa-me"
    icons.tsx              ícones
  lib/
    countdown.ts           matemática da contagem
    useCountdown.ts        atualização a cada segundo
    subscribe.ts           envio da inscrição
    *.test.ts              testes
  styles/
    tokens.css             cores, fontes e transparências
    app.css                desenho e responsividade
  assets/logo-nzila.svg    logótipo (marcador provisório)
supabase/migrations/       tabela e função de inscrição
```

## Onde mudar o visual

| Quero mudar | Ficheiro | Procurar |
| --- | --- | --- |
| Cores | `src/styles/tokens.css` | `--bg`, `--gold`, `--lcd` |
| Brilho do fundo | `src/styles/tokens.css` | `--bg-glow` |
| Fontes | `tokens.css` e `main.tsx` | `--font-title`, `--font-text` |
| Largura da página | `src/styles/app.css` | `.page` |
| Tamanho dos números | `src/styles/app.css` | `.unit__digits` (há outro valor para telemóvel) |
| Textos principais | `src/App.tsx` | |

## Contagem

Não há data real de lançamento. A contagem é cíclica e igual para todos os visitantes:

- começa em 64 dias, a partir de `2026-12-11T13:38:27Z`;
- ao chegar a 34 dias, volta a 63;
- repete de 63 até 34.

O medidor mostra o tempo restante a dividir por 64 dias, por isso o ponteiro anda entre F e cerca de 53%.

## Inscrições (por configurar)

**Sem esta configuração, nenhum email é guardado**, e o formulário avisa o visitante.

1. No Supabase (ou Lovable Cloud), executa o ficheiro SQL de `supabase/migrations/` no editor SQL.
2. Copia `.env.example` para `.env` e preenche:
   ```
   VITE_SUPABASE_URL=
   VITE_SUPABASE_PUBLISHABLE_KEY=
   ```
3. Reinicia o `npm run dev`, faz uma inscrição de teste e confirma que a linha aparece na tabela.

Usa só a chave pública. **Nunca** coloques a chave `service_role` ou `secret` no projeto.

Os visitantes não podem ler a tabela. Só podem chamar `subscribe_to_launch`, que valida os dados e não duplica emails.

## Pendente

- [ ] Substituir o logótipo provisório pelo oficial (se for PNG, mudar o `import` em `App.tsx`)
- [ ] Configurar a gravação das inscrições
- [ ] Limitar pedidos abusivos (há um campo anti-bot, mas não há limite de pedidos)
- [ ] Escolher um serviço de email e a data real do anúncio. Não automatizar o envio com base nesta contagem

## Problemas comuns

**`Failed to resolve import "@fontsource/..."`** — falta instalar o pacote:

```bash
npm install @fontsource/dseg7 @fontsource/inter @fontsource/playfair-display
```
