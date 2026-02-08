from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from aco_model import ACO
import numpy as np

app = FastAPI()

# Permitir CORS para que React se conecte
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # En producción, especifica dominios
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/simulate")
def simulate_aco(num_cities: int = 10, num_ants: int = 20, iterations: int = 50, alpha: float = 1.0, beta: float = 2.0, evaporation: float = 0.5):
    
    distances = np.random.rand(num_cities, num_cities) * 100
    np.fill_diagonal(distances, 0)  
    distances = (distances + distances.T) / 2 

    aco = ACO(num_cities, distances, alpha, beta, evaporation)
    best_path, best_distance = aco.run(num_ants, iterations)
    
    best_path = [int(x) for x in best_path] 
    best_distance = float(best_distance)     
    distances = distances.tolist()           
    
    # Devuelve datos para visualización
    return {
        "best_path": best_path,
        "best_distance": best_distance,
        "distances": distances,
        "num_cities": num_cities
    }