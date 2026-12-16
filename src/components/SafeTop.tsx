import { Component, type ReactNode } from "react";
/** Owner 15 Dec 2026: if the new top block fails to build, show the original sheet with nothing added. */
export class SafeTop extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? null : this.props.children; }
}
