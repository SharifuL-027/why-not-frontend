import { Component } from "react";
import { useLocation } from "react-router-dom";

class Boundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prev) {
    // Going to another page clears the error
    if (this.state.failed && prev.path !== this.props.path) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 text-center">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#2C3338]">পেজটি দেখানো যায়নি</h1>
          <p className="mt-2 text-[#596573]">This page could not be shown. Please reload it.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" onClick={() => window.location.reload()} className="bg-[#2C3338] text-white font-bold px-6 py-3 rounded-sm">
              Reload
            </button>
            <a href="/" className="border border-[#2C3338] text-[#2C3338] font-bold px-6 py-3 rounded-sm">Home</a>
          </div>
        </div>
      </div>
    );
  }
}

export default function ErrorBoundary({ children }) {
  const { pathname } = useLocation();
  return <Boundary path={pathname}>{children}</Boundary>;
}
