# Nzila — página de lançamento

React + TypeScript + Vite. Requer Node 20.19+ ou 22.12+.

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # testes da contagem e da inscrição
npm run build     # gera dist/
npm run preview   # serve o build
```

## Pendente antes de publicar

1. **Logótipo.** `src/assets/logo-nzila.svg` é um marcador provisório. Substitui-o pelo oficial.
   Se for PNG, guarda-o como `logo-nzila.png` e muda o `import` em `src/App.tsx`.
2. **Gravação de inscrições.** Sem configuração, o formulário diz que o email não foi guardado.
   - No Supabase (ou Lovable Cloud), executa
     `supabase/migrations/20261212000000_launch_subscribers.sql` no editor SQL.
   - Copia `.env.example` para `.env` e preenche o URL do projeto e a chave pública
     (publishable ou anon). Nunca uses a chave `service_role`/`secret`.
   - Reinicia o `npm run dev` (ou volta a fazer o build) e faz uma inscrição de teste.
     Confirma no painel que a linha existe.
3. **Proteção contra abuso.** Há honeypot, mas não há limite de pedidos. Antes de divulgar muito a
   página, considera CAPTCHA (validado no servidor) ou limitação de pedidos.
4. **Envio de emails.** Não está implementado. Precisa de um serviço de email e de uma data real.
   Não automatizar com base no contador, que é cíclico.

## Estrutura

- `src/lib/countdown.ts` — matemática pura do ciclo
- `src/lib/useCountdown.ts` — atualização por segundo
- `src/lib/subscribe.ts` — `subscribeToLaunch(input)`
- `src/components/` — painel, dígitos, medidor, formulário
- `src/styles/tokens.css` — cores, transparências e sombras
- `supabase/migrations/` — tabela, permissões e validação no servidor

## Integrar num projeto React existente (ex.: Lovable)

Copia `src/components`, `src/lib`, `src/styles`, `src/assets` e o conteúdo de `App.tsx` para a
rota pretendida, instala `@fontsource/dseg7` e importa a fonte e os dois CSS. Os estilos usam
nomes como `.card` e regras em `body`; num projeto com Tailwind, confirma que não há conflitos.
