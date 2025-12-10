# Inverse-tigator

Visualize inversions, their breakpoints and paired-end read orientations.

## The Problem

When analyzing structural variants from paired-end sequencing data:

- **Normal read orientation**: `+/-` (forward-reverse)
- **Simple inversion breakpoint**: `++` or `--` (both reads same orientation)

But when inversions overlap, things get complicated. A breakpoint inside another inversion will have its signature "flipped back":

- **0, 2, 4... overlapping inversions**: `++/--` (detectable as inversion)
- **1, 3, 5... overlapping inversions**: `+/-` (appears normal!)

This tool helps you figure out what signatures to expect at each breakpoint.

## Usage

1. Enter inversion coordinates (breakpoint 1 and breakpoint 2 for each)
2. Click "Analyze"
3. View the visualization and signature table

## Example

For these overlapping inversions:
- inv1: 6,309,450 - 20,284,519
- inv2: 11,368,055 - 14,487,633
- inv3: 11,367,083 - 22,321,964

The tool will show that inv2's breakpoints both have `++/--` signatures (because they're inside 2 other inversions), while other breakpoints vary.

## Hosting on GitHub Pages

This is a single static HTML file:

1. Push to a GitHub repository
2. Go to Settings > Pages
3. Select "Deploy from a branch" and choose `main`
4. Your site will be available at `https://<username>.github.io/inversetigator`
