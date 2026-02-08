import React, { useState, useRef } from 'react';
import axios from 'axios';

// Tipos para los parámetros de la simulación
interface SimulationParams {
  num_cities: number;
  num_ants: number;
  iterations: number;
  alpha: number;
  beta: number;
  evaporation: number;
}

// Tipos para la respuesta del backend
interface SimulationResult {
  best_path: number[];
  best_distance: number;
  distances: number[][];
  num_cities: number;
}

const Simulation: React.FC = () => {
  const [params, setParams] = useState<SimulationParams>({
    num_cities: 10,
    num_ants: 20,
    iterations: 50,
    alpha: 1.0,
    beta: 2.0,
    evaporation: 0.5
  });
  const [result, setResult] = useState<SimulationResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParams({ ...params, [name]: parseFloat(value) });
  };

  const runSimulation = async () => {
    try {
      const response = await axios.post<SimulationResult>('http://localhost:8000/simulate', params);
      setResult(response.data);
      drawGraph(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const drawGraph = (data: SimulationResult) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const { num_cities, distances, best_path } = data;
    const radius = 200;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Dibujar nodos (ciudades)
    const positions: { x: number; y: number }[] = [];
    for (let i = 0; i < num_cities; i++) {
      const angle = (i / num_cities) * 2 * Math.PI;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      positions.push({ x, y });
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, 2 * Math.PI);
      ctx.fillStyle = 'blue';
      ctx.fill();
      ctx.fillText(i.toString(), x - 5, y - 15);
    }

    // Dibujar aristas (todas, en gris)
    ctx.strokeStyle = 'gray';
    ctx.lineWidth = 1;
    for (let i = 0; i < num_cities; i++) {
      for (let j = i + 1; j < num_cities; j++) {
        ctx.beginPath();
        ctx.moveTo(positions[i].x, positions[i].y);
        ctx.lineTo(positions[j].x, positions[j].y);
        ctx.stroke();
      }
    }

    // Dibujar ruta óptima (en rojo)
    if (best_path) {
      ctx.strokeStyle = 'red';
      ctx.lineWidth = 3;
      for (let i = 0; i < best_path.length - 1; i++) {
        const start = positions[best_path[i]];
        const end = positions[best_path[i + 1]];
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }
    }
  };

 // ... (código anterior igual hasta el return)

return (
  <div>
    <h2>Configura Parámetros</h2>
    <label>Número de Ciudades: <input name="num_cities" type="number" value={params.num_cities} onChange={handleChange} /></label><br />
    <label>Número de Hormigas: <input name="num_ants" type="number" value={params.num_ants} onChange={handleChange} /></label><br />
    <label>Iteraciones: <input name="iterations" type="number" value={params.iterations} onChange={handleChange} /></label><br />
    <label>Alpha: <input name="alpha" type="number" step="0.1" value={params.alpha} onChange={handleChange} /></label><br />
    <label>Beta: <input name="beta" type="number" step="0.1" value={params.beta} onChange={handleChange} /></label><br />
    <label>Evaporación: <input name="evaporation" type="number" step="0.1" value={params.evaporation} onChange={handleChange} /></label><br />
    <button onClick={runSimulation}>Ejecutar Simulación</button>
    {result && (
      <div className="result">
        <h3>Resultado</h3>
        <p>Mejor Ruta: {result.best_path.join(' -> ')}</p>
        <p>Distancia Óptima: {result.best_distance.toFixed(2)}</p>
      </div>
    )}
    <canvas ref={canvasRef} width={600} height={600} style={{ border: '1px solid black' }}></canvas>
  </div>
);
};

export default Simulation;