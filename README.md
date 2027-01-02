# Neural Charts Vue

[English](#quick-start) · [Español](#español) · [Public source / Código fuente público](https://github.com/PedroMorenoTrujillo/neural-charts-vue-library)

Charts for Vue 3.5 with the Neural Charts Web renderer. Install the adapter in your Vue application. The Web renderer is a peer dependency. It installs Charts Core.

## Quick start

```sh
npm install @neural-charts/vue @neural-charts/web
```

```vue
<script setup lang="ts">
import { Chart, type ChartData, type ChartOptions } from '@neural-charts/vue';

const data: ChartData = {
  type: 'line',
  axes: { x: { type: 'linear' }, y: { type: 'linear' } },
  series: [{
    id: 'visits',
    name: 'Visits',
    data: [{ id: 'mon', x: 1, y: 12 }, { id: 'tue', x: 2, y: 18 }],
  }],
};

const options: ChartOptions = {
  title: 'Weekly visits',
  accessibility: { description: 'Visits on Monday and Tuesday.' },
  tooltip: { enabled: true },
};
</script>

<template>
  <Chart :data="data" :options="options" />
</template>
```

Pass a new `data` or `options` reference when changing chart inputs. The chart mounts in the browser and disposes of the renderer on unmount. The [Vue guide](https://charts.neuralui.org/docs/vue?framework=vue&lang=en) covers lifecycle, events and the `ChartHandle` API.

For Gantt editing, listen to `@gantt-task-edit` and apply the proposal with `applyGanttTaskEdit` from `@neural-charts/web`. The `@gantt-drag` event reports drag phases. [Interactive example](https://charts.neuralui.org/charts/gantt/editing?framework=vue&lang=en).

## Español

Adaptador de Neural Charts para Vue 3.5. Instálalo junto con el renderer Web compatible en tu aplicación Vue.

```sh
npm install @neural-charts/vue @neural-charts/web
```

En un componente `.vue`, importa `Chart` junto con los tipos `ChartData` y `ChartOptions` y enlázalos mediante `:data` y `:options`. El [ejemplo anterior](#quick-start) muestra la estructura de una serie SVG. Sustituye las referencias de los datos o las opciones al actualizarlos. En SSR se renderiza el contenedor y el renderer monta la gráfica en el cliente.

Consulta la [guía de Vue](https://charts.neuralui.org/docs/vue?framework=vue&lang=es) para ver eventos, personalización y ejemplos.

En un Gantt editable, recibe la propuesta con `@gantt-task-edit` y aplícala con `applyGanttTaskEdit` de `@neural-charts/web`. El evento `@gantt-drag` informa de las fases de arrastre. [Ejemplo interactivo](https://charts.neuralui.org/charts/gantt/editing?framework=vue&lang=es).
