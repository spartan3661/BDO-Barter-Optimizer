import './App.css'
import GraphView from "./components/GraphView";

export default function App() {
  return (
    <div className="site">
      <header className="site-header">
        <div className="brand">
          <span className="logo">⛵</span>
          <div className="titles">
            <h1>Trade Network</h1>
            <p>Experiments with Cytoscape</p>
          </div>
        </div>
      </header>

      <main className="site-main">
        <section className="card">
          <div className="card-header">
            <h2>Map Graph</h2>
            <p className="muted">Testing with 6 islands and complete connectivity</p>
          </div>
          <div className="graph-wrap">
            <GraphView />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} Trade Network</span>
      </footer>
    </div>
  );
}