# Arquitetura do Sistema — Projeto Cultivo

Documento vivo de arquitetura e produto para o **Cultivo**, um marketplace agroecológico de vendedor único com conta em reais (R\$), moeda solidária (**Fagulha** e **Faísca**), logística de entregas na cidade e espaço comunitário.

---

## 1. Visão Geral do Ecossistema

O sistema é composto por **3 interfaces conectadas a um único núcleo (API + Banco de Dados)**:

1. **App Cultivo (Cliente / Colunista — Android primeiro)**
   - Construído em **React Native (Expo)** para Android com compatibilidade futura para iOS.
   - Design sóbrio e limpo inspirado em bancos e benefícios (**Itaú + Flash Benefícios**): tipografia clara, ícones vetoriais minimalistas (reservando ilustrações/emojis apenas aos alimentos), priorização de valores em **Reais (R\$)** e plano secundário para **Fagulhas e Faíscas**.
2. **Painel Administrativo Web (Gestão do Projeto)**
   - Aplicação web responsiva (**Next.js / React**) para cadastro de produtos, gestão de pedidos, emissão de moeda solidária, controle de níveis de acesso e montagem de rotas.
3. **Modo Entregador (Logística em Campo)**
   - Visão móvel enxuta com ordem das paradas, integração com GPS (Google Maps / Waze) e confirmação de entrega.

---

## 2. Níveis de Acesso, Cadastro e Notificações

### Níveis de Acesso (RBAC)
- **Cliente (`customer`):** Cadastro próprio pelo app via e-mail e senha (ou código por e-mail), compra de alimentos, uso da carteira em Reais e Fagulhas/Faíscas, comentários e agradecimentos na Comunidade.
- **Colunista (`columnist`):** Todas as permissões de cliente + publicação de textos, divulgação de projetos sociais/políticos e colunas informativas na aba **Comunidade**.
- **Entregador (`driver`):** Acesso às rotas atribuídas, lista de paradas e confirmação de entregas.
- **Administrador (`admin`):** Gestão completa de catálogo, pedidos, créditos de Fagulha/Faísca, moderação da comunidade, concessão de papéis e montagem de rotas.

### Cadastro do Próprio Cliente e Notificações
- Fluxo de auto-cadastro com nome completo, e-mail validado, telefone, endereço de entrega e consentimento de notificações.
- **Notificações (Push + Central no App):**
  - Abertura e fechamento do ciclo semanal de colheita/entrega.
  - Mudança de status do pedido (*Confirmado -> Separando -> Saiu para entrega -> Entregue*).
  - Recebimento de crédito em Reais, Fagulhas ou Faíscas (inclusive transferências P2P).
  - Respostas e interações em publicações da aba Comunidade.

---

## 3. Hierarquia Financeira: Reais (R\$) + Moeda Solidária

Para manter clareza comercial e contábil, **o valor principal do marketplace é exibido em Reais (R\$)**, com a moeda solidária (**Fagulha / Faísca**) apresentada como alternativa ou complemento dentro da **Carteira**:

- **Aba Carteira:**
  - **Visão Principal — Reais (R\$):** Saldo disponível em conta Cultivo, recarga via PIX simples e extrato em reais.
  - **Visão Secundária — Fagulhas & Faíscas:** Saldo de Fagulhas (`1 Fagulha = 1 Cesta de 10 itens`) e Faíscas (itens avulsos), ações de **Transferir** e **Como ganhar**, além do extrato solidário imutável (livro-razão).

---

## 4. Aba Comunidade (Colunistas, Projetos e Bate-papo)

Espaço integrado ao aplicativo para fortalecer o vínculo social do projeto:
- Publicações de **colunistas credenciados** e da coordenação do Cultivo.
- Divulgação de **projetos sociais, ações políticas locais, mutirões e campanhas**.
- Espaço aberto de **comentários, debates e agradecimentos** entre os participantes.

---

## 5. Fases de Evolução

- **Fase 1 (Atual):** Hortaliças, frutas, leguminosas e cestas; pagamento em R\$ (PIX simples) + Fagulha/Faísca; entrega fixa na cidade; cadastro por e-mail, notificações e Comunidade.
- **Fase 2:**
  - Gateway automático (PIX + Cartão) e planos de assinatura de cestas.
  - **Google Maps / Routes API:** roteirização automática inteligente para entregadores com menor caminho e cálculo de tempo estimado.
  - **Integração Gov.br / CadÚnico:** consulta de elegibilidade social para concessão automática de benefícios ou cotas de Fagulhas/Faíscas.
