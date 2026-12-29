# Relatório de validação • Casa das Frutas 3.0 Premium

28 de dezembro de 2026 · Ambiente local isolado · Chromium headless e Playwright. Nenhuma publicação externa ou escrita na produção.

## Evidência de integração

- A leitura HTTP do endpoint público /rest/v1/vitrine?select=versao,dados do projeto informado retornou 200, versão 0, sem catálogo publicado no momento da consulta. A chave pública do projeto foi preservada. Não foi feita autenticação na conta real do dono.
- O index.html, base.js e painel.js do endereço GitHub Pages fornecido foram comparados com os arquivos v2 utilizados como base. Coincidiram. O pacote novo foi servido localmente sob /casadasfrutas/ com caminhos relativos.
- Em PostgreSQL local via PGlite, a estrutura v1 foi criada com usuário fictício e auth.uid() simulado. Foram inseridos dois itens de teste, um oculto e um visível. A migração foi aplicada duas vezes. Permaneceram a versão, a leitura do item público e o convite de teste. O acesso anônimo direto à tabela foi recusado e uma identidade sem autorização não atualizou linhas. O SQL não foi executado no projeto real.

## Interface

| Largura CSS | Vitrine | Painel de preços, Stories e loja |
| --- | --- | --- |
| 320 | Sem exceder a largura | Sem exceder a largura |
| 375 | Sem exceder a largura | Sem exceder a largura |
| 390 | Sem exceder a largura | Sem exceder a largura |
| 430 | Sem exceder a largura | Sem exceder a largura |
| 768 | Sem exceder a largura | Sem exceder a largura |
| 1366 | Sem exceder a largura | Sem exceder a largura |
| 1920 | Sem exceder a largura | Sem exceder a largura |

Verificação de scrollWidth contra a largura da página. As faixas de Stories e de categorias têm rolagem interna intencional. Os fluxos funcionais abaixo foram distribuídos entre cenários, principalmente nas larguras 320 e 390. Não representam uma execução integral de cada fluxo em cada aparelho. Foram inspecionadas capturas mobile e desktop.

## Cenários executados

| Cenário | Resultado e abrangência |
| --- | --- |
| Abertura | Repetição acionada no navegador e animação presente. Em modo de movimento reduzido as frutas não executaram a queda. Não foi medido FPS em hardware físico. |
| Autenticação | Login, leitura, acesso ao editor e retorno ao formulário ao recarregar com respostas HTTP simuladas. O teste conferiu o cabeçalho de autorização da rota privada simulada. |
| Gestão | Edição de seis preços atuais e anteriores, marcação de exibição e oferta, validade de hoje, novo produto com foto, combo, categoria e publicação em API simulada. |
| Validação | Preço inválido e domínio de convite indevido barrados na prévia. Endereço, foto e convite desligado conferidos após salvar localmente. |
| Stories | Sete canais exibidos com dados de teste. Toques em avançar, voltar, pausar e adicionar. Pressão simulada sobre a foto e progresso automático de Banana-prata para Morango. |
| Busca e cesta | Busca sem acento também encontrou o combo pela descrição. Soma de itens, quantidade, remoção, persistência após recarga e atualização simulada de preço antes do envio. A mudança exigiu nova confirmação. |
| WhatsApp | Links de produto, comunidade e lista foram verificados com dados simulados. Nenhuma mensagem foi enviada nem houve entrada em grupo. |
| Flyers | Gerados PNG 1080 × 1920, 1080 × 1350, 1080 × 1080 e 2480 × 3508. Verificadas seleção e troca de posição. PDF de duas páginas A4, 595,28 × 841,89 pt, conferido por pdfinfo. A leitura do QR de teste com jsQR devolveu o link de teste. Os exemplos entregues omitem contato e QR por falta de dados comerciais confirmados. |
| PWA | Service worker ativo. Página recarregada sem internet com oito itens previamente recebidos da API simulada. Indicador em cache e retorno ao estado conectado após reconectar. |
| Console | Sem exceções JS nem mensagens de erro no fluxo final automatizado de cadastro, Stories, cesta, revalidação, cache e reconexão. |
| Preview | HTML autônomo carregou 17 itens de demonstração sem imagens quebradas e abriu o painel local. A prévia não autentica, não escreve no banco e não instala a PWA. |

## Desempenho e acessibilidade

Última auditoria Lighthouse 12.4.0, perfil móvel padrão, servidor local com a mesma base estática e catálogo de demonstração. Desempenho 96, acessibilidade 100, boas práticas 100 e SEO 100. FCP 0,9 s, LCP 2,5 s, TBT 150 ms e CLS 0,047. Em outra execução após a otimização, desempenho 92. As pontuações variam por rede, aparelho, servidor e tamanho do catálogo. O tempo de resposta do Supabase real não entra nessa medição. A verificação axe-core da vitrine inicial desktop não indicou violações automáticas. Isso não certifica conformidade WCAG 2.2 AA.

## Validação após a implantação

1. Aplicar a migração no Supabase já existente e confirmar que a view contém os campos novos. Entrar com a conta do dono, validar a permissão de publicação e abrir a vitrine em outro aparelho. Não usar preços fictícios em produção.
2. Confirmar o número da loja, o convite, as fotos reais e horários. Validar a abertura no WhatsApp, a leitura do QR real, o compartilhamento nativo e imprimir uma amostra A4 em escala real.
3. Testar Safari no iPhone e Chrome em celular físico, instalação, inicialização, atualização entre versões e retorno de conexão. Não houve teste em iOS ou Android físico nem medição de 60 FPS.
4. Revisar teclado, VoiceOver, contraste de fotos reais, textos alternativos, zoom e fluxos com leitor de tela. Repetir o Lighthouse na hospedagem definitiva. Verificar o cache de prévias sociais e o sitemap depois da publicação.
