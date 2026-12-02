"use client";

import styled from "@emotion/styled";
import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { appTitle: string; children: ReactNode };
type State = { error: Error | null };

/** Keeps a crashing app contained to its own window instead of taking down the whole desktop. */
export class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[foliOS] ${this.props.appTitle} crashed`, error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Message role="alert">
        <strong>{this.props.appTitle} ran into a problem.</strong>
        <span>Sherdil is hiding under the desk. Try closing and reopening the window.</span>
      </Message>
    );
  }
}

const Message = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space(2)};
  padding: ${({ theme }) => theme.space(6)};
  color: ${({ theme }) => theme.color.textMuted};
  font-size: ${({ theme }) => theme.fontSize.md};

  strong {
    color: ${({ theme }) => theme.color.text};
  }
`;
