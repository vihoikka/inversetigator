# Inverse-tigator

Visualize inversions, their breakpoints and paired-end read orientations.

## Features

### Breakpoint Analysis (`index.html`)
Calculate paired-end read orientation signatures at each inversion breakpoint, accounting for nested inversions.

### Timeline View (`timeline.html`)
Watch how a genome is reorganized through sequential inversions with animated playback controls. Step through history to see how segments get flipped and reordered.

## The Problem

When analyzing structural variants from paired-end sequencing data:

- **Normal read orientation**: `+/-` (forward-reverse)
- **Simple inversion breakpoint**: `++` or `--` (both reads same orientation)

But when inversions overlap, things get complicated. A breakpoint inside another inversion will have its signature "flipped back":

- **0, 2, 4... overlapping inversions**: `++/--` (detectable as inversion)
- **1, 3, 5... overlapping inversions**: `+/-` (appears normal!)

This tool helps you figure out what signatures to expect at each breakpoint.

## Usage

### Breakpoint Analysis
1. Enter inversion coordinates (breakpoint 1 and breakpoint 2 for each)
2. Click "Analyze"
3. View the visualization and signature table

### Timeline View
1. Enter inversions in chronological order (when they occurred)
2. Click "Visualize Timeline"
3. Use playback controls to step through history or watch the animation

## Example

For these overlapping inversions:
- inv1: 6,309,450 - 20,284,519
- inv2: 11,368,055 - 14,487,633
- inv3: 11,367,083 - 22,321,964

The tool will show that inv2's breakpoints both have `++/--` signatures (because they're inside 2 other inversions), while other breakpoints vary.

## Hosting on GitHub Pages

These are static HTML files with no dependencies:

1. Push to a GitHub repository
2. Go to Settings > Pages
3. Select "Deploy from a branch" and choose `main`
4. Your site will be available at `https://<username>.github.io/inversetigator`
