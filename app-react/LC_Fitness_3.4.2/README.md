# LC Fitness — Etapa 3.1 | Fundação 0.1.0

Código inicial React + TypeScript + Vite + Capacitor. Android primeiro. Não é APK nem versão de produção.

## Windows 11
1. Instale Node.js 22 ou superior compatível e extraia o ZIP.
2. Abra PowerShell dentro da pasta LC_Fitness_3.1.
3. Execute `npm install`, depois `npm run dev`.
4. Abra o endereço local informado pelo Vite (normalmente http://localhost:5173).
5. Execute `npm test` e `npm run build` para validar.

## Android (opcional nesta etapa)
Instale Android Studio, SDK e JDK compatíveis com Capacitor 7 (JDK 21). Após instalar dependências:
```
npm run build
npm run android:init
npm run android:sync
npm run android:open
```
Execute o comando android:init apenas uma vez. O identificador com.lcfitness.app é provisório: confirmar antes de publicar. Não há pasta Android gerada, APK, assinatura digital ou conexão à Play Store.

## Escopo
- Shell responsivo, paleta escura oficial, navegação hash e 13 rotas de módulos + Mais.
- Tela inicial sem medições fictícias, atalhos e telas de preparação.
- Preços em centavos e flags de integração desligadas.
- Sem avatars, loja FitCoins ou integração de pagamento no lançamento deste protótipo.
- Sem cadastro real, dados de saúde, uploads, publicidade, IA, banco remoto ou acesso administrativo nesta etapa.

## Validação realizada
Node 22.16.0: dois testes de configuração aprovados. Instalação npm tentada offline e online, impedida por ausência de cache e falha DNS (EAI_AGAIN). Build React, renderização no navegador e build Android não verificados. Versões de dependências propostas, ainda não resolvidas pelo npm; lockfile será gerado após instalação bem-sucedida. Não usar em produção.

## Etapa 3.4
Veja docs/ETAPA_3.4.md (inclui errata obrigatória sem código de barras). Onboarding é demonstrativo, sem autenticação real.

## Atualização 3.4.2 / V0.5.5
Consulte `docs/BIBLIA_ADENDO_V1.1.md`, que prevalece sobre decisões conflitantes da documentação anterior. React atualizado para cartões e 90 rotas, cadastro pessoal e autorizações opcionais. Não é espelhamento integral do HTML nem APK compilado. Use somente dados fictícios. Execute `npm install`, `npm test`, `npm run build` antes da validação Android.
