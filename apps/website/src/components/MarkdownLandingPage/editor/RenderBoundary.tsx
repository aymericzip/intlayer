import { Component, type PropsWithChildren } from 'react';

type RenderBoundaryProps = PropsWithChildren<{
  /** Text being rendered: a new one gets a new chance. */
  source: string;
}>;

type RenderBoundaryState = { hasFailed: boolean; source: string };

/** Shows the raw text when a half-typed page cannot be rendered. */
export class RenderBoundary extends Component<
  RenderBoundaryProps,
  RenderBoundaryState
> {
  override state: RenderBoundaryState = {
    hasFailed: false,
    source: this.props.source,
  };

  static getDerivedStateFromError = (): Partial<RenderBoundaryState> => ({
    hasFailed: true,
  });

  static getDerivedStateFromProps = (
    { source }: RenderBoundaryProps,
    state: RenderBoundaryState
  ): RenderBoundaryState | null =>
    source === state.source ? null : { hasFailed: false, source };

  override render() {
    return this.state.hasFailed ? (
      <p className="font-mono text-sm whitespace-pre-wrap text-muted-foreground">
        {this.props.source}
      </p>
    ) : (
      this.props.children
    );
  }
}
