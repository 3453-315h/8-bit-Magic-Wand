# Comic Book Classification Ontology (Expert Archivist Level)

This document defines the schema and class definitions used for analyzing, segmenting, and digitizing comic book pages. It covers layout, containers, text types, and artistic techniques.

## 1. Structural Layout Classes
*   **`panel`**: The fundamental container of a single moment in time.
*   **`splash_page`**: A full-page illustration, usually acting as a chapter opener or dramatic reveal.
*   **`double_page_spread`**: A single composition spanning two facing pages.
*   **`inset_panel`**: A smaller panel entirely contained within the borders of a larger panel.
*   **`overlapping_panel`**: A panel that partially obscures another, often to show simultaneous action or depth.
*   **`broken_border_panel`**: A panel where the artwork extends beyond the defined frame (breaking the fourth wall or indicating intensity).
*   **`borderless_panel`**: A panel defined only by the edges of the artwork, with no drawn outline.
*   **`gutter`**: The white space (or colored void) separating panels.
*   **`tier`**: A horizontal row of panels.

## 2. Text Containers (Balloons & Boxes)
*   **`speech_bubble_standard`**: Smooth, oval/round shape. Standard dialogue.
*   **`speech_bubble_rough`**: Jagged or shaky line. Indicates fear, cold, weakness, or decrepit voice.
*   **`speech_bubble_burst`**: Spiky, explosive shape. Indicates shouting, screaming, or loud volume.
*   **`speech_bubble_electronic`**: Square or angular tails/corners. Indicates robot, radio, TV, or AI speech.
*   **`speech_bubble_whisper`**: Dashed or dotted outline. Indicates whispering or low volume.
*   **`speech_bubble_wavy`**: Undulating outline. Indicates grogginess, telepathy, or supernatural voice.
*   **`thought_bubble`**: Cloud-like shape with a trail of smaller circles (bubbles) leading to the character. Internal monologue.
*   **`connected_bubbles`**: Two or more bubbles joined by a "bridge". Indicates a pause in continuous speech by one character.
*   **`narration_box`**: Rectangular container (usually yellow or colored). Narrative voice, setting the scene, or internal monologue (modern style).
*   **`scroll_caption`**: A caption box styled like a parchment or scroll (common in fantasy).

## 3. Text Content Types
*   **`dialogue`**: Spoken text by a character.
*   **`narration`**: Third-person omniscience or first-person internal monologue in a box.
*   **`sound_effect` (SFX)**: Onomatopoeia integrated into the art (e.g., "BAM", "SWOOSH").
*   **`display_text`**: Text that is part of the environment (e.g., store signs, newspapers, computer screens).
*   **`credits`**: Title, author names, issue numbers, usually on the splash page.
*   **`editorial_note`**: Small text, often an asterisk, referring to past issues (e.g., "* See Issue #12").

## 4. Visual Semantics & Tails
*   **`tail_standard`**: Points to the speaker's mouth.
*   **`tail_hook`**: Hooks around not to point directly at the speaker (often when speaker is off-panel).
*   **`tail_lightning`**: Jagged tail. Indicates electronic transmission or shock.
*   **`bridge`**: The connector between joined bubbles.
*   **`breath_marks`**: Small lines around a bubble indicating sighing or heavy breathing.
*   **`emanata`**: Symbolic icons coming from a character (sweat drops, anger vein, lightbulb, confusion swirl).

## 5. Artistic Techniques (Metadata)
*   **`speed_lines`**: Parallel lines indicating fast motion.
*   **`focus_lines`**: Radial lines drawing the eye to a center point (surprise/shock).
*   **`kirby_dots`**: Distinctive energy crackle pattern (named after Jack Kirby).
*   **`silhouette`**: Character rendered in solid shadow against a light background.
*   **`chiaroscuro`**: High contrast between light and dark areas (noir style).
