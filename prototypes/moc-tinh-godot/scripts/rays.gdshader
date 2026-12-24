// PROTOTYPE - NOT FOR PRODUCTION
// Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
// Date: 2026-12-25
// moonlight through the bamboo, in dithered steps
shader_type canvas_item;
render_mode unshaded, blend_add;
float bayer(vec2 p) { ivec2 q = ivec2(int(p.x) & 3, int(p.y) & 3); int m[16] = int[](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[q.y * 4 + q.x]) + 0.5) / 16.0; }
float hash(vec2 p) { uvec2 q = uvec2(ivec2(int(p.x), int(p.y)) + 4096); uint h = q.x * 374761393u + q.y * 668265263u; h = (h ^ (h >> 13u)) * 1274126177u; return float((h ^ (h >> 16u)) & 65535u) / 65535.0; } // whole numbers: sin() rounds differently in neighbouring cells and cuts the mist
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void fragment() {
	vec2 p = UV * vec2(212.0, 130.0), d = p - vec2(106.0, 14.0); float a = atan(d.x, d.y), r = length(d);
	float s = noise(vec2(a * 9.0 + TIME * 0.05, 2.0)) * 0.7 + noise(vec2(a * 21.0 - TIME * 0.08, 5.0)) * 0.3;
	float v = smoothstep(0.45, 0.85, s) * smoothstep(1.25, 0.5, abs(a)) * smoothstep(12.0, 26.0, r) * (1.0 - smoothstep(50.0, 118.0, r));
	COLOR = vec4(vec3(0.40, 0.50, 0.95) * floor(v * 4.0 + bayer(floor(FRAGCOORD.xy))) / 4.0 * 0.08, 1.0);
}
