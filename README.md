# Loja de camisetas de rock com arara 3D

[English](README.en.md) · **Português**

Protótipo de site feito para a **Máquina do Mal**, loja de camisetas de bandas em Porto Velho (RO). As camisas ficam penduradas em uma arara 3D: a pessoa tira uma do cabide, escolhe o tamanho e envia o pedido pronto pelo WhatsApp ou pelo Direct.

**[Abrir a demonstração da arara](https://prequelunsainted.github.io/arara-3d-loja-rock/demo/)**

![Arara 3D com duas fileiras de camisetas ao lado do nome da loja](docs/arara.jpg)

As bandas, as estampas, os preços e o cupom que aparecem aqui são inventados.

## Para que serve

Quem compra pelo Instagram costuma perguntar por mensagem o que tem, em que tamanho e por quanto. O site mostra as camisas e leva a conversa já com o pedido escrito. A loja só confirma o estoque e combina pagamento e entrega.

## Como funciona

1. A pessoa passa o mouse ou toca em uma camisa, que sai do cabide e vira para a frente.
2. Escolhe o tamanho e coloca no carrinho.
3. Escolhe pagamento e retirada ou entrega.
4. O site monta a mensagem e abre a conversa com a loja.

| Camisa escolhida | Carrinho |
|---|---|
| ![Camisa fora do cabide, com tamanhos e botão de colocar no carrinho](docs/camisa-escolhida.jpg) | ![Carrinho com duas camisetas diferentes e o total](docs/carrinho.jpg) |

<img src="docs/celular.jpg" width="300" alt="Arara e escolha de tamanho no celular">

## A arara é só código

Não há arquivo de modelo 3D. O three.js monta tudo no navegador:

- **Camisa:** a silhueta e a trama são desenhadas em um `canvas`, e as dobras são calculadas em cada ponto da malha.
- **Cabide e trilho:** tubos que seguem curvas, com o ombro do cabide alinhado ao da camisa.
- **Escolha com o mouse:** o ponteiro é testado contra cópias invisíveis e paradas das camisas. Testar contra as camisas em movimento fazia duas vizinhas disputarem o mouse sem parar.

![Demonstração com uma camisa fora do cabide](docs/demo.jpg)

A pasta [`demo/`](demo) traz a arara isolada. Para rodar no computador:

```bash
python -m http.server 8000 --directory demo
```

Depois, abra `http://localhost:8000`.

## Decisões

- **Sem banco de dados.** O carrinho fica só no navegador da pessoa, e nada é enviado a um servidor.
- **O carrinho é conferido ao abrir.** Item ou tamanho que não existe é descartado, a quantidade vai de 1 a 10 e o preço vem sempre do catálogo.
- **Funciona sem 3D.** Os botões com os nomes das camisas fazem a mesma escolha, também pelo teclado.
- **Menos movimento para quem pede.** Com "reduzir movimento" ligado no aparelho, a arara não balança.

## Tecnologias

HTML, CSS, JavaScript, [three.js](https://threejs.org/) e [GSAP](https://gsap.com/).

## O que está neste repositório

A documentação, os prints e a demonstração da arara. O código completo do site e as fotos da loja e dos clientes não são publicados aqui.

## Autor e uso

Feito por **Lucas Gabriel** ([Prequelunsainted](https://github.com/Prequelunsainted)), estudante de Ciência da Computação.

O código da demonstração está aberto para leitura e estudo. Para uso comercial, fale comigo antes. O nome e a marca Máquina do Mal pertencem à loja.
