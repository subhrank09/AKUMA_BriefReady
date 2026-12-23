import React from 'react';
import { BriefProvider, useBrief } from './context/BriefContext';
import Home from './pages/Home';
import NewAnalysis from './pages/NewAnalysis';
import AnalysisDashboard from './pages/AnalysisDashboard';
import ReviewBrief from './pages/ReviewBrief';
import FinalBrief from './pages/FinalBrief';

class BriefErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Something went wrong while rendering the workspace.',
    };
  }

  componentDidCatch(error, info) {
    console.error('BriefReady render error:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="br-empty-stage">
          <div className="br-card ad-state-card br-empty-card">
            <h2>Workspace recovery needed</h2>
            <p>{this.state.message}</p>
            <button
              type="button"
              className="br-btn br-btn-primary"
              onClick={this.handleReload}
            >
              Reload View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const ROUTES = {
  home: Home,
  input: NewAnalysis,
  analysis: AnalysisDashboard,
  review: ReviewBrief,
  final: FinalBrief,
};

function BriefRouter() {
  const { page } = useBrief();
  const ActivePage = ROUTES[page] || Home;
  return <ActivePage />;
}

export default function App() {
  return (
    <BriefErrorBoundary>
      <BriefProvider>
        <BriefRouter />
      </BriefProvider>
    </BriefErrorBoundary>
  );
}