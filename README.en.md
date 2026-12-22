# Rock T-shirt store with a 3D clothing rack

**English** · [Português](README.md)

Website prototype for **Máquina do Mal**, a band T-shirt store in Porto Velho, Brazil. The shirts hang on a 3D rack: visitors take one off its hanger, pick a size and send a ready-made order through WhatsApp or Instagram Direct.

**[Open the rack demo](https://prequelunsainted.github.io/arara-3d-loja-rock/demo/)** (in Portuguese)

![3D rack with two rows of T-shirts next to the store name](docs/arara.jpg)

The bands, prints, prices and coupon shown here are made up.

## What it is for

People who buy through Instagram usually message the store to ask what is available, in which size and for how much. The site shows the shirts and starts the conversation with the order already written. The store only confirms stock and arranges payment and delivery.

## How it works

1. Visitors hover over or tap a shirt, which leaves its hanger and turns to face them.
2. They pick a size and add it to the cart.
3. They choose the payment method and pickup or delivery.
4. The site writes the message and opens the chat with the store.

| Selected shirt | Cart |
|---|---|
| ![Shirt off its hanger, with sizes and an add-to-cart button](docs/camisa-escolhida.jpg) | ![Cart with two shirts and the total](docs/carrinho.jpg) |

<img src="docs/celular.jpg" width="300" alt="Rack and size selection on a phone">

## The rack is pure code

There is no 3D model file. three.js builds everything in the browser:

- **Shirt:** the outline and fabric are drawn on a `canvas`, and the folds are computed for each point of the mesh.
- **Hanger and rail:** tubes that follow curves, with the hanger's shoulders aligned to the shirt's.
- **Mouse selection:** the pointer is tested against invisible, still copies of the shirts. Testing against the moving shirts made two neighbors fight over the mouse endlessly.

![Demo with one shirt off its hanger](docs/demo.jpg)

The [`demo/`](demo) folder has the rack on its own. To run it locally:

```bash
python -m http.server 8000 --directory demo
```

Then open `http://localhost:8000`.

## Decisions

- **No database.** The cart lives only in the visitor's browser, and nothing is sent to a server.
- **The cart is checked on load.** Unknown items or sizes are dropped, quantities stay between 1 and 10, and prices always come from the catalog.
- **Works without 3D.** Buttons with the shirt names make the same selection, by keyboard too.
- **Less motion on request.** With "reduce motion" turned on, the rack does not sway.

## Built with

HTML, CSS, JavaScript, [three.js](https://threejs.org/) and [GSAP](https://gsap.com/).

## What is in this repository

The documentation, the screenshots and the rack demo. The full site code and the photos of the store and its customers are not published here.

## Author and use

Made by **Lucas Gabriel** ([Prequelunsainted](https://github.com/Prequelunsainted)), Computer Science student.

The demo code is open for reading and study. For commercial use, please contact me first. The Máquina do Mal name and brand belong to the store.
