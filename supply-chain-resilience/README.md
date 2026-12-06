# Supply Chain Resilience Simulator

A simple web project that simulates a supplier -> inventory -> customer chain
over 52 weeks and shows how a supplier disruption affects service level and cost.

## How to run
Open `index.html` in any web browser. No installation required.

## Files
- index.html : page structure
- style.css  : styling (light and dark mode)
- script.js  : simulation logic, chart and strategy comparison

## Customise
Edit the CONFIG object at the top of script.js (demand, lead time, capacity, costs).

## Outputs
Fill rate, stock-out weeks, average inventory, total cost, resilience rating,
inventory-vs-demand chart, and a comparison of sourcing/buffer strategies.
