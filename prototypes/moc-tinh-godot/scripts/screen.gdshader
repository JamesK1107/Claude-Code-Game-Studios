// PROTOTYPE - NOT FOR PRODUCTION
// Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
// Date: 2026-12-25
// the 320 × 180 picture onto the window: linear light back to screen colours, then every shade snapped to steps on the
// art's own pixel grid, so soft light still reads as pixel art
shader_type canvas_item;
render_mode unshaded;
uniform float steps = 56.0;
float bayer(vec2 p) { ivec2 q = ivec2(int(p.x) & 3, int(p.y) & 3); int m[16] = int[](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[q.y * 4 + q.x]) + 0.5) / 16.0; }
void fragment() {
	vec3 l = max(texture(TEXTURE, UV).rgb, vec3(0.0)); vec2 px = floor(UV / TEXTURE_PIXEL_SIZE);
	vec3 s = mix(l * 12.92, 1.055 * pow(l, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), l)); s = min(s, vec3(1.0));
	vec2 q = UV - 0.5; s *= 1.0 - 0.32 * smoothstep(0.32, 0.72, length(q * vec2(1.0, 0.9)));
	COLOR = vec4(floor(s * steps + mix(0.5, bayer(px), 0.6)) / steps, 1.0);
}
