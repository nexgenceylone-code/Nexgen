import React, { Component, ReactNode, ErrorInfo } from 'react';
import { ShieldAlert, RefreshCw, ArrowLeft } from 'lucide-react';

interface Props {
  children: ReactNode;
  onReturn?: () => void;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class PaymentGatewayErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: ''
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected payment component error occurred.'
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Payment Gateway Caught Error:", error, errorInfo);
  }

  public handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 my-6 bg-black/60 rounded-3xl border border-rose-500/30 text-white shadow-2xl backdrop-blur-md">
          <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto py-6">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(244,63,94,0.2)]">
              <ShieldAlert className="w-8 h-8 text-rose-500 animate-pulse" />
            </div>
            
            <h2 className="text-xl font-black uppercase tracking-wider text-white mb-2">
              Payment Gateway temporarily unavailable
            </h2>
            
            <p className="text-xs text-rose-300/80 mb-6 font-mono bg-rose-950/40 p-3 rounded-xl border border-rose-500/20 w-full break-words">
              {this.state.errorMessage}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <button
                type="button"
                onClick={this.handleReset}
                className="flex-1 py-3 px-4 bg-cyan text-black font-black uppercase text-xs tracking-wider rounded-xl hover:bg-cyan/90 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan/20"
              >
                <RefreshCw className="w-4 h-4" /> TRY AGAIN
              </button>

              {this.props.onReturn && (
                <button
                  type="button"
                  onClick={this.props.onReturn}
                  className="flex-1 py-3 px-4 bg-white/10 hover:bg-white/20 text-white font-black uppercase text-xs tracking-wider rounded-xl transition-all border border-white/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> RETURN TO COMMAND CENTER
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
