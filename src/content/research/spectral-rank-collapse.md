---
title: "Spectral Rank Collapse in Graph Attention Networks: The Role of Topology and Initialisation"
authors: [Katerina Martinou, W. Zhu, J. Tanner]
date: 2026-12-10
venue: NeurIPS 2026
venueDetail: Women in Machine Learning Workshop, Paris, France
type: Workshop poster
status: Accepted and presented; manuscript in preparation.
figure: stable-rank.svg
figureAlt: >-
  Line chart of stable rank against expected degree, from 8 to 1024. Graph attention
  falls from about 5.5 to 1, and centred attention from about 8.5 to 1.5. Uniform
  attention and the projected correction both stay near 9.
figureCaption: >-
  Stable rank of one layer’s messages as nodes gain neighbours. Attention (GAT)
  collapses towards one direction; the projected correction does not.
links:
  # Only add links you have opened and checked. Leave out anything not public yet.
  - label: Project page
    url: https://katerinam2006.github.io/rank-collapse-in-graph-attention-networks-at-initialisation/
  - label: Poster (PDF)
    url: https://katerinam2006.github.io/rank-collapse-in-graph-attention-networks-at-initialisation/assets/poster.pdf
  - label: Workshop website
    url: https://www.wiml.org/events/wiml-workshop-neurips-2026-%7C-paris-france
---

We investigate how graph topology and attention scoring induce rank collapse in graph attention networks at initialisation. We establish theoretical stable-rank limits and develop a correction with rank-recovery guarantees in the sparse regime.
