# on-this-page

A project to add a little sticky nav to an Odyssey article.

## Developing

Create a dev server: `npm run dev`.

## Publishing (during Aunty Next development)

During Aunty next development, we don't have an `aunty release` command so you need to run Aunty Next from the development branch. E.g. `{aunty app source}` should be the `git+github://` url of the Aunty Next branch to ensure you have the latest code.

- `npm run build`
- `npx {aunty app source} release-check`
- `npm version patch` or equivalent
- `npx {aunty app source} release`

## Usage

Wrap some in-page links in an `onthispage` range.

#startonthispage
<a href="#link1">x</a> | <a href="#link2">y</a> | <a href="#link3">z</a>
#endonthispage
