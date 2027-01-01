import React from 'react';

export function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/3] bg-[#EAE3D8] mb-4" />
      <div className="h-3 bg-[#E3DBD0] w-1/3 mb-2" />
      <div className="h-5 bg-[#E3DBD0] w-3/4 mb-2" />
      <div className="h-4 bg-[#E3DBD0] w-1/4" />
    </div>
  );
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F4EF] flex flex-col items-center justify-center p-8 text-center">
          <h1 className="font-serif text-4xl text-[#252525]">Something interrupted your view</h1>
          <p className="text-sm text-[#66615A] mt-3 max-w-md">
            Please refresh the page to return to the Aaranya Atelier showroom.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-3 bg-[#634633] text-[#F7F4EF] text-xs font-medium tracking-wide cursor-pointer"
          >
            Reload Showroom
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
