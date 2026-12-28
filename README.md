# Casa das Frutas • Canoas

## Teste antes de publicar

Na pasta do projeto, rode `python -m http.server 8000` e acesse http://localhost:8000/. Abra a Área da loja no rodapé. Com os dois campos de config.js vazios, a demonstração salva apenas no navegador. Os preços são fictícios. O logotipo e as imagens são ilustrativos. Endereço e horários regulares vieram de https://www.instagram.com/casa.dasfruttas/ em 22/12/2026. Confira com a loja antes do lançamento.

## Configuração única pelo responsável técnico

1. Crie um projeto dedicado no Supabase. Mantenha a Data API habilitada com o esquema public exposto. Em Authentication, habilite login por e-mail e senha e desative novos cadastros públicos. Em Users → Add user → Create new user, crie a conta do dono com senha exclusiva e e-mail confirmado. Copie o UUID do usuário. Para trocar uma senha, administre a conta pelo Supabase. O site não inclui recuperação por e-mail.
2. No SQL Editor, cole instalar.sql, substitua UID_DO_DONO nas três expressões das políticas pelo UUID e execute uma vez. Faça a substituição apenas no editor SQL. O script cria uma linha para o catálogo, protege a tabela com RLS e expõe uma view pública somente para leitura dos itens visíveis. A view usa deliberadamente os privilégios do criador. Preços vencidos de itens visíveis continuam públicos na API, mas a vitrine os oculta.
3. Em config.js preencha URL_BASE com https://SEU-PROJETO.supabase.co sem barra final e PUBLIC_KEY com a chave publicável sb_publishable_… do projeto. Nunca coloque senha, token, service_role ou chave secreta no repositório.
4. Teste localmente com a configuração real. Abra painel.html, faça login, confira as datas e digite preços verdadeiros. A primeira carga traz 16 sugestões ocultas com preços zerados. Marque Exibir para cada produto pronto e Oferta para os destaques. Publique e confira em uma janela privada. Verifique a data de validade de todo o catálogo e a foto de cada item. Se ainda não houver publicação, a vitrine indica que as ofertas virão em breve.
5. Suba o conteúdo extraído para a raiz do repositório. Não há instalação, compilação ou dependência de CDN. Para uma demonstração no GitHub Pages, mantenha config.js vazio, use Settings → Pages → Deploy from a branch → main → / (root). Para produção comercial, use hospedagem estática HTTPS que permita esse uso, por exemplo um projeto Cloudflare Pages conectado ao repositório, sem framework, sem comando de build e com saída na raiz. Configure as duas chaves públicas no arquivo antes do deploy de produção. Use uma origem dedicada ao painel e à loja. Não use o login real no GitHub Pages. Consulte https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
6. Envie ao dono o endereço HTTPS terminado em /painel.html. Entregue as credenciais por canal privado. Teste em celular, incluindo uma publicação, abertura em outro aparelho e compartilhamento. Se mudar de dono, atualize as políticas e revogue a conta antiga.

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
