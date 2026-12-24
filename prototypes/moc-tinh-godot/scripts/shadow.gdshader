// PROTOTYPE - NOT FOR PRODUCTION
// Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
// Date: 2026-12-25
// a figure's shadow, thinning towards its head
shader_type canvas_item;
render_mode unshaded;
void fragment() { COLOR = vec4(0.03, 0.025, 0.07, COLOR.a * mix(0.15, 0.6, UV.y)); }
