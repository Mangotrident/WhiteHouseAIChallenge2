import argparse
import sys
from src.simulation.engine import SimulationEngine

def main():
    parser = argparse.ArgumentParser(description="White House AI Challenge - Resilient Grid System")
    parser.add_argument("--mode", type=str, choices=["demo", "stress_test"], default="demo", help="Mode to run")
    parser.add_argument("--iterations", type=int, default=1, help="Number of simulation iterations")
    
    args = parser.parse_args()
    
    print("Initializing Resilient Grid System...")
    engine = SimulationEngine()
    
    if args.mode == "demo":
        print("Running Demo Wildfire Scenario...")
        metrics = engine.run_wildfire_scenario(iterations=1)
        print("\n=== Simulation Results ===")
        print(f"Initial Hospitals Online: {metrics['initial_hospitals_online']:.2f}")
        print(f"Post-Failure Hospitals Online: {metrics['post_failure_hospitals_online']:.2f}")
        print(f"Classical Routing Success Rate: {metrics['classical_rerouted_success'] * 100:.1f}%")
        print(f"Quantum Routing Success Rate: {metrics['quantum_rerouted_success'] * 100:.1f}%")
        
    elif args.mode == "stress_test":
        print(f"Running Stress Test ({args.iterations} iterations)...")
        metrics = engine.run_wildfire_scenario(iterations=args.iterations)
        print("\n=== Stress Test Results ===")
        print(metrics)

if __name__ == "__main__":
    main()
