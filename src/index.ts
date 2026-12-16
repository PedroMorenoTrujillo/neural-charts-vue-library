import { createChart } from '@neural-charts/web';
import type { ChartController, ChartData, ChartMountOptions, ChartOptions } from '@neural-charts/web';
import { defineComponent, h, onBeforeUnmount, onMounted, shallowRef, toRaw, useId, watch } from 'vue';
import type { DefineSetupFnComponent, PropType, SetupContext } from 'vue';

type MountEvent<T extends keyof ChartMountOptions> = NonNullable<ChartMountOptions[T]> extends
  (event: infer Event) => void ? Event : never;

type ChartEvents = {
  pointActivate: (event: MountEvent<'onPointActivate'>) => boolean;
  ganttTaskEdit: (event: MountEvent<'onGanttTaskEdit'>) => boolean;
  ganttDrag: (event: MountEvent<'onGanttDrag'>) => boolean;
  networkNodeEdit: (event: MountEvent<'onNetworkNodeEdit'>) => boolean;
  plotActivate: (event: MountEvent<'onPlotActivate'>) => boolean;
  selectionChange: (ids: MountEvent<'onSelectionChange'>) => boolean;
  hiddenSeriesChange: (ids: MountEvent<'onHiddenSeriesChange'>) => boolean;
  viewportChange: (viewport: MountEvent<'onViewportChange'>) => boolean;
  diagnostic: (diagnostic: MountEvent<'onDiagnostic'>) => boolean;
};

const events: ChartEvents = {
  pointActivate: () => true,
  ganttTaskEdit: () => true,
  ganttDrag: () => true,
  networkNodeEdit: () => true,
  plotActivate: () => true,
  selectionChange: () => true,
  hiddenSeriesChange: () => true,
  viewportChange: () => true,
  diagnostic: () => true,
};

export interface ChartHandle {
  getController(): ChartController | undefined;
}

export interface ChartProps {
  readonly data: ChartData;
  readonly options: ChartOptions;
  readonly content?: ChartMountOptions['content'];
  readonly synchronization?: ChartMountOptions['synchronization'];
  readonly instanceId?: string;
}

interface MountedChart {
  readonly controller: ChartController;
  readonly instanceId: string;
  readonly synchronization: ChartMountOptions['synchronization'];
  data: ChartData;
  options: ChartOptions;
  content: ChartMountOptions['content'];
}

const propsOptions = {
  data: { type: Object as PropType<ChartData>, required: true },
  options: { type: Object as PropType<ChartOptions>, required: true },
  content: Object as PropType<ChartMountOptions['content']>,
  synchronization: Object as PropType<ChartMountOptions['synchronization']>,
  instanceId: String,
} as const;

function setupChart(props: ChartProps, { emit, expose }: SetupContext<ChartEvents>) {
  const autoId = 'vue-' + useId().replace(/[^a-zA-Z0-9_-]/g, '-');
  const host = shallowRef<HTMLDivElement | null>(null);
  let mounted: MountedChart | undefined;
  const edit = (event: Event) => emit('ganttTaskEdit', (event as CustomEvent<MountEvent<'onGanttTaskEdit'>>).detail);
  const drag = (event: Event) => emit('ganttDrag', (event as CustomEvent<MountEvent<'onGanttDrag'>>).detail);

  function destroy() {
    mounted?.controller.destroy();
    mounted = undefined;
  }

  function synchronize() {
    const element = host.value;
    if (!element) return;

    const instanceId = props.instanceId ?? autoId;
    const data = toRaw(props.data);
    const options = toRaw(props.options);
    const content = toRaw(props.content);
    const synchronization = toRaw(props.synchronization);

    if (mounted && (mounted.instanceId !== instanceId || mounted.synchronization !== synchronization)) {
      destroy();
    }

    if (!mounted) {
      const result = createChart(element, data, options, {
        instanceId,
        ...(synchronization === undefined ? {} : { synchronization }),
        content,
        onPointActivate: event => emit('pointActivate', event),
        onNetworkNodeEdit: event => emit('networkNodeEdit', event),
        onPlotActivate: event => emit('plotActivate', event),
        onSelectionChange: ids => emit('selectionChange', ids),
        onHiddenSeriesChange: ids => emit('hiddenSeriesChange', ids),
        onViewportChange: viewport => emit('viewportChange', viewport),
        onDiagnostic: diagnostic => emit('diagnostic', diagnostic),
      });
      if (result.status === 'invalid') {
        emit('diagnostic', result.diagnostic);
        return;
      }
      mounted = { controller: result.value, instanceId, synchronization, data, options, content };
      return;
    }

    if (mounted.data === data && mounted.options === options && mounted.content === content) return;

    const result = mounted.data === data
      ? mounted.controller.updateOptions(options, content)
      : mounted.controller.update(data, options, content);
    if (result.status === 'invalid') {
      emit('diagnostic', result.diagnostic);
      return;
    }
    Object.assign(mounted, { data, options, content });
  }

  onMounted(() => {
    host.value?.addEventListener('neural-gantt-task-edit', edit);
    host.value?.addEventListener('neural-gantt-drag', drag);
    synchronize();
  });
  watch(
    [() => props.data, () => props.options, () => props.content, () => props.synchronization, () => props.instanceId],
    synchronize,
    { flush: 'post' },
  );
  onBeforeUnmount(() => {
    host.value?.removeEventListener('neural-gantt-task-edit', edit);
    host.value?.removeEventListener('neural-gantt-drag', drag);
    destroy();
  });

  expose({ getController: () => mounted?.controller } satisfies ChartHandle);
  return () => h('div', { ref: host });
}

export const Chart: DefineSetupFnComponent<ChartProps, ChartEvents, {}> = defineComponent(setupChart, {
  name: 'NeuralChart',
  props: propsOptions,
  emits: events,
});

export type { ChartController, ChartData, ChartMountOptions, ChartOptions, ChartPlotActivation, ChartPointAnnotation } from '@neural-charts/web';
export type { ChartNetworkEditingOptions, ChartNetworkNodeEdit } from '@neural-charts/web';
