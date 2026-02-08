import numpy as np

class ACO:
    def __init__(self, num_cities, distances, alpha=1, beta=2, evaporation=0.5):
        self.num_cities = num_cities
        self.distances = distances
        self.pheromones = np.ones((num_cities, num_cities))  # Inicializar feromonas
        self.alpha = alpha  # Influencia de feromonas
        self.beta = beta    # Influencia de heurística (1/distancia)
        self.evaporation = evaporation

    def run(self, num_ants, iterations):
        best_path = None
        best_distance = float('inf')
        for _ in range(iterations):
            paths = []
            for _ in range(num_ants):
                path = self.construct_path()
                paths.append(path)
                distance = self.calculate_distance(path)
                if distance < best_distance:
                    best_distance = distance
                    best_path = path
            self.update_pheromones(paths)
        return best_path, best_distance

    def construct_path(self):
        path = [0]  # Empieza en ciudad 0
        visited = set([0])
        for _ in range(self.num_cities - 1):
            current = path[-1]
            probabilities = self.calculate_probabilities(current, visited)
            next_city = np.random.choice(range(self.num_cities), p=probabilities)
            path.append(next_city)
            visited.add(next_city)
        return path

    def calculate_probabilities(self, current, visited):
        pheromones = self.pheromones[current]
        heuristics = 1 / (self.distances[current] + 1e-10)  # Evitar división por cero
        numerators = np.where(np.isin(range(self.num_cities), list(visited)), 0,
                              (pheromones ** self.alpha) * (heuristics ** self.beta))
        denominator = np.sum(numerators)
        return numerators / denominator if denominator > 0 else np.ones(self.num_cities) / self.num_cities

    def update_pheromones(self, paths):
        self.pheromones *= (1 - self.evaporation)  # Evaporación
        for path in paths:
            distance = self.calculate_distance(path)
            for i in range(len(path) - 1):
                self.pheromones[path[i]][path[i+1]] += 1 / distance

    def calculate_distance(self, path):
        return sum(self.distances[path[i]][path[i+1]] for i in range(len(path) - 1))