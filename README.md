# Casa das Frutas • versão 2

## Atualizar a instalação existente

1. Guarde uma cópia dos arquivos atuais. No Supabase da loja, abra SQL Editor, cole o conteúdo de comunidade.sql e execute. Ele substitui a definição da view pública vitrine para incluir o convite, preservando a tabela feira e suas políticas. Foi preparado para a estrutura da versão 1. Caso tenha personalizado a view, compare as duas definições primeiro. Não execute instalar.sql novamente.
2. Extraia o ZIP e envie o conteúdo para a raiz do mesmo repositório, preservando a pasta img. O config.js já contém a URL e a chave publicável fornecidas para o projeto casadasfrutas. Se mudou a chave, mantenha o config.js atual. Não inclua segredos no Git. Não precisa compilar.
3. Para testar localmente, execute python -m http.server 8000 e abra http://localhost:8000/. Esta instalação está ligada ao banco real. Para ensaiar com valores fictícios, use o arquivo Demo separado. Para produção comercial, utilize hospedagem HTTPS que permita o uso comercial e login. Consulte https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
4. No painel.html, use a conta já cadastrada. Cole o convite da comunidade (https://chat.whatsapp.com/…) no campo próprio e publique. O convite fica acessível ao público. Remova o conteúdo e publique novamente para ocultar. O WhatsApp com DDD continua sendo o contato individual. Verifique a vitrine em outra janela após publicar.
5. A fruta no canto verifica a leitura da vitrine a cada 45 segundos com a página visível e ao retornar à página. Verde indica leitura bem-sucedida, vermelho indica falha ou aparelho offline. Cinza indica verificação ou demonstração. Toque para ver o horário local e verificar agora. A luz não testa a permissão de gravação do dono. O painel não recarrega seus campos durante as verificações.
6. A cesta da página inicial pode ser animada novamente com um toque. O sistema respeita a preferência por movimento reduzido. O flyer usa a data de geração de São Paulo e as datas de validade definidas pelo dono. Para atualizar um flyer aberto desde ontem, feche e gere de novo. A arte é ilustrativa. Confira preços e validade antes de divulgar.

## Rotina da loja

- Salve o painel nos favoritos. Entre com e-mail e senha. O navegador pode lembrar a senha no aparelho pessoal.
- Ajuste início e fim. O período vale para TODOS os preços, inclusive os produtos sem destaque. Ao publicar uma semana futura, a tabela anterior é substituída imediatamente e os preços ficam ocultos até o início da nova semana. Publique no dia da troca.
- Busque pelo nome e troque o valor, por exemplo 4,99. Use Editar produto para trocar nome, unidade, categoria ou foto. A foto é recortada no centro. Para itens novos, substitua a imagem genérica. O WhatsApp é opcional, com DDD, sem +55. Só cadastre número comercial autorizado.
- Confira Exibir e Oferta. Toque em Publicar preços e confirme. Aguarde a mensagem de sucesso. A vitrine consulta a base ao abrir, ao retornar à aba e a cada minuto enquanto visível. Não há checkout.
- Toque em Gerar flyer. Confira se os dados já foram publicados, pois a prévia usa o formulário atual. Escolha Stories/Status (1080 × 1920) ou Feed (1080 × 1350). Salve ou compartilhe cada página de até seis itens. Se o compartilhamento nativo não aparecer, baixe o PNG e anexe no aplicativo desejado. As postagens são manuais.
- Saia ao terminar. Se outra pessoa publicou primeiro, recarregue e refaça as alterações. Não há salvamento de rascunho em produção.

## Operação

Catálogo compacto com limite de 1,8 milhão de caracteres no painel, incluindo fotos personalizadas. Fotos incluídas no projeto usam só um índice na base. Imagens enviadas pelo celular são reduzidas para 360 × 360. Para muitas fotos, migre para armazenamento de objetos. Acompanhe cotas de tráfego e faça backup da tabela antes de alterações grandes. O telefone e os itens visíveis são públicos. O endereço e os horários ficam em index.html e o endereço do encarte em base.js.

Referências técnicas
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/api/api-keys
