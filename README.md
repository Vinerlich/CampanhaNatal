# Campanha de Natal e Ano Novo — CEU Heliópolis × AvançaTech

Aplicação web interativa desenvolvida para celebrar o Natal e a chegada de 2027, reunindo efeitos visuais festivos, contador regressivo, estúdio de cartão postal digital e mural de desejos colaborativo.

## Funcionalidades

* **Som Festivo em Loop:** acionamento e pausa via botão de áudio utilizando `img/sinos-natal.wav` em reprodução contínua.
* **Fundo Animado em Canvas:** rede interativa de nós coloridos com resposta ao cursor, neve natalina e pulsos luminosos.
* **Contador Regressivo para 2027:** contagem em tempo real de dias, horas, minutos e segundos até `01/01/2027`.
* **Estúdio de Cartão Postal:** personalização de nome, tema visual (`natal`, `anonovo` ou `futuro`) e mensagem, com download direto em `.png`.
* **Mural de Desejos:** publicação de mensagens com categoria, contador de caracteres e persistência no navegador via `localStorage`.
* **Navegação e UI:** animação suave ao rolar a página (`IntersectionObserver`), notificações *toast* e botão de voltar ao topo.

## Estrutura do Projeto

```text
CampanhaNatal/
├── css/
│   └── style.css
├── img/
│   ├── sinos-natal.wav
│   └── ... (logos e imagens da campanha)
├── js/
│   └── script.js
├── index.html
└── README.md
```

## Como Executar

O projeto é construído com HTML5, CSS3 e JavaScript puro, sem dependências externas. Para testar ou publicar:

1. Abra o projeto em um editor de código (como o VS Code).
2. Execute o `index.html` por meio de um servidor local (como o **Live Server**) ou publique no **GitHub Pages** para garantir o carregamento adequado do áudio e dos recursos locais.

## Observações

* As mensagens adicionadas ao Mural de Desejos ficam armazenadas localmente no `localStorage` do navegador.
* Mantenha o arquivo `img/sinos-natal.wav` dentro da pasta `img/` para que o controle de som funcione corretamente.