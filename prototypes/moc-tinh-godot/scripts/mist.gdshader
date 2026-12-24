// PROTOTYPE - NOT FOR PRODUCTION
// Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
// Date: 2026-12-25
// mist in flat steps, never a smooth gradient (art bible 2)
shader_type canvas_item;
render_mode unshaded;
uniform float amount = 0.3;
float bayer(vec2 p) { ivec2 q = ivec2(int(p.x) & 3, int(p.y) & 3); int m[16] = int[](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[q.y * 4 + q.x]) + 0.5) / 16.0; }
float hash(vec2 p) { uvec2 q = uvec2(ivec2(int(p.x), int(p.y)) + 4096); uint h = q.x * 374761393u + q.y * 668265263u; h = (h ^ (h >> 13u)) * 1274126177u; return float((h ^ (h >> 16u)) & 65535u) / 65535.0; } // whole numbers: sin() rounds differently in neighbouring cells and cuts the mist
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void fragment() {
	vec2 p = floor(FRAGCOORD.xy);
	float n = noise(p / vec2(46.0, 13.0) + vec2(TIME * 0.10, TIME * 0.02)) * 0.65 + noise(p / vec2(19.0, 7.0) - vec2(TIME * 0.16, 0.0)) * 0.35;
	float e = sin(UV.y * PI) * smoothstep(0.32, 0.8, n);
	COLOR = vec4(0.26, 0.36, 0.60, floor(e * 4.0 + bayer(p)) / 4.0 * amount);
}
