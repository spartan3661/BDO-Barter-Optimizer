// components/GraphView.tsx
import React, { useEffect, useRef, useState } from "react";
import cytoscape from "cytoscape";
import type { Core } from "cytoscape";

const GraphView: React.FC = () => {
  const cyRef = useRef<HTMLDivElement>(null);
  const cyInstance = useRef<Core | null>(null);

  const [showEdgeLabels, setShowEdgeLabels] = useState(true);
  const [curveStyle, setCurveStyle] = useState<"straight" | "bezier">("bezier");

  useEffect(() => {
    if (!cyRef.current) return;

    cyInstance.current?.destroy();

    const cy = cytoscape({
      container: cyRef.current,
      elements: {
        nodes: [
          { data: { id: "Port Velia", label: "Port Velia" }, position: { x: 0, y: 0 }, grabbable: false },
          { data: { id: "Luivano Island", label: "Luivano Island" }, position: { x: 200, y: -150 }, grabbable: false },
          { data: { id: "Mariveno Island", label: "Mariveno Island" }, position: { x: -180, y: -100 }, grabbable: false },
          { data: { id: "Paratama Island", label: "Paratama Island" }, position: { x: 250, y: 180 }, grabbable: false },
          { data: { id: "Duch Island", label: "Duch Island" }, position: { x: -220, y: 200 }, grabbable: false },
          { data: { id: "Weita Island", label: "Weita Island" }, position: { x: 50, y: 280 }, grabbable: false },
        ],
        edges: [
          // complete graph (undirected look)
          { data: { id: "Velia-Luivano", source: "Port Velia", target: "Luivano Island", cost: 8200 } },
          { data: { id: "Velia-Mariveno", source: "Port Velia", target: "Mariveno Island", cost: 9100 } },
          { data: { id: "Velia-Paratama", source: "Port Velia", target: "Paratama Island", cost: 15000 } },
          { data: { id: "Velia-Duch", source: "Port Velia", target: "Duch Island", cost: 13200 } },
          { data: { id: "Velia-Weita", source: "Port Velia", target: "Weita Island", cost: 10400 } },

          { data: { id: "Luivano-Mariveno", source: "Luivano Island", target: "Mariveno Island", cost: 8800 } },
          { data: { id: "Luivano-Paratama", source: "Luivano Island", target: "Paratama Island", cost: 12000 } },
          { data: { id: "Luivano-Duch", source: "Luivano Island", target: "Duch Island", cost: 14200 } },
          { data: { id: "Luivano-Weita", source: "Luivano Island", target: "Weita Island", cost: 9700 } },

          { data: { id: "Mariveno-Paratama", source: "Mariveno Island", target: "Paratama Island", cost: 11100 } },
          { data: { id: "Mariveno-Duch", source: "Mariveno Island", target: "Duch Island", cost: 9400 } },
          { data: { id: "Mariveno-Weita", source: "Mariveno Island", target: "Weita Island", cost: 10100 } },

          { data: { id: "Paratama-Duch", source: "Paratama Island", target: "Duch Island", cost: 13400 } },
          { data: { id: "Paratama-Weita", source: "Paratama Island", target: "Weita Island", cost: 8700 } },

          { data: { id: "Duch-Weita", source: "Duch Island", target: "Weita Island", cost: 8900 } },
        ],
      },
      style: [
        {
          selector: "node",
          style: {
            "background-color": "#4f86ff",
            "label": "data(label)",
            "color": "#e6efff",
            "text-valign": "center",
            "text-halign": "center",
            "font-size": "12px",
            "text-outline-color": "#1c2437",
            "text-outline-width": 2,
            "width": "20px",
            "height": "20px",
            "border-color": "#91b4ff",
            "border-width": 1,
          },
        },
        {
          selector: "edge",
          style: {
            "width": 2,
            "line-color": "#6e7b8f",
            "opacity": 0.9,
            "curve-style": "bezier", // default; updated dynamically below
            "target-arrow-shape": "none", // undirected look
            "label": "data(costLabel)",  // computed below
            "font-size": "10px",
            "color": "#c2cee6",
            "text-background-color": "#1c2437",
            "text-background-opacity": 0.85,
            "text-background-padding": "2px",
            "text-rotation": "autorotate",
          },
        },
        // hover/active
        {
          selector: "node:hover",
          style: {
            "background-color": "#6ea0ff",
          },
        },
        {
          selector: "edge:hover",
          style: {
            "line-color": "#8fa0bb",
            "width": 3,
          },
        },
        {
          selector: ":selected",
          style: {
            "border-width": 2,
            "border-color": "#fff",
          },
        },
      ],
      layout: {
        name: "preset",
        fit: false,
        padding: 20,
      },
      wheelSensitivity: 0.2,
      pixelRatio: 1,    
    });

    // non-draggable
    cy.nodes().ungrabify();

    // compute readable labels once
    cy.edges().forEach(e => {
      const cost = e.data("cost");
      const label = typeof cost === "number" ? `${(cost / 1000).toFixed(1)} km` : "";
      e.data("costLabel", label);
    });

    // initial view
    cy.fit(undefined, 30);

    // click handler
    cy.on("tap", "node", evt => {
      const n = evt.target;
      cy.elements().removeClass("active");
      n.addClass("active");
      n.neighborhood().addClass("active");
    });

    cyInstance.current = cy;

    return () => {
      cy.destroy();
      cyInstance.current = null;
    };
  }, []);

  // UI interactions that affect cy styles
  useEffect(() => {
    const cy = cyInstance.current;
    if (!cy) return;
    cy.style()
      .selector("edge")
      .style({
        "curve-style": curveStyle,
        "label": showEdgeLabels ? "data(costLabel)" : "",
      })
      .update();
  }, [showEdgeLabels, curveStyle]);

  const handleFit = () => cyInstance.current?.fit(undefined, 30);
  const handleZoomIn = () => {
    const cy = cyInstance.current;
    if (!cy) return;
    cy.zoom({ level: cy.zoom() * 1.2, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
  };
  const handleZoomOut = () => {
    const cy = cyInstance.current;
    if (!cy) return;
    cy.zoom({ level: cy.zoom() / 1.2, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
  };

  return (
    <div className="graph-card">
      <div className="toolbar">
        <div className="left">
          <button className="btn" onClick={handleFit}>Fit</button>
          <button className="btn" onClick={handleZoomIn}>+</button>
          <button className="btn" onClick={handleZoomOut}>−</button>
        </div>
        <div className="right">
          <label className="chk">
            <input
              type="checkbox"
              checked={showEdgeLabels}
              onChange={(e) => setShowEdgeLabels(e.target.checked)}
            />
            Edge labels
          </label>
          <label className="sel">
            Curve:
            <select value={curveStyle} onChange={(e) => setCurveStyle(e.target.value as any)}>
              <option value="bezier">Bezier</option>
              <option value="straight">Straight</option>
            </select>
          </label>
        </div>
      </div>
      <div ref={cyRef} className="graph-canvas" />
    </div>
  );
};

export default GraphView;
